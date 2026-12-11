#!/usr/bin/env node
/**
 * Phase 6 follow-up browser QA — in-page publish confirm, content integrity, screenshots.
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import postgres from 'postgres'

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const ENV_PATH = path.join(ROOT, '.env')
const BASE = 'http://127.0.0.1:4827'
const OUT_DIR = path.join(ROOT, 'docs/qa/phase6-final')
const REPORT_PATH = path.join(OUT_DIR, 'qa-report.json')

function loadEnv(filePath) {
  const out = {}
  if (!fs.existsSync(filePath)) {
    throw new Error(`.env not found at ${filePath}`)
  }
  for (const line of fs.readFileSync(filePath, 'utf8').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue
    const eq = trimmed.indexOf('=')
    const k = trimmed.slice(0, eq).trim()
    const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '')
    out[k] = v
  }
  return out
}

function unwrap(data) {
  return data && typeof data === 'object' && 'data' in data ? data.data : data
}

function splitEventDateTime(iso, timeZone = 'Asia/Tehran') {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (type) => parts.find((p) => p.type === type)?.value ?? ''
  const year = get('year')
  const month = get('month')
  const day = get('day')
  const hour = get('hour')
  const minute = get('minute')
  if (!year || !month || !day) return null
  return {
    date: `${year}-${month}-${day}`,
    time: `${String(Number(hour)).padStart(2, '0')}:${String(Number(minute)).padStart(2, '0')}`,
  }
}

function buildEventPatchBody(detail, typeId, overrides = {}) {
  const tz = detail.timezone || 'Asia/Tehran'
  const start = splitEventDateTime(detail.scheduledAt, tz)
  const end = splitEventDateTime(detail.endsAt, tz)
  return {
    typeId,
    title: detail.title,
    description: detail.description ?? null,
    date: start?.date ?? '2026-12-25',
    startTime: detail.hasStartTime ? start?.time ?? null : null,
    endTime: end?.time ?? null,
    venueName: overrides.venueName !== undefined ? overrides.venueName : detail.venueName,
    venueAddress: detail.venueAddress ?? null,
    timezone: tz,
  }
}

class ApiClient {
  /** @type {Map<string, string>} */
  #cookies = new Map()

  #mergeSetCookie(headers) {
    const raw = headers.getSetCookie?.() ?? []
    for (const line of raw) {
      const part = line.split(';')[0]
      const eq = part.indexOf('=')
      if (eq > 0) {
        this.#cookies.set(part.slice(0, eq), part.slice(eq + 1))
      }
    }
  }

  cookieHeader() {
    return [...this.#cookies.entries()].map(([k, v]) => `${k}=${v}`).join('; ')
  }

  async request(method, urlPath, body, opts = {}) {
    const { auth = true } = opts
    let lastError = null
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const headers = { Accept: 'application/json' }
        if (auth && this.#cookies.size) headers.Cookie = this.cookieHeader()
        if (body !== undefined) {
          headers['Content-Type'] = 'application/json'
        }
        const res = await fetch(BASE + urlPath, {
          method,
          headers,
          body: body !== undefined ? JSON.stringify(body) : undefined,
        })
        if (auth) this.#mergeSetCookie(res.headers)
        const text = await res.text()
        let parsed = null
        if (text) {
          try {
            parsed = JSON.parse(text)
          } catch {
            parsed = text
          }
        }
        return { status: res.status, body: parsed }
      } catch (err) {
        lastError = err
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)))
      }
    }
    throw lastError
  }
}

function shot(name) {
  return path.join(OUT_DIR, name)
}

function prefixToken(token) {
  if (!token || token.length < 8) return token ? `${token.slice(0, 4)}…` : null
  return `${token.slice(0, 8)}…`
}

async function fillVueInput(locator, value) {
  await locator.click()
  await locator.fill('')
  await locator.pressSequentially(value, { delay: 5 })
}

async function waitForNetworkIdle(page) {
  await page.waitForLoadState('domcontentloaded', { timeout: 15_000 }).catch(() => {})
  await page.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => {})
  await page.waitForTimeout(350)
}

async function screenshotPage(page, filename, options = {}) {
  await waitForNetworkIdle(page)
  await page.screenshot({ path: shot(filename), fullPage: true, ...options })
}

function upsertScenario(report, id, scenario) {
  const idx = report.scenarios.findIndex((s) => s.id === id)
  const entry = { id, ...scenario }
  if (idx >= 0) {
    report.scenarios[idx] = { ...report.scenarios[idx], ...entry }
  } else {
    report.scenarios.push(entry)
  }
  report.failures = report.failures.filter((f) => !f.startsWith(`${id}:`))
  if (!entry.pass) {
    report.failures.push(`${id}: ${entry.name}`)
  }
}

