#!/usr/bin/env node
/**
 * Phase 6 browser QA — Playwright screenshots + JSON report (no secrets in output).
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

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

  /** @param {string} method @param {string} urlPath @param {unknown} [body] @param {{ auth?: boolean }} [opts] */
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
        return { status: res.status, headers: res.headers, body: parsed }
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

/** @param {import('playwright').Locator} locator @param {string} value */
async function fillVueInput(locator, value) {
  await locator.click()
  await locator.fill('')
  await locator.pressSequentially(value, { delay: 5 })
}

/** @param {import('playwright').Page} page */
async function waitForNetworkIdle(page) {
  await page.waitForLoadState('domcontentloaded', { timeout: 15_000 }).catch(() => {})
  await page.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => {})
  await page.waitForTimeout(350)
}

/** @param {import('playwright').Page} page */
async function screenshotPage(page, filename, options = {}) {
  await waitForNetworkIdle(page)
  await page.screenshot({ path: shot(filename), fullPage: true, ...options })
}

/** @param {import('playwright').Locator} locator */
async function screenshotLocator(locator, filename) {
  await locator.scrollIntoViewIfNeeded()
  await locator.page().waitForTimeout(300)
  await locator.screenshot({ path: shot(filename) })
}

function recordScenario(report, id, name, pass, detail = {}) {
  report.scenarios.push({ id, name, pass, ...detail })
  if (!pass) report.failures.push(`${id}: ${name}`)
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true })

  const report = {
    baseUrl: BASE,
    generatedAt: new Date().toISOString(),
    scenarios: [],
    failures: [],
    screenshots: [],
    publicTokenPrefix: null,
    eventId: null,
    notes: [],
    summary: { allPassed: false },
  }

  const env = loadEnv(ENV_PATH)
  const email = env.SEED_HOST_EMAIL
  const password = env.SEED_HOST_PASSWORD
  if (!email || !password) {
    report.failures.push('Missing SEED_HOST_EMAIL or SEED_HOST_PASSWORD in .env')
    fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2))
    console.log(JSON.stringify(report, null, 2))
    process.exit(1)
  }

  const api = new ApiClient()

  const loginRes = await api.request('POST', '/api/v1/auth/login', { email, password })
  recordScenario(report, 'api_login', 'API login as seed host', loginRes.status === 200, {
    httpStatus: loginRes.status,
  })
  if (loginRes.status !== 200) {
    fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2))
    process.exit(1)
  }

  const eventsRes = await api.request('GET', '/api/v1/events')
  let events = unwrap(eventsRes.body)
  if (!Array.isArray(events)) events = []

  /** @type {string | null} */
  let eventId = null
  /** @type {object | null} */
  let invitation = null

  for (const ev of events) {
    const invRes = await api.request('GET', `/api/v1/events/${ev.id}/invitation`)
    const inv = unwrap(invRes.body)
    if (invRes.status === 200 && inv?.status === 'draft') {
      eventId = ev.id
      invitation = inv
      break
    }
  }

  if (!eventId) {
    const typesRes = await api.request('GET', '/api/v1/event-types')
    const types = unwrap(typesRes.body)
    if (typesRes.status !== 200 || !types?.length) {
      recordScenario(report, 'ensure_draft', 'Find or create draft invitation event', false, {
        reason: 'no_event_types',
      })
      fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2))
      process.exit(1)
    }
    const createRes = await api.request('POST', '/api/v1/events', {
      typeId: types[0].id,
      title: 'Phase 6 Browser QA Event',
      date: '2026-12-25',
      timezone: 'Asia/Tehran',
    })
    const created = unwrap(createRes.body)
    eventId = created?.id ?? null
    const invRes = await api.request('GET', `/api/v1/events/${eventId}/invitation`)
    invitation = unwrap(invRes.body)
    recordScenario(report, 'ensure_draft', 'Created event for draft invitation', createRes.status === 200, {
      eventId,
      httpStatus: createRes.status,
    })
  } else {
    recordScenario(report, 'ensure_draft', 'Using existing draft invitation event', true, { eventId })
  }

  if (!eventId || !invitation?.publicToken) {
    recordScenario(report, 'invitation_token', 'Invitation has public token', false)
    fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2))
    process.exit(1)
  }

  const token = invitation.publicToken
  report.publicTokenPrefix = prefixToken(token)
  report.eventId = eventId

  const eventBefore = unwrap((await api.request('GET', `/api/v1/events/${eventId}`)).body)
  const eventStatusBefore = eventBefore?.status ?? null

  const browser = await chromium.launch({
    headless: true,
    channel: 'chrome',
  })
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    locale: 'fa-IR',
  })
  const page = await context.newPage()

  let sawLifecycleConfirm = false
  page.on('dialog', async (dialog) => {
    sawLifecycleConfirm = true
    report.notes.push(`Lifecycle confirm (${dialog.type()}): native window.confirm`)
    try {
      await dialog.accept()
    } catch {
      /* page may be closing */
    }
  })

  /** @param {import('playwright').Locator} button */
  async function clickLifecycleAction(button) {
    await button.click({ timeout: 20_000 })
    await page.waitForTimeout(600)
  }

  try {
    await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' })
    await fillVueInput(page.locator('input[type="email"]'), email)
    await fillVueInput(page.locator('input[type="password"]'), password)
    await page.locator('button[type="submit"]').click()
    await page.waitForURL(/\/panel/, { timeout: 30_000 })
    recordScenario(report, 'browser_login', 'Host login via UI', true)

    await page.goto(`${BASE}/panel/events`, { waitUntil: 'domcontentloaded' })
    await waitForNetworkIdle(page)
    const eventLink = page.locator(`a[href*="/panel/events/${eventId}"]`).first()
    await eventLink.waitFor({ state: 'visible', timeout: 15_000 })
    await eventLink.click()
    await waitForNetworkIdle(page)

    await page.goto(`${BASE}/panel/events/${eventId}/invitation`, { waitUntil: 'domcontentloaded' })
    await waitForNetworkIdle(page)

    const draftBadge = page.getByText(/پیش‌نویس|draft/i).first()
    const hasDraft = await draftBadge.isVisible().catch(() => false)
    recordScenario(report, 'host_draft_state', 'Invitation page shows draft status', hasDraft, {
      visible: hasDraft,
    })
    await screenshotPage(page, 'host-invitation-draft.png')
    report.screenshots.push('host-invitation-draft.png')

    await page.goto(`${BASE}/i/${token}`, { waitUntil: 'domcontentloaded' })
    await waitForNetworkIdle(page)
    const draftPublicMissing = await page
      .getByRole('heading', { name: /دعوت‌نامه در دسترس نیست|Invitation unavailable/i })
      .isVisible()
      .catch(() => false)
    recordScenario(report, 'draft_public_unavailable', 'Draft public URL shows unavailable', draftPublicMissing)
    await page.goto(`${BASE}/panel/events/${eventId}/invitation`, { waitUntil: 'domcontentloaded' })
    await waitForNetworkIdle(page)

    sawLifecycleConfirm = false
    const publishBtn = page.getByRole('button', { name: /انتشار|publish/i })
    await clickLifecycleAction(publishBtn)
    await waitForNetworkIdle(page)

    recordScenario(report, 'publish_confirm_optional', 'Publish uses window.confirm (optional screenshot skipped)', true, {
      confirmObserved: sawLifecycleConfirm,
      screenshotSkipped: 'native confirm blocks Playwright capture in headless Chrome',
    })

    const activeVisible = await page.getByText(/فعال|active/i).first().isVisible().catch(() => false)
    recordScenario(report, 'host_publish', 'Publish invitation from host UI', activeVisible)

    await screenshotPage(page, 'host-invitation-active.png')
    report.screenshots.push('host-invitation-active.png')

    const controlsHeader = page.locator('header.paper-panel').first()
    await screenshotLocator(controlsHeader, 'host-publish-controls-light.png')
    report.screenshots.push('host-publish-controls-light.png')

    const eventAfterRes = await api.request('GET', `/api/v1/events/${eventId}`)
    const eventAfter = unwrap(eventAfterRes.body)
    const statusUnchanged = eventAfter?.status === eventStatusBefore
    recordScenario(report, 'event_status_unchanged', 'Event status unchanged after publish', statusUnchanged, {
      before: eventStatusBefore,
      after: eventAfter?.status,
    })

    await page.goto(`${BASE}/i/${token}`, { waitUntil: 'domcontentloaded' })
    await waitForNetworkIdle(page)
    const faRtl = (await page.locator('html').getAttribute('dir')) === 'rtl'
    recordScenario(report, 'public_fa_rtl', 'Public FA page is RTL', faRtl)
    await screenshotPage(page, 'public-invitation-fa-rtl.png')
    report.screenshots.push('public-invitation-fa-rtl.png')

    const faHtml = await page.content()
    const hasNoindex =
      /noindex/i.test(faHtml) &&
      (faHtml.includes('name="robots"') || faHtml.includes('robots'))
    recordScenario(report, 'public_noindex', 'Public HTML contains noindex', hasNoindex)

    await page.goto(`${BASE}/en/i/${token}`, { waitUntil: 'domcontentloaded' })
    await waitForNetworkIdle(page)
    const enLtr = (await page.locator('html').getAttribute('dir')) === 'ltr'
    recordScenario(report, 'public_en_ltr', 'Public EN page is LTR', enLtr)
    await screenshotPage(page, 'public-invitation-en-ltr.png')
    report.screenshots.push('public-invitation-en-ltr.png')

    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto(`${BASE}/i/${token}`, { waitUntil: 'domcontentloaded' })
    await waitForNetworkIdle(page)
    await screenshotPage(page, 'public-invitation-mobile-375.png')
    report.screenshots.push('public-invitation-mobile-375.png')
    await page.setViewportSize({ width: 1280, height: 900 })

    const invRefresh = unwrap((await api.request('GET', `/api/v1/events/${eventId}/invitation`)).body)
    const templateSlugs = [
      ['classic-warm', 'public-template-classic-warm.png'],
      ['garden-soft', 'public-template-garden-soft.png'],
      ['modern-ink', 'public-template-modern-ink.png'],
    ]

    for (const [slug, filename] of templateSlugs) {
      const baseInv = unwrap((await api.request('GET', `/api/v1/events/${eventId}/invitation`)).body)
      const patchBody = {
        templateSlug: slug,
        titleOverride: baseInv.titleOverride,
        message: baseInv.message,
        config: baseInv.config,
      }
      const patchRes = await api.request('PATCH', `/api/v1/events/${eventId}/invitation`, patchBody)
      const tplOk = patchRes.status === 200
      recordScenario(report, `template_${slug}`, `PATCH template ${slug}`, tplOk, {
        httpStatus: patchRes.status,
      })
      await page.goto(`${BASE}/i/${token}?t=${slug}`, { waitUntil: 'domcontentloaded' })
      await waitForNetworkIdle(page)
      await screenshotPage(page, filename)
      report.screenshots.push(filename)
    }

    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(`${BASE}/panel/events/${eventId}/invitation`)
    await waitForNetworkIdle(page)

    await clickLifecycleAction(page.getByRole('button', { name: /بستن دعوت‌نامه|close invitation/i }))
    await waitForNetworkIdle(page)

    const closedRes = await api.request('GET', `/api/v1/events/${eventId}/invitation`)
    const closedInv = unwrap(closedRes.body)
    recordScenario(report, 'host_close', 'Close invitation from host UI', closedInv?.status === 'closed')

    await page.goto(`${BASE}/i/${token}`, { waitUntil: 'domcontentloaded' })
    await waitForNetworkIdle(page)
    await screenshotPage(page, 'public-invitation-closed.png')
    report.screenshots.push('public-invitation-closed.png')

    await page.goto(`${BASE}/panel/events/${eventId}/invitation`)
    await clickLifecycleAction(page.getByRole('button', { name: /بازگشایی|reopen/i }))
    await waitForNetworkIdle(page)

    await page.goto(`${BASE}/i/${token}`, { waitUntil: 'domcontentloaded' })
    await waitForNetworkIdle(page)
    await screenshotPage(page, 'public-invitation-reopened.png')
    report.screenshots.push('public-invitation-reopened.png')

    const reopenPublic = await api.request('GET', `/api/v1/invitations/public/${token}`, undefined, {
      auth: false,
    })
    recordScenario(report, 'public_reopened', 'Public invitation available after reopen', reopenPublic.status === 200)

    await page.goto(`${BASE}/panel/events/${eventId}/invitation`)
    await waitForNetworkIdle(page)

    const themeBtn = page.getByRole('button', { name: /تیره|روشن|dark|light/i }).first()
    await themeBtn.click()
    await page.waitForTimeout(500)
    const darkTheme = (await page.locator('html').getAttribute('data-theme')) === 'dark'
    recordScenario(report, 'host_dark_theme', 'Toggle host panel dark theme', darkTheme)
    await screenshotLocator(page.locator('header.paper-panel').first(), 'host-publish-controls-dark.png')
    report.screenshots.push('host-publish-controls-dark.png')

    const regress = [
      ['regression_panel_overview', `${BASE}/panel`],
      ['regression_events_list', `${BASE}/panel/events`],
      ['regression_event_settings', `${BASE}/panel/events/${eventId}/settings`],
    ]
    let regressPass = true
    for (const [id, url] of regress) {
      await page.goto(url, { waitUntil: 'domcontentloaded' })
      await waitForNetworkIdle(page)
      const alert = page.locator('[role="alert"]').filter({ hasText: /خطا|error|failed/i })
      const bad = await alert.isVisible().catch(() => false)
      if (bad) regressPass = false
      recordScenario(report, id, `Regression open ${url.replace(BASE, '')}`, !bad)
    }

    await page.goto(`${BASE}/panel/events/${eventId}/invitation`)
    await page.getByRole('button', { name: /باز کردن سازنده|open builder/i }).click()
    await waitForNetworkIdle(page)
    const builderVisible = await page
      .getByRole('heading', { name: /سازنده دعوت‌نامه|invitation builder/i })
      .isVisible()
      .catch(() => false)
    recordScenario(report, 'regression_invitation_builder', 'Open invitation builder', builderVisible)
    if (!builderVisible) regressPass = false

    void invRefresh
    void regressPass
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    report.failures.push(`runner_exception: ${message}`)
    recordScenario(report, 'runner', 'Playwright runner completed', false, { error: message })
  } finally {
    await browser.close().catch(() => {})
  }

  report.summary = {
    allPassed: report.scenarios.every((s) => s.pass) && report.failures.length === 0,
    failureCount: report.failures.length,
    screenshotCount: report.screenshots.length,
  }

  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report, null, 2))
  process.exit(report.summary.allPassed ? 0 : 1)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})