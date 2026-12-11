#!/usr/bin/env node
/**
 * Phase 6 final verification — HTTP lifecycle, cache headers, responsive screenshots.
 * Never prints credentials or full tokens.
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import postgres from 'postgres'

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const ENV_PATH = path.join(ROOT, '.env')
const BASE = 'http://127.0.0.1:4827'
const OUT_DIR = path.join(ROOT, 'docs/qa/phase6-final/final-verification')
const REPORT_PATH = path.join(OUT_DIR, 'report.json')

const EXPECTED_PUBLIC_TOP = new Set(['title', 'message', 'templateSlug', 'config', 'event'])
const FORBIDDEN_TOP_KEYS = new Set([
  'token',
  'id',
  'status',
  'publicToken',
  'guests',
  'ownerId',
  'email',
  'userId',
])
const FORBIDDEN_KEY_FRAGMENTS = ['owner', 'email', 'password', 'userid', 'ownerid']
const VIEWPORT_WIDTHS_CLASSIC = [320, 375, 390, 430, 768, 1024, 1440]
function loadEnv(filePath) {
  const out = {}
  if (!fs.existsSync(filePath)) {
    throw new Error(`.env not found at ${filePath}`)
  }
  for (const line of fs.readFileSync(filePath, 'utf8').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue
    const eq = trimmed.indexOf('=')
    out[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '')
  }
  return out
}

function unwrap(data) {
  return data && typeof data === 'object' && 'data' in data ? data.data : data
}

function prefixToken(token) {
  if (!token || token.length < 8) return token ? `${token.slice(0, 4)}…` : null
  return `${token.slice(0, 8)}…`
}

function collectKeys(obj, prefix = '') {
  const keys = new Set()
  if (!obj || typeof obj !== 'object') return keys
  if (Array.isArray(obj)) {
    if (obj.length) {
      for (const k of collectKeys(obj[0], `${prefix}[]`)) keys.add(k)
    }
    return keys
  }
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k
    keys.add(full)
    for (const nested of collectKeys(v, full)) keys.add(nested)
  }
  return keys
}

function forbiddenNestedKeys(keySet) {
  const bad = []
  for (const k of keySet) {
    const low = k.toLowerCase()
    if (FORBIDDEN_KEY_FRAGMENTS.some((frag) => low.includes(frag))) bad.push(k)
  }
  return bad.sort()
}

function cacheHeadersFrom(responseHeaders) {
  const h = responseHeaders
  return {
    cacheControl: h.get('cache-control'),
    pragma: h.get('pragma'),
    expires: h.get('expires'),
    xRobotsTag: h.get('x-robots-tag'),
  }
}

function hasNoStore(cacheControl) {
  return typeof cacheControl === 'string' && cacheControl.toLowerCase().includes('no-store')
}

class ApiClient {
  /** @type {Map<string, string>} */
  #cookies = new Map()

  #mergeSetCookie(headers) {
    const raw = headers.getSetCookie?.() ?? []
    for (const line of raw) {
      const part = line.split(';')[0]
      const eq = part.indexOf('=')
      if (eq > 0) this.#cookies.set(part.slice(0, eq), part.slice(eq + 1))
    }
  }

  cookieHeader() {
    return [...this.#cookies.entries()].map(([k, v]) => `${k}=${v}`).join('; ')
  }

  async request(method, urlPath, body, opts = {}) {
    const { auth = true } = opts
    const headers = { Accept: 'application/json' }
    if (auth && this.#cookies.size) headers.Cookie = this.cookieHeader()
    if (body !== undefined) headers['Content-Type'] = 'application/json'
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
    return {
      status: res.status,
      headers: res.headers,
      cache: cacheHeadersFrom(res.headers),
      body: parsed,
    }
  }

  async getPublicJson(token) {
    const res = await fetch(`${BASE}/api/v1/invitations/public/${token}`, {
      headers: { Accept: 'application/json' },
    })
    const text = await res.text()
    let parsed = null
    if (text) {
      try {
        parsed = JSON.parse(text)
      } catch {
        parsed = text
      }
    }
    return {
      status: res.status,
      headers: res.headers,
      cache: cacheHeadersFrom(res.headers),
      body: parsed,
      data: unwrap(parsed),
    }
  }

  async getPublicHtml(htmlPath) {
    const res = await fetch(`${BASE}${htmlPath}`, {
      headers: { Accept: 'text/html' },
    })
    const html = await res.text()
    return {
      status: res.status,
      headers: res.headers,
      cache: cacheHeadersFrom(res.headers),
      html,
    }
  }
}

async function resetInvitationToDraft(databaseUrl, eventId) {
  const sql = postgres(databaseUrl, { max: 1 })
  try {
    const rows = await sql`
      UPDATE invitations
      SET status = 'draft', updated_at = NOW()
      WHERE event_id = ${eventId}
      RETURNING event_id
    `
    return rows.length > 0
  } finally {
    await sql.end({ timeout: 5 })
  }
}

async function pickInvitationEvent(api) {
  const eventsRes = await api.request('GET', '/api/v1/events')
  let events = unwrap(eventsRes.body)
  if (!Array.isArray(events)) events = []
  for (const ev of events) {
    const invRes = await api.request('GET', `/api/v1/events/${ev.id}/invitation`)
    const inv = unwrap(invRes.body)
    if (invRes.status === 200 && inv?.publicToken) {
      return { eventId: ev.id, invitation: inv }
    }
  }
  return null
}

function recordLifecycleStep(report, name, detail) {
  report.lifecycle.push({ step: name, at: new Date().toISOString(), ...detail })
}

function fail(report, message) {
  report.failures.push(message)
}

function assertNoStore(report, label, cacheControl) {
  const ok = hasNoStore(cacheControl)
  if (!ok) fail(report, `${label}: Cache-Control missing no-store (${cacheControl ?? 'null'})`)
  return ok
}

function assertPublicPayload(report, label, pubData) {
  const results = {
    topLevelOk: false,
    noForbiddenTop: false,
    noTokenKey: false,
    noNestedForbidden: false,
  }
  if (!pubData || typeof pubData !== 'object') {
    fail(report, `${label}: public payload not an object`)
    return results
  }
  const topKeys = new Set(Object.keys(pubData))
  results.noTokenKey = !topKeys.has('token')
  if (!results.noTokenKey) fail(report, `${label}: public JSON still contains token key`)

  const forbiddenTop = [...topKeys].filter((k) => FORBIDDEN_TOP_KEYS.has(k))
  results.noForbiddenTop = forbiddenTop.length === 0
  if (!results.noForbiddenTop) {
    fail(report, `${label}: forbidden top-level keys: ${forbiddenTop.join(', ')}`)
  }

  results.topLevelOk =
    topKeys.size === EXPECTED_PUBLIC_TOP.size &&
    [...EXPECTED_PUBLIC_TOP].every((k) => topKeys.has(k))
  if (!results.topLevelOk) {
    const extra = [...topKeys].filter((k) => !EXPECTED_PUBLIC_TOP.has(k))
    const missing = [...EXPECTED_PUBLIC_TOP].filter((k) => !topKeys.has(k))
    fail(report, `${label}: key mismatch extra=${extra.join(',')} missing=${missing.join(',')}`)
  }

  const allKeys = collectKeys(pubData)
  const nestedBad = forbiddenNestedKeys(allKeys)
  results.noNestedForbidden = nestedBad.length === 0
  if (!results.noNestedForbidden) {
    fail(report, `${label}: sensitive nested keys: ${nestedBad.join(', ')}`)
  }
  return results
}

function htmlShowsUnavailable(html) {
  return (
    /دعوت‌نامه در دسترس نیست|Invitation unavailable/i.test(html) ||
    /invite\.missingTitle|missingTitle/i.test(html)
  )
}

async function patchTemplate(api, eventId, templateSlug) {
  const base = unwrap((await api.request('GET', `/api/v1/events/${eventId}/invitation`)).body)
  return api.request('PATCH', `/api/v1/events/${eventId}/invitation`, {
    templateSlug,
    titleOverride: base.titleOverride,
    message: base.message,
    config: base.config,
  })
}

async function waitForNetworkIdle(page) {
  await page.waitForLoadState('domcontentloaded', { timeout: 15_000 }).catch(() => {})
  await page.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => {})
  await page.waitForTimeout(350)
}