function addScreenshot(report, filename) {
  if (!report.screenshots.includes(filename)) {
    report.screenshots.push(filename)
  }
}

function finalizeReport(report) {
  report.summary = {
    allPassed:
      report.scenarios.every((s) => s.pass) &&
      report.failures.length === 0,
    failureCount: report.failures.length,
    screenshotCount: report.screenshots.length,
  }
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2))
}

/** @param {string} databaseUrl @param {string} reserveEventId */
async function resetInvitationToDraft(databaseUrl, reserveEventId) {
  const sql = postgres(databaseUrl, { max: 1 })
  try {
    const rows = await sql`
      UPDATE invitations
      SET status = 'draft', updated_at = NOW()
      WHERE event_id = ${reserveEventId}
      RETURNING event_id
    `
  return rows.length > 0
  } finally {
    await sql.end({ timeout: 5 })
  }
}

async function ensureDraftEvent(api, report, opts = {}) {
  const { databaseUrl, reserveEventId } = opts
  const eventsRes = await api.request('GET', '/api/v1/events')
  let events = unwrap(eventsRes.body)
  if (!Array.isArray(events)) events = []

  for (const ev of events) {
    const invRes = await api.request('GET', `/api/v1/events/${ev.id}/invitation`)
    const inv = unwrap(invRes.body)
    if (invRes.status === 200 && inv?.status === 'draft') {
      return { eventId: ev.id, invitation: inv }
    }
  }

  const typesRes = await api.request('GET', '/api/v1/event-types')
  const types = unwrap(typesRes.body)
  if (typesRes.status !== 200 || !types?.length) {
    upsertScenario(report, 'followup_ensure_draft', {
      name: 'Find or create draft invitation for publish confirm',
      pass: false,
      reason: 'no_event_types',
    })
    return null
  }

  const createRes = await api.request('POST', '/api/v1/events', {
    typeId: types[0].id,
    title: 'Phase 6 Follow-up Publish Confirm',
    date: '2026-12-26',
    timezone: 'Asia/Tehran',
  })
  const created = unwrap(createRes.body)
  if (createRes.status === 200 && created?.id) {
    const invRes = await api.request('GET', `/api/v1/events/${created.id}/invitation`)
    const invitation = unwrap(invRes.body)
    upsertScenario(report, 'followup_ensure_draft', {
      name: 'Find or create draft invitation for publish confirm',
      pass: invitation?.status === 'draft',
      created: true,
      eventId: created.id,
    })
    return { eventId: created.id, invitation }
  }

  if (createRes.status === 402 && databaseUrl && reserveEventId) {
    const resetOk = await resetInvitationToDraft(databaseUrl, reserveEventId)
    const invRes = await api.request('GET', `/api/v1/events/${reserveEventId}/invitation`)
    const invitation = unwrap(invRes.body)
    upsertScenario(report, 'followup_ensure_draft', {
      name: 'Find or create draft invitation for publish confirm',
      pass: resetOk && invitation?.status === 'draft',
      created: false,
      resetToDraft: resetOk,
      eventId: reserveEventId,
      httpStatus: createRes.status,
    })
    if (resetOk && invitation?.status === 'draft') {
      return { eventId: reserveEventId, invitation }
    }
  }

  upsertScenario(report, 'followup_ensure_draft', {
    name: 'Find or create draft invitation for publish confirm',
    pass: false,
    created: false,
    httpStatus: createRes.status,
  })
  return null
}

async function ensureActiveInvitation(api, report, preferredEventId) {
  const eventsRes = await api.request('GET', '/api/v1/events')
  let events = unwrap(eventsRes.body)
  if (!Array.isArray(events)) events = []

  const ordered = preferredEventId
    ? [
        events.find((e) => e.id === preferredEventId),
        ...events.filter((e) => e.id !== preferredEventId),
      ].filter(Boolean)
    : events

  for (const ev of ordered) {
    const invRes = await api.request('GET', `/api/v1/events/${ev.id}/invitation`)
    let inv = unwrap(invRes.body)
    if (invRes.status !== 200 || !inv) continue

    if (inv.status === 'closed') {
      await api.request('POST', `/api/v1/events/${ev.id}/invitation/reopen`)
      inv = unwrap((await api.request('GET', `/api/v1/events/${ev.id}/invitation`)).body)
    }

    if (inv.status === 'draft') {
      await api.request('POST', `/api/v1/events/${ev.id}/invitation/publish`)
      inv = unwrap((await api.request('GET', `/api/v1/events/${ev.id}/invitation`)).body)
    }

    if (inv?.status === 'active' && inv.publicToken) {
      return { eventId: ev.id, invitation: inv }
    }
  }

  upsertScenario(report, 'followup_ensure_active', {
    name: 'Ensure active invitation for content integrity',
    pass: false,
  })
  return null
}

async function setTheme(page, theme) {
  const html = page.locator('html')
  for (let i = 0; i < 4; i += 1) {
    const current = await html.getAttribute('data-theme')
    if (current === theme) return true
    const btn = page.getByRole('button', { name: /تیره|روشن|dark|light/i }).first()
    if (!(await btn.isVisible().catch(() => false))) return false
    await btn.click()
    await page.waitForTimeout(400)
  }
  return (await html.getAttribute('data-theme')) === theme
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true })

  const prior = fs.existsSync(REPORT_PATH)
    ? JSON.parse(fs.readFileSync(REPORT_PATH, 'utf8'))
    : null

  const report = prior ?? {
    baseUrl: BASE,
    generatedAt: new Date().toISOString(),
    scenarios: [],
    failures: [],
    screenshots: [],
    notes: [],
    summary: { allPassed: false },
  }

  report.followUpGeneratedAt = new Date().toISOString()
  report.notes = Array.isArray(report.notes) ? report.notes : []

  const env = loadEnv(ENV_PATH)
  const email = env.SEED_HOST_EMAIL
  const password = env.SEED_HOST_PASSWORD
  const databaseUrl = env.DATABASE_URL || env.NUXT_DATABASE_URL || ''

  if (!email || !password) {
    report.failures.push('Missing SEED_HOST_EMAIL or SEED_HOST_PASSWORD in .env')
    finalizeReport(report)
    process.exit(1)
  }

  const api = new ApiClient()
  const loginRes = await api.request('POST', '/api/v1/auth/login', { email, password })
  upsertScenario(report, 'followup_api_login', {
    name: 'Follow-up API login',
    pass: loginRes.status === 200,
    httpStatus: loginRes.status,
  })
  if (loginRes.status !== 200) {
    finalizeReport(report)
    process.exit(1)
  }

  const reserveDraftEventId = 'c79dcb32-15d3-4ea3-b021-1022f3a33550'
  const draftCtx = await ensureDraftEvent(api, report, {
    databaseUrl,
    reserveEventId: reserveDraftEventId,
  })
  const activeCtx = await ensureActiveInvitation(api, report, report.eventId ?? null)

  if (!draftCtx || !activeCtx) {
    finalizeReport(report)
    process.exit(1)
  }

  const types = unwrap((await api.request('GET', '/api/v1/event-types')).body) ?? []
  const typeIdBySlug = new Map(types.map((t) => [t.slug, t.id]))

  const browser = await chromium.launch({ headless: true, channel: 'chrome' })
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    locale: 'fa-IR',
  })
  const page = await context.newPage()

  let nativeLifecycleDialog = false
  page.on('dialog', async (dialog) => {
    nativeLifecycleDialog = true
    report.notes.push(`Unexpected native dialog during follow-up: ${dialog.type()}`)
    try {
      await dialog.dismiss()
    } catch {
      /* ignore */
    }
  })

  try {
    await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' })
    await fillVueInput(page.locator('input[type="email"]'), email)
    await fillVueInput(page.locator('input[type="password"]'), password)
    await page.locator('button[type="submit"]').click()
    await page.waitForURL(/\/panel/, { timeout: 30_000 })

    // —— Task 1: in-page publish confirmation ——
    await page.goto(`${BASE}/panel/events/${draftCtx.eventId}/invitation`, {
      waitUntil: 'domcontentloaded',
    })
    await waitForNetworkIdle(page)

    nativeLifecycleDialog = false
    const publishBtn = page.getByRole('button', { name: /انتشار|publish/i })
    await publishBtn.click({ timeout: 20_000 })
    await page.waitForTimeout(400)

    const confirmPanel = page.locator('[role="alertdialog"]').first()
    const panelVisible = await confirmPanel.isVisible().catch(() => false)
    upsertScenario(report, 'host_publish_inpage_confirm', {
      name: 'Publish shows in-page confirmation panel (not window.confirm)',
      pass: panelVisible && !nativeLifecycleDialog,
      panelVisible,
      nativeDialogObserved: nativeLifecycleDialog,
    })

    if (panelVisible) {
      await confirmPanel.screenshot({ path: shot('host-publish-confirm.png') })
      addScreenshot(report, 'host-publish-confirm.png')
    }

    const cancelBtn = confirmPanel.getByRole('button', { name: /انصراف|cancel/i })
    if (await cancelBtn.isVisible().catch(() => false)) {
      await cancelBtn.click()
      await page.waitForTimeout(300)
    }

    // —— Task 2: content integrity ——
    const { eventId: activeEventId, invitation: activeInv } = activeCtx
    const token = activeInv.publicToken
    report.publicTokenPrefix = prefixToken(token)
    report.eventId = activeEventId

    const messageBefore = activeInv.message ?? ''
    const venueMarker = `QA Integrity ${Date.now().toString(36).slice(-6)}`

    const detail = unwrap((await api.request('GET', `/api/v1/events/${activeEventId}`)).body)
    const typeId = typeIdBySlug.get(detail.type.slug)
    const patchBody = buildEventPatchBody(detail, typeId, { venueName: venueMarker })
    const patchRes = await api.request('PATCH', `/api/v1/events/${activeEventId}`, patchBody)

    await page.goto(`${BASE}/i/${token}`, { waitUntil: 'domcontentloaded' })
    await waitForNetworkIdle(page)
    const bodyText = await page.locator('body').innerText()
    const venueOk = bodyText.includes(venueMarker)
    const messageOk = messageBefore.length === 0 || bodyText.includes(messageBefore)

    upsertScenario(report, 'content_integrity', {
      name: 'Public page reflects venue change; invitation message unchanged',
      pass: patchRes.status === 200 && venueOk && messageOk,
      patchHttpStatus: patchRes.status,
      venueVisible: venueOk,
      messageUnchanged: messageOk,
      venueMarker,
    })

    // —— Task 3: modern-ink screenshot ——
    const baseInv = unwrap((await api.request('GET', `/api/v1/events/${activeEventId}/invitation`)).body)
    await api.request('PATCH', `/api/v1/events/${activeEventId}/invitation`, {
      templateSlug: 'modern-ink',
      titleOverride: baseInv.titleOverride,
      message: baseInv.message,
      config: baseInv.config,
    })
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(`${BASE}/i/${token}?t=modern-ink`, { waitUntil: 'domcontentloaded' })
    await waitForNetworkIdle(page)
    const modernCanvas = page.locator('article.invite-layout-modern').first()
    const hasModernLayout = await modernCanvas.isVisible().catch(() => false)
    await screenshotPage(page, 'public-template-modern-ink.png')
    addScreenshot(report, 'public-template-modern-ink.png')
    upsertScenario(report, 'followup_template_modern_ink', {
      name: 'Public modern-ink template shows start-aligned layout',
      pass: hasModernLayout,
      layoutClassVisible: hasModernLayout,
    })

    // —— Task 4: optional mobile/tablet viewports ——
    for (const [width, height, file] of [
      [320, 700, 'public-invitation-mobile-320.png'],
      [768, 900, 'public-invitation-tablet-768.png'],
    ]) {
      await page.setViewportSize({ width, height })
      await page.goto(`${BASE}/i/${token}`, { waitUntil: 'domcontentloaded' })
      await waitForNetworkIdle(page)
      const overflow = await page.evaluate(() => {
        const doc = document.documentElement
        return doc.scrollWidth > doc.clientWidth + 2
      })
      await screenshotPage(page, file)
      addScreenshot(report, file)
      upsertScenario(report, `followup_viewport_${width}`, {
        name: `Public invitation viewport ${width}px without horizontal overflow`,
        pass: !overflow,
        horizontalOverflow: overflow,
      })
    }

    await page.setViewportSize({ width: 1280, height: 900 })

    // —— Task 5: host invitation locale/theme ——
    await page.goto(`${BASE}/en/panel/events/${activeEventId}/invitation`, {
      waitUntil: 'domcontentloaded',
    })
    await waitForNetworkIdle(page)
    await setTheme(page, 'light')
    const enLightOk =
      (await page.locator('html').getAttribute('lang'))?.startsWith('en') &&
      (await page.locator('html').getAttribute('data-theme')) === 'light'
    await screenshotPage(page, 'host-invitation-en-light.png')
    addScreenshot(report, 'host-invitation-en-light.png')

    await page.goto(`${BASE}/panel/events/${activeEventId}/invitation`, {
      waitUntil: 'domcontentloaded',
    })
    await waitForNetworkIdle(page)
    await setTheme(page, 'dark')
    const faDarkOk =
      (await page.locator('html').getAttribute('dir')) === 'rtl' &&
      (await page.locator('html').getAttribute('data-theme')) === 'dark'

    upsertScenario(report, 'followup_host_locale_theme', {
      name: 'Host invitation EN light and FA dark render',
      pass: enLightOk && faDarkOk,
      enLight: enLightOk,
      faDark: faDarkOk,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    report.failures.push(`followup_runner_exception: ${message}`)
    upsertScenario(report, 'followup_runner', {
      name: 'Follow-up Playwright runner',
      pass: false,
      error: message,
    })
  } finally {
    await browser.close().catch(() => {})
  }

  finalizeReport(report)
  console.log(JSON.stringify(report.summary, null, 2))
  process.exit(report.summary.allPassed ? 0 : 1)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})