async function checkNoHorizontalOverflow(page) {
  return page.evaluate(() => {
    const el = document.documentElement
    return {
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
      pass: el.scrollWidth <= el.clientWidth,
    }
  })
}

async function screenshotPublic(page, filename) {
  const filePath = path.join(OUT_DIR, filename)
  await waitForNetworkIdle(page)
  await page.screenshot({ path: filePath, fullPage: true })
  const overflow = await checkNoHorizontalOverflow(page)
  return { filename, filePath, overflow }
}

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true, channel: 'chrome' })
  } catch {
    return chromium.launch({ headless: true })
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true })

  const report = {
    baseUrl: BASE,
    generatedAt: new Date().toISOString(),
    lifecycle: [],
    regression: {},
    screenshots: [],
    screenshotCombinations: [],
    overflowChecks: [],
    assertions: {},
    failures: [],
    notes: [],
    tokenRemovalConfirmation: null,
    build: null,
    typecheck: null,
  }

  const env = loadEnv(ENV_PATH)
  const email = env.SEED_HOST_EMAIL
  const password = env.SEED_HOST_PASSWORD
  const databaseUrl = env.DATABASE_URL || env.NUXT_DATABASE_URL || ''

  if (!email || !password) {
    fail(report, 'Missing SEED_HOST_EMAIL or SEED_HOST_PASSWORD in .env')
    fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2))
    process.exit(1)
  }

  const api = new ApiClient()
  const loginRes = await api.request('POST', '/api/v1/auth/login', { email, password })
  recordLifecycleStep(report, 'login', { httpStatus: loginRes.status, pass: loginRes.status === 200 })
  if (loginRes.status !== 200) {
    fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2))
    process.exit(1)
  }

  const picked = await pickInvitationEvent(api)
  if (!picked) {
    fail(report, 'No event with invitation publicToken found')
    fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2))
    process.exit(1)
  }

  const { eventId } = picked
  let inv = picked.invitation
  let token = inv.publicToken
  report.eventId = eventId
  report.publicTokenPrefix = prefixToken(token)

  const hostGet = await api.request('GET', `/api/v1/events/${eventId}/invitation`)
  inv = unwrap(hostGet.body)
  token = inv?.publicToken ?? token
  report.regression.hostGetPublicToken = {
    httpStatus: hostGet.status,
    hasPublicToken: Boolean(token),
    pass: hostGet.status === 200 && Boolean(token),
  }
  if (!token) fail(report, 'Host GET invitation missing publicToken')

  let draftPrep = { skipped: false, priorStatus: inv?.status ?? null, sqlUsed: false }
  if (inv?.status === 'closed') {
    const pre = await api.request('POST', `/api/v1/events/${eventId}/invitation/reopen`)
    inv = unwrap((await api.request('GET', `/api/v1/events/${eventId}/invitation`)).body)
    draftPrep.reopenedFromClosed = { httpStatus: pre.status, status: inv?.status }
  }

  if (inv?.status !== 'draft') {
    if (!databaseUrl) {
      draftPrep.skipped = true
      draftPrep.reason = 'not_draft_and_no_database_url'
      report.notes.push(
        'Draft public 404 step skipped: invitation not draft and DATABASE_URL unavailable for SQL',
      )
    } else {
      const targetEventId = eventId
      draftPrep.sqlUsed = true
      draftPrep.sqlEventId = targetEventId
      const resetOk = await resetInvitationToDraft(databaseUrl, targetEventId)
      draftPrep.resetOk = resetOk
      const after = unwrap((await api.request('GET', `/api/v1/events/${eventId}/invitation`)).body)
      draftPrep.afterStatus = after?.status ?? null
      if (after?.status !== 'draft') {
        fail(report, `Could not force draft status (got ${after?.status})`)
      }
    }
  }
  recordLifecycleStep(report, 'prepare_draft', draftPrep)

  const contentTitle =
    inv?.titleOverride || unwrap((await api.request('GET', `/api/v1/events/${eventId}`)).body)?.title || ''

  if (inv?.status === 'draft' || draftPrep.afterStatus === 'draft') {
    const pubApi = await api.getPublicJson(token)
    const pubHtml = await api.getPublicHtml(`/i/${token}`)
    recordLifecycleStep(report, 'draft_public', {
      api: { httpStatus: pubApi.status, expected: 404, cache: pubApi.cache },
      html: {
        httpStatus: pubHtml.status,
        unavailable: htmlShowsUnavailable(pubHtml.html),
        cache: pubHtml.cache,
      },
    })
    if (pubApi.status !== 404) fail(report, `Draft public API expected 404, got ${pubApi.status}`)
    assertNoStore(report, 'draft_public_api', pubApi.cache.cacheControl)
    assertNoStore(report, 'draft_public_html', pubHtml.cache.cacheControl)
    if (!htmlShowsUnavailable(pubHtml.html)) {
      fail(report, 'Draft public HTML should show unavailable state')
    }
  }

  const publishRes = await api.request('POST', `/api/v1/events/${eventId}/invitation/publish`)
  const published = unwrap(publishRes.body)
  recordLifecycleStep(report, 'publish', {
    httpStatus: publishRes.status,
    status: published?.status,
    publicTokenUnchanged: published?.publicToken === token,
  })
  report.regression.publish = {
    httpStatus: publishRes.status,
    pass: publishRes.status === 200 && published?.status === 'active',
  }
  if (publishRes.status !== 200 || published?.status !== 'active') {
    fail(report, `Publish failed: HTTP ${publishRes.status} status=${published?.status}`)
  }
  if (published?.publicToken && published.publicToken !== token) {
    fail(report, 'publicToken changed on publish')
    token = published.publicToken
  }

  const activeApi = await api.getPublicJson(token)
  const activeHtml = await api.getPublicHtml(`/i/${token}`)
  const activeData = activeApi.data
  const payloadChecks = assertPublicPayload(report, 'active_public', activeData)
  report.tokenRemovalConfirmation = {
    noTokenKeyInPublicJson: payloadChecks.noTokenKey,
    expectedTopLevelKeys: [...EXPECTED_PUBLIC_TOP].sort(),
    actualTopLevelKeys:
      activeData && typeof activeData === 'object' ? Object.keys(activeData).sort() : [],
  }
  const htmlHasContent =
    typeof activeHtml.html === 'string' &&
    contentTitle.length > 0 &&
    activeHtml.html.includes(contentTitle)
  recordLifecycleStep(report, 'active_public', {
    api: { httpStatus: activeApi.status, expected: 200, cache: activeApi.cache },
    html: {
      httpStatus: activeHtml.status,
      hasInvitationContent: htmlHasContent,
      cache: activeHtml.cache,
    },
    payloadChecks,
  })
  if (activeApi.status !== 200) fail(report, `Active public API expected 200, got ${activeApi.status}`)
  assertNoStore(report, 'active_public_api', activeApi.cache.cacheControl)
  assertNoStore(report, 'active_public_html', activeHtml.cache.cacheControl)
  if (!htmlHasContent) fail(report, 'Active public HTML missing invitation title content')

  const closeRes = await api.request('POST', `/api/v1/events/${eventId}/invitation/close`)
  const closed = unwrap(closeRes.body)
  recordLifecycleStep(report, 'close', {
    httpStatus: closeRes.status,
    status: closed?.status,
    publicTokenUnchanged: closed?.publicToken === token,
  })
  report.regression.close = {
    httpStatus: closeRes.status,
    pass: closeRes.status === 200 && closed?.status === 'closed',
  }
  if (closeRes.status !== 200 || closed?.status !== 'closed') {
    fail(report, `Close failed: HTTP ${closeRes.status}`)
  }

  const closedApi = await api.getPublicJson(token)
  const closedHtml = await api.getPublicHtml(`/i/${token}`)
  recordLifecycleStep(report, 'closed_public', {
    api: { httpStatus: closedApi.status, expected: 404, cache: closedApi.cache },
    html: {
      httpStatus: closedHtml.status,
      unavailable: htmlShowsUnavailable(closedHtml.html),
      cache: closedHtml.cache,
    },
  })
  if (closedApi.status !== 404) fail(report, `Closed public API expected 404, got ${closedApi.status}`)
  assertNoStore(report, 'closed_public_api', closedApi.cache.cacheControl)
  assertNoStore(report, 'closed_public_html', closedHtml.cache.cacheControl)

  const rapidClosed = []
  for (let i = 0; i < 3; i += 1) {
    const r = await api.getPublicJson(token)
    rapidClosed.push(r.status)
  }
  const antiStaleClosed = rapidClosed.every((s) => s === 404)
  recordLifecycleStep(report, 'anti_stale_after_close', { statuses: rapidClosed, pass: antiStaleClosed })
  if (!antiStaleClosed) fail(report, `Rapid re-fetch after close not all 404: ${rapidClosed.join(',')}`)

  const reopenRes = await api.request('POST', `/api/v1/events/${eventId}/invitation/reopen`)
  const reopened = unwrap(reopenRes.body)
  recordLifecycleStep(report, 'reopen', {
    httpStatus: reopenRes.status,
    status: reopened?.status,
    publicTokenUnchanged: reopened?.publicToken === token,
  })
  report.regression.reopen = {
    httpStatus: reopenRes.status,
    pass: reopenRes.status === 200 && reopened?.status === 'active',
  }
  if (reopenRes.status !== 200 || reopened?.status !== 'active') {
    fail(report, `Reopen failed: HTTP ${reopenRes.status}`)
  }

  const reopenApi = await api.getPublicJson(token)
  const rapidReopen = []
  for (let i = 0; i < 3; i += 1) {
    const r = await api.getPublicJson(token)
    rapidReopen.push(r.status)
  }
  const antiStaleReopen = rapidReopen.every((s) => s === 200)
  recordLifecycleStep(report, 'active_after_reopen', {
    api: { httpStatus: reopenApi.status, expected: 200, cache: reopenApi.cache },
    rapidStatuses: rapidReopen,
    antiStalePass: antiStaleReopen,
  })
  if (reopenApi.status !== 200) fail(report, `Reopen public API expected 200, got ${reopenApi.status}`)
  if (!antiStaleReopen) fail(report, `Rapid re-fetch after reopen not all 200: ${rapidReopen.join(',')}`)

  const templatesRes = await api.request('GET', '/api/v1/invitation-templates', undefined, {
    auth: false,
  })
  const templates = unwrap(templatesRes.body)
  const templateCount = Array.isArray(templates) ? templates.length : 0
  report.regression.invitationTemplates = {
    httpStatus: templatesRes.status,
    count: templateCount,
    pass: templatesRes.status === 200 && templateCount === 3,
  }
  if (templatesRes.status !== 200 || templateCount !== 3) {
    fail(report, `Expected 3 invitation templates, got HTTP ${templatesRes.status} count=${templateCount}`)
  }

  await patchTemplate(api, eventId, 'classic-warm')

  const browser = await launchBrowser()
  const screenshotMeta = []

  try {
    report.screenshotCombinations.push({
      id: 'public-fa-classic',
      locale: 'fa-IR',
      dir: 'rtl',
      template: 'classic-warm',
      pathPrefix: '/i/',
      viewports: VIEWPORT_WIDTHS_CLASSIC,
    })

    for (const width of VIEWPORT_WIDTHS_CLASSIC) {
      const height = width < 500 ? 812 : 900
      const context = await browser.newContext({
        viewport: { width, height },
        locale: 'fa-IR',
      })
      const page = await context.newPage()
      await page.goto(`${BASE}/i/${token}?t=classic-${width}`, { waitUntil: 'domcontentloaded' })
      const filename = `public-fa-classic-${width}.png`
      const shot = await screenshotPublic(page, filename)
      screenshotMeta.push(shot)
      report.overflowChecks.push({
        combination: 'public-fa-classic',
        width,
        ...shot.overflow,
      })
      await context.close()
    }

    await patchTemplate(api, eventId, 'garden-soft')
    report.screenshotCombinations.push({
      id: 'public-en-garden',
      locale: 'en',
      dir: 'ltr',
      template: 'garden-soft',
      pathPrefix: '/en/i/',
      viewports: [375, 1440],
    })

    for (const width of [375, 1440]) {
      const height = width < 500 ? 812 : 900
      const context = await browser.newContext({
        viewport: { width, height },
        locale: 'en-US',
      })
      const page = await context.newPage()
      await page.goto(`${BASE}/en/i/${token}?t=garden-${width}`, { waitUntil: 'domcontentloaded' })
      const filename = `public-en-garden-${width}.png`
      const shot = await screenshotPublic(page, filename)
      screenshotMeta.push(shot)
      const dirOk = (await page.locator('html').getAttribute('dir')) === 'ltr'
      report.overflowChecks.push({
        combination: 'public-en-garden',
        width,
        dirLtr: dirOk,
        ...shot.overflow,
      })
      await context.close()
    }

    await patchTemplate(api, eventId, 'modern-ink')
    report.screenshotCombinations.push({
      id: 'public-fa-modern',
      locale: 'fa-IR',
      dir: 'rtl',
      template: 'modern-ink',
      pathPrefix: '/i/',
      viewports: [390],
    })

    {
      const width = 390
      const context = await browser.newContext({
        viewport: { width, height: 812 },
        locale: 'fa-IR',
      })
      const page = await context.newPage()
      await page.goto(`${BASE}/i/${token}?t=modern-390`, { waitUntil: 'domcontentloaded' })
      const filename = 'public-fa-modern-390.png'
      const shot = await screenshotPublic(page, filename)
      screenshotMeta.push(shot)
      report.overflowChecks.push({
        combination: 'public-fa-modern',
        width,
        ...shot.overflow,
      })
      await context.close()
    }
  } finally {
    await browser.close()
  }

  report.screenshots = screenshotMeta.map((s) => s.filename)
  const overflowFails = report.overflowChecks.filter((c) => !c.pass)
  if (overflowFails.length) {
    fail(
      report,
      `Horizontal overflow on ${overflowFails.map((c) => `${c.combination}@${c.width}`).join(', ')}`,
    )
  }

  report.assertions = {
    lifecyclePass: report.failures.length === 0,
    hostPublicToken: report.regression.hostGetPublicToken?.pass === true,
    templatesThree: report.regression.invitationTemplates?.pass === true,
    publicJsonNoToken: report.tokenRemovalConfirmation?.noTokenKeyInPublicJson === true,
    allOverflowPass: overflowFails.length === 0,
  }
  report.summary = {
    allPassed: report.failures.length === 0,
    failureCount: report.failures.length,
    screenshotCount: report.screenshots.length,
  }

  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2))
  console.log(
    JSON.stringify(
      {
        reportPath: REPORT_PATH,
        allPassed: report.summary.allPassed,
        failures: report.failures,
        screenshots: report.screenshots,
        tokenRemoval: report.tokenRemovalConfirmation,
      },
      null,
      2,
    ),
  )
  process.exit(report.summary.allPassed ? 0 : 1)
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})