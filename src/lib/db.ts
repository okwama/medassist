import { neon } from '@neondatabase/serverless'
import { PaymentRecord, Testimonial } from '@/types'

// ---------------------------------------------------------------------------
// In-memory fallback stores for local development when DATABASE_URL is not configured
// ---------------------------------------------------------------------------
const memoryStore = {
  payments: [] as PaymentRecord[],
  testimonials: [
    {
      id: 1,
      name: "Dr. Mercy K.",
      cohort: "Cohort 1",
      role: "Clinical Director · Telehealth Partner",
      rating: 5,
      review: "Purity’s curriculum directly mirrors what US doctors need every single day. Her graduates arrive knowing how to navigate EHRs, verify insurance deductibles, and format SOAP notes without needing weeks of hand-holding.",
      is_approved: true,
      created_at: new Date().toISOString(),
    },
    {
      id: 2,
      name: "Kevin Ochieng",
      cohort: "Cohort 1",
      role: "Graduate · Remote Medical VA",
      rating: 5,
      review: "I had zero background in US billing before this course. The hands-on EMR and CoverMyMeds practice gave me the exact portfolio samples I needed to win my first contract on Upwork within 3 weeks of finishing.",
      is_approved: true,
      created_at: new Date().toISOString(),
    },
    {
      id: 3,
      name: "Faith Mwangi",
      cohort: "Cohort 1",
      role: "Registered Nurse · Healthcare VA",
      rating: 5,
      review: "The live interactive sessions with Purity are unmatched. She doesn't just show slides; we practiced real phone verification scenarios and clinical scribing. The WhatsApp community support is active and encouraging.",
      is_approved: true,
      created_at: new Date().toISOString(),
    },
    {
      id: 4,
      name: "Brenda Chebet",
      cohort: "Cohort 1",
      role: "Graduate · Patient Care Coordinator",
      rating: 5,
      review: "The prior authorization and VOB modules alone are worth ten times the course fee. Learning how to prevent claim denials made me stand out from dozens of applicants in my clinic interview.",
      is_approved: true,
      created_at: new Date().toISOString(),
    },
  ] as Testimonial[],
  settings: {
    cohort_name: "Cohort 2",
    course_name: "Medical Virtual Assistant Programme",
    course_price: "8000",
    course_duration: "6 Weeks · Sat & Sun",
    course_start_date: "April 2027",
    whatsapp_group_link: "https://chat.whatsapp.com/mock",
    hero_image_url: "",
  } as Record<string, string>,
  contactOutbox: [] as any[],
  adminUsers: [
    {
      id: 1,
      username: "admin",
      role: "superadmin",
      created_at: new Date().toISOString(),
      last_login: null,
    },
  ] as any[],
}

// ---------------------------------------------------------------------------
// Safe Lazy Neon client resolver
// ---------------------------------------------------------------------------
let _neonClient: any = null
let _hasWarned = false

export function getSqlClient(): any {
  const url = process.env.DATABASE_URL
  if (!url || typeof url !== 'string' || !url.startsWith('postgres')) {
    if (!_hasWarned && process.env.NODE_ENV !== 'production') {
      _hasWarned = true
      console.warn(
        '[Database Info] DATABASE_URL is not configured in .env.local. Running in local memory-fallback mode.'
      )
    }
    return null
  }

  if (!_neonClient) {
    try {
      _neonClient = neon(url)
    } catch (err: any) {
      if (!_hasWarned) {
        _hasWarned = true
        console.warn('[Database Error] Invalid DATABASE_URL format for neon():', err.message)
      }
      return null
    }
  }
  return _neonClient
}

// Exported tagged template sql proxy
export const sql = async (strings: TemplateStringsArray, ...values: any[]): Promise<any[]> => {
  const client = getSqlClient()
  if (!client) {
    return []
  }
  const result: any = await client(strings, ...values)
  return Array.isArray(result) ? result : []
}

// ---------------------------------------------------------------------------
// Auto-initialize tables (PostgreSQL syntax, memoized per server instance)
// ---------------------------------------------------------------------------
let _initPromise: Promise<void> | null = null

export async function initDb() {
  const client = getSqlClient()
  if (!client) return
  if (_initPromise) return _initPromise

  _initPromise = (async () => {
    try {
      await client`
        CREATE TABLE IF NOT EXISTS payments (
          id                  SERIAL PRIMARY KEY,
          reference           VARCHAR(50)  NOT NULL UNIQUE,
          name                VARCHAR(100) NOT NULL,
          email               VARCHAR(100) NOT NULL,
          phone               VARCHAR(20)  NOT NULL,
          county              VARCHAR(50)  NOT NULL,
          study_level         VARCHAR(50)  NOT NULL,
          referral            VARCHAR(50)  NOT NULL,
          course              VARCHAR(100) NOT NULL,
          amount              INT          NOT NULL DEFAULT 8000,
          status              VARCHAR(20)  NOT NULL DEFAULT 'pending'
                                CHECK (status IN ('pending','success','failed')),
          receipt_number      VARCHAR(100) NULL,
          checkout_request_id VARCHAR(100) NULL,
          created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
          paid_at             TIMESTAMPTZ  NULL
        )
      `

      await client`
        CREATE TABLE IF NOT EXISTS contact_outbox (
          id            SERIAL PRIMARY KEY,
          name          VARCHAR(150) NOT NULL,
          email         VARCHAR(150) NOT NULL,
          message       TEXT         NOT NULL,
          status        VARCHAR(20)  NOT NULL DEFAULT 'pending'
                        CHECK (status IN ('pending','sent','failed')),
          attempts      INT          NOT NULL DEFAULT 0,
          last_error    TEXT         NULL,
          created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
          updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
        )
      `

      await client`
        CREATE TABLE IF NOT EXISTS testimonials (
          id          SERIAL PRIMARY KEY,
          name        VARCHAR(100) NOT NULL,
          cohort      VARCHAR(50)  NOT NULL,
          role        VARCHAR(100) NOT NULL,
          rating      INT          NOT NULL CHECK (rating >= 1 AND rating <= 5),
          review      TEXT         NOT NULL,
          avatar_url  TEXT         NULL,
          is_approved BOOLEAN      NOT NULL DEFAULT FALSE,
          created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
        )
      `

      await client`CREATE INDEX IF NOT EXISTS idx_reference ON payments (reference)`
      await client`CREATE INDEX IF NOT EXISTS idx_status    ON payments (status)`
      await client`CREATE INDEX IF NOT EXISTS idx_email     ON payments (email)`
      await client`CREATE INDEX IF NOT EXISTS idx_checkout  ON payments (checkout_request_id)`
      await client`CREATE INDEX IF NOT EXISTS idx_testimonials_approved ON testimonials (is_approved)`
      await client`ALTER TABLE payments ADD COLUMN IF NOT EXISTS receipt_number VARCHAR(100) NULL`

      await initSiteSettings()
      console.log('Neon PostgreSQL database initialized successfully')
    } catch (err: any) {
      _initPromise = null
      console.warn('[Database] initDb skipped or warning:', err.message)
    }
  })()

  return _initPromise
}

export async function enqueueContactInquiry(payload: { name: string; email: string; message: string }) {
  const client = getSqlClient()
  if (!client) {
    const row = {
      id: memoryStore.contactOutbox.length + 1,
      ...payload,
      status: 'pending',
      attempts: 0,
      last_error: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    memoryStore.contactOutbox.unshift(row)
    return row
  }
  const rows = await client`
    INSERT INTO contact_outbox (name, email, message, status, attempts, created_at, updated_at)
    VALUES (${payload.name}, ${payload.email}, ${payload.message}, 'pending', 0, NOW(), NOW())
    RETURNING id, name, email, message, status, attempts, last_error, created_at, updated_at
  `
  return rows[0]
}

export async function markContactInquirySent(id: number) {
  const client = getSqlClient()
  if (!client) {
    const item = memoryStore.contactOutbox.find((c) => c.id === id)
    if (item) { item.status = 'sent'; item.attempts += 1 }
    return
  }
  await client`
    UPDATE contact_outbox
    SET status = 'sent', attempts = attempts + 1, last_error = NULL, updated_at = NOW()
    WHERE id = ${id}
  `
}

export async function markContactInquiryFailed(id: number, error: string) {
  const client = getSqlClient()
  if (!client) {
    const item = memoryStore.contactOutbox.find((c) => c.id === id)
    if (item) { item.status = 'failed'; item.attempts += 1; item.last_error = error }
    return
  }
  await client`
    UPDATE contact_outbox
    SET status = 'failed', attempts = attempts + 1, last_error = ${error.slice(0, 1000)}, updated_at = NOW()
    WHERE id = ${id}
  `
}

export async function getContactOutboxEntries() {
  const client = getSqlClient()
  if (!client) {
    return memoryStore.contactOutbox
  }
  const rows = await client`
    SELECT id, name, email, message, status, attempts, last_error, created_at, updated_at
    FROM contact_outbox
    ORDER BY created_at DESC
  `
  return rows as Array<{
    id: number
    name: string
    email: string
    message: string
    status: 'pending' | 'sent' | 'failed'
    attempts: number
    last_error?: string | null
    created_at: string
    updated_at: string
  }>
}

export async function getContactOutboxEntry(id: number) {
  const client = getSqlClient()
  if (!client) {
    return memoryStore.contactOutbox.find((c) => c.id === id)
  }
  const rows = await client`
    SELECT id, name, email, message, status, attempts, last_error, created_at, updated_at
    FROM contact_outbox
    WHERE id = ${id}
    LIMIT 1
  `
  return rows[0] as any
}

export async function initSiteSettings() {
  const client = getSqlClient()
  if (!client) return
  await client`
    CREATE TABLE IF NOT EXISTS site_settings (
      id            SERIAL PRIMARY KEY,
      setting_key   VARCHAR(100) NOT NULL UNIQUE,
      setting_value TEXT         NOT NULL,
      updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
    )
  `
  await client`CREATE INDEX IF NOT EXISTS idx_site_settings_key ON site_settings (setting_key)`
}

export async function getAllSiteSettings(): Promise<Record<string, string>> {
  const client = getSqlClient()
  if (!client) {
    return { ...memoryStore.settings }
  }
  try {
    const rows = await client`SELECT setting_key, setting_value FROM site_settings`
    const dbSettings = Object.fromEntries(
      (rows as Array<{ setting_key: string; setting_value: string }>).map((row) => [
        row.setting_key,
        row.setting_value,
      ])
    )
    return { ...memoryStore.settings, ...dbSettings }
  } catch (err) {
    return { ...memoryStore.settings }
  }
}

export async function getSiteSetting(key: string, fallback?: string): Promise<string> {
  const client = getSqlClient()
  if (!client) {
    return memoryStore.settings[key] ?? fallback ?? ''
  }
  try {
    const rows = await client`SELECT setting_value FROM site_settings WHERE setting_key = ${key} LIMIT 1`
    const value = (rows[0] as { setting_value?: string } | undefined)?.setting_value
    return value ?? memoryStore.settings[key] ?? fallback ?? ''
  } catch (err) {
    return memoryStore.settings[key] ?? fallback ?? ''
  }
}

export async function getSiteSettingNumber(key: string, fallback: number): Promise<number> {
  const value = await getSiteSetting(key)
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export async function getSiteSettingBoolean(key: string, fallback: boolean): Promise<boolean> {
  const value = await getSiteSetting(key)
  if (!value) return fallback
  return ['true', '1', 'yes', 'on'].includes(value.toLowerCase())
}

export async function setSiteSetting(key: string, value: string) {
  memoryStore.settings[key] = value
  const client = getSqlClient()
  if (!client) return
  try {
    await client`
      INSERT INTO site_settings (setting_key, setting_value, updated_at)
      VALUES (${key}, ${value}, NOW())
      ON CONFLICT (setting_key) DO UPDATE
      SET setting_value = EXCLUDED.setting_value,
          updated_at = NOW()
    `
  } catch (err: any) {
    console.warn('[db setSiteSetting]:', err.message)
  }
}

// ---------------------------------------------------------------------------
// Payments
// ---------------------------------------------------------------------------
export async function insertPayment(record: PaymentRecord) {
  await initDb()
  const initialStatus = record.status ?? 'pending'
  memoryStore.payments.unshift({ ...record, status: initialStatus, created_at: new Date() })
  const client = getSqlClient()
  if (!client) return

  await client`
    INSERT INTO payments
      (reference, name, email, phone, county, study_level, referral,
       course, amount, status, receipt_number, checkout_request_id)
    VALUES
      (${record.reference}, ${record.name}, ${record.email}, ${record.phone.slice(0, 20)},
       ${record.county}, ${record.study_level}, ${record.referral},
       ${record.course}, ${record.amount}, ${initialStatus},
       ${record.receipt_number ?? null}, ${record.checkout_request_id ?? null})
    ON CONFLICT (reference) DO NOTHING
  `
}

/**
 * Atomically transitions a payment record to 'success' at most once.
 * Returns { transitioned: true } ONLY for the first caller (either /verify or /webhook),
 * preventing duplicate confirmation emails and duplicate Google Sheet rows.
 */
export async function confirmPaymentAtomically(
  reference: string,
  receiptNumber: string
): Promise<{ transitioned: boolean; record: PaymentRecord | null }> {
  await initDb()
  const client = getSqlClient()

  if (!client) {
    const item = memoryStore.payments.find((p) => p.reference === reference)
    if (!item) return { transitioned: false, record: null }
    if (item.status === 'success') {
      return { transitioned: false, record: item }
    }
    item.status = 'success'
    item.receipt_number = receiptNumber
    item.paid_at = new Date()
    return { transitioned: true, record: item }
  }

  const updatedRows = await client`
    UPDATE payments
    SET
      status         = 'success',
      receipt_number = ${receiptNumber},
      paid_at        = COALESCE(paid_at, NOW())
    WHERE reference = ${reference}
      AND status <> 'success'
    RETURNING *
  `

  if (updatedRows.length > 0) {
    const confirmed = updatedRows[0] as PaymentRecord
    const memItem = memoryStore.payments.find((p) => p.reference === reference)
    if (memItem) {
      memItem.status = 'success'
      memItem.receipt_number = receiptNumber
      memItem.paid_at = new Date()
    }
    return { transitioned: true, record: confirmed }
  }

  const existing = await getPaymentByReference(reference)
  return { transitioned: false, record: existing }
}

export async function updatePaymentStatus(
  reference: string,
  status: 'success' | 'failed' | 'pending',
  receiptNumber?: string
) {
  await initDb()
  const item = memoryStore.payments.find((p) => p.reference === reference)
  if (item && !(item.status === 'success' && status !== 'success')) {
    item.status = status
    if (receiptNumber) item.receipt_number = receiptNumber
    if (status === 'success') item.paid_at = new Date()
  }

  const client = getSqlClient()
  if (!client) return
  try {
    if (status === 'failed') {
      // Never downgrade an already confirmed payment
      await client`
        UPDATE payments
        SET status = 'failed'
        WHERE reference = ${reference} AND status <> 'success'
      `
      return
    }
    await client`
      UPDATE payments
      SET
        status         = ${status},
        receipt_number = COALESCE(${receiptNumber ?? null}, receipt_number),
        paid_at        = ${status === 'success' ? new Date().toISOString() : null}
      WHERE reference = ${reference}
    `
  } catch (err: any) {
    console.warn('[db updatePaymentStatus]:', err.message)
  }
}

export async function updatePaymentStatusByCheckoutRequestId(
  checkoutRequestId: string,
  status: 'success' | 'failed',
  receiptNumber?: string
) {
  const item = memoryStore.payments.find((p) => p.checkout_request_id === checkoutRequestId)
  if (item) {
    item.status = status
    if (receiptNumber) item.receipt_number = receiptNumber
    if (status === 'success') item.paid_at = new Date()
  }

  const client = getSqlClient()
  if (!client) return
  try {
    await client`
      UPDATE payments
      SET
        status         = ${status},
        receipt_number = ${receiptNumber ?? null},
        paid_at        = ${status === 'success' ? new Date().toISOString() : null}
      WHERE checkout_request_id = ${checkoutRequestId}
    `
  } catch (err: any) {
    console.warn('[db updatePaymentStatusByCheckoutRequestId]:', err.message)
  }
}

export async function getPaymentByReference(reference: string): Promise<PaymentRecord | null> {
  const client = getSqlClient()
  if (!client) {
    return memoryStore.payments.find((p) => p.reference === reference) ?? null
  }
  try {
    const rows = await client`
      SELECT *
      FROM payments
      WHERE reference = ${reference}
      LIMIT 1
    `
    return (rows[0] as PaymentRecord) ?? null
  } catch (err) {
    return memoryStore.payments.find((p) => p.reference === reference) ?? null
  }
}

export async function getPaymentByCheckoutRequestId(checkoutRequestId: string): Promise<PaymentRecord | null> {
  const client = getSqlClient()
  if (!client) {
    return memoryStore.payments.find((p) => p.checkout_request_id === checkoutRequestId) ?? null
  }
  try {
    const rows = await client`
      SELECT *
      FROM payments
      WHERE checkout_request_id = ${checkoutRequestId}
      LIMIT 1
    `
    return (rows[0] as PaymentRecord) ?? null
  } catch (err) {
    return memoryStore.payments.find((p) => p.checkout_request_id === checkoutRequestId) ?? null
  }
}

export async function getAllPayments(): Promise<PaymentRecord[]> {
  const client = getSqlClient()
  if (!client) {
    return memoryStore.payments
  }
  try {
    const rows = await client`
      SELECT *
      FROM payments
      ORDER BY created_at DESC
    `
    return rows as PaymentRecord[]
  } catch (err) {
    return memoryStore.payments
  }
}

export async function getPaymentStats() {
  const client = getSqlClient()
  if (!client) {
    const paid = memoryStore.payments.filter((p) => p.status === 'success')
    const pending = memoryStore.payments.filter((p) => p.status === 'pending')
    const failed = memoryStore.payments.filter((p) => p.status === 'failed')
    return {
      total: memoryStore.payments.length,
      paid: paid.length,
      pending: pending.length,
      failed: failed.length,
      revenue: paid.reduce((acc, p) => acc + (p.amount || 0), 0),
    }
  }

  try {
    const rows = await client`
      SELECT
        COUNT(*)                                                  AS total,
        COUNT(*) FILTER (WHERE status = 'success')               AS paid,
        COUNT(*) FILTER (WHERE status = 'pending')               AS pending,
        COUNT(*) FILTER (WHERE status = 'failed')                AS failed,
        COALESCE(SUM(amount) FILTER (WHERE status = 'success'), 0) AS revenue
      FROM payments
    `
    const r = rows[0] ?? {}
    return {
      total:   Number(r.total   ?? 0),
      paid:    Number(r.paid    ?? 0),
      pending: Number(r.pending ?? 0),
      failed:  Number(r.failed  ?? 0),
      revenue: Number(r.revenue ?? 0),
    }
  } catch (err) {
    return { total: 0, paid: 0, pending: 0, failed: 0, revenue: 0 }
  }
}

// ---------------------------------------------------------------------------
// Admin users
// ---------------------------------------------------------------------------
export async function initAdminUsers() {
  const client = getSqlClient()
  if (!client) return
  await client`
    CREATE TABLE IF NOT EXISTS admin_users (
      id         SERIAL PRIMARY KEY,
      username   VARCHAR(50)  NOT NULL UNIQUE,
      password   VARCHAR(255) NOT NULL,
      role       VARCHAR(20)  NOT NULL DEFAULT 'viewer'
                   CHECK (role IN ('superadmin', 'admin', 'viewer')),
      created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
      last_login TIMESTAMPTZ  NULL
    )
  `
}

export async function getAllAdminUsers() {
  const client = getSqlClient()
  if (!client) {
    return memoryStore.adminUsers
  }
  try {
    const rows = await client`
      SELECT id, username, role, created_at, last_login
      FROM admin_users
      ORDER BY created_at DESC
    `
    return rows
  } catch (err) {
    return memoryStore.adminUsers
  }
}

export async function getAdminUserByUsername(username: string): Promise<{
  id: number
  username: string
  password: string
  role: string
} | null> {
  const client = getSqlClient()
  if (!client) {
    const found = memoryStore.adminUsers.find((u) => u.username === username)
    return found ? { id: found.id, username: found.username, password: found.password || '', role: found.role } : null
  }
  try {
    const rows = await client`
      SELECT id, username, password, role
      FROM admin_users
      WHERE username = ${username}
      LIMIT 1
    `
    return (rows[0] as { id: number; username: string; password: string; role: string }) ?? null
  } catch {
    return null
  }
}

export async function touchAdminUserLastLogin(id: number) {
  const mem = memoryStore.adminUsers.find((u) => u.id === id)
  if (mem) mem.last_login = new Date().toISOString()
  const client = getSqlClient()
  if (!client) return
  try {
    await client`UPDATE admin_users SET last_login = NOW() WHERE id = ${id}`
  } catch (err: any) {
    console.warn('[db touchAdminUserLastLogin]:', err.message)
  }
}

export async function createAdminUser(username: string, password: string, role: string) {
  memoryStore.adminUsers.push({ id: memoryStore.adminUsers.length + 1, username, password, role, created_at: new Date().toISOString(), last_login: null })
  const client = getSqlClient()
  if (!client) return
  try {
    await client`
      INSERT INTO admin_users (username, password, role)
      VALUES (${username}, ${password}, ${role})
      ON CONFLICT (username) DO NOTHING
    `
  } catch (err: any) {
    console.warn('[db createAdminUser]:', err.message)
  }
}

export async function updateAdminUserRole(id: number, role: string) {
  const user = memoryStore.adminUsers.find((u) => u.id === id)
  if (user) user.role = role
  const client = getSqlClient()
  if (!client) return
  await client`UPDATE admin_users SET role = ${role} WHERE id = ${id}`
}

export async function deleteAdminUser(id: number) {
  memoryStore.adminUsers = memoryStore.adminUsers.filter((u) => u.id !== id)
  const client = getSqlClient()
  if (!client) return
  await client`DELETE FROM admin_users WHERE id = ${id}`
}

// ---------------------------------------------------------------------------
// Analytics queries
// ---------------------------------------------------------------------------
export async function getEnrollmentsByDay(days = 30) {
  const client = getSqlClient()
  if (!client) return []
  try {
    const rows = await client`
      SELECT
        DATE(created_at) AS day,
        COUNT(*)         AS total,
        COUNT(*) FILTER (WHERE status = 'success') AS confirmed,
        COALESCE(SUM(amount) FILTER (WHERE status = 'success'), 0) AS revenue
      FROM payments
      WHERE created_at >= NOW() - INTERVAL '30 days'
      GROUP BY day
      ORDER BY day ASC
    `
    return rows
  } catch (err) {
    return []
  }
}

export async function getEnrollmentsByCourse() {
  const client = getSqlClient()
  if (!client) return []
  try {
    const rows = await client`
      SELECT course,
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE status = 'success') AS confirmed
      FROM payments
      GROUP BY course
      ORDER BY total DESC
    `
    return rows
  } catch (err) {
    return []
  }
}

export async function getEnrollmentsByCounty() {
  const client = getSqlClient()
  if (!client) return []
  try {
    const rows = await client`
      SELECT county, COUNT(*) AS total
      FROM payments
      WHERE status = 'success'
      GROUP BY county
      ORDER BY total DESC
      LIMIT 10
    `
    return rows
  } catch (err) {
    return []
  }
}

export async function getEnrollmentsByReferral() {
  const client = getSqlClient()
  if (!client) return []
  try {
    const rows = await client`
      SELECT COALESCE(NULLIF(referral, ''), 'Direct') AS referral,
        COUNT(*) AS total
      FROM payments
      GROUP BY referral
      ORDER BY total DESC
      LIMIT 8
    `
    return rows
  } catch (err) {
    return []
  }
}

// ---------------------------------------------------------------------------
// Testimonials queries & mutations
// ---------------------------------------------------------------------------
export async function insertTestimonial(data: {
  name: string
  cohort: string
  role: string
  rating: number
  review: string
  avatar_url?: string
  is_approved?: boolean
}) {
  await initDb()
  const client = getSqlClient()
  if (!client) {
    const item: Testimonial = {
      id: memoryStore.testimonials.length + 1,
      ...data,
      is_approved: data.is_approved ?? false,
      created_at: new Date().toISOString(),
    }
    memoryStore.testimonials.unshift(item)
    return item
  }

  const rows = await client`
    INSERT INTO testimonials
      (name, cohort, role, rating, review, avatar_url, is_approved, created_at)
    VALUES
      (${data.name}, ${data.cohort}, ${data.role}, ${data.rating}, ${data.review}, ${data.avatar_url ?? null}, ${data.is_approved ?? false}, NOW())
    RETURNING id, name, cohort, role, rating, review, avatar_url, is_approved, created_at
  `
  return rows[0] as Testimonial
}

export async function getApprovedTestimonials(): Promise<Testimonial[]> {
  await initDb()
  const client = getSqlClient()
  if (!client) {
    return memoryStore.testimonials.filter((t) => t.is_approved)
  }

  try {
    const rows = await client`
      SELECT id, name, cohort, role, rating, review, avatar_url, is_approved, created_at
      FROM testimonials
      WHERE is_approved = TRUE
      ORDER BY created_at DESC
    `
    return rows as Testimonial[]
  } catch (err) {
    return memoryStore.testimonials.filter((t) => t.is_approved)
  }
}

export async function getAllTestimonials(): Promise<Testimonial[]> {
  await initDb()
  const client = getSqlClient()
  if (!client) {
    return memoryStore.testimonials
  }

  try {
    const rows = await client`
      SELECT id, name, cohort, role, rating, review, avatar_url, is_approved, created_at
      FROM testimonials
      ORDER BY created_at DESC
    `
    return rows as Testimonial[]
  } catch (err) {
    return memoryStore.testimonials
  }
}

export async function updateTestimonial(
  id: number,
  data: {
    name: string
    cohort: string
    role: string
    rating: number
    review: string
    avatar_url?: string | null
    is_approved?: boolean
  }
): Promise<Testimonial | null> {
  await initDb()
  const memItem = memoryStore.testimonials.find((t) => t.id === id)
  if (memItem) {
    memItem.name = data.name
    memItem.cohort = data.cohort
    memItem.role = data.role
    memItem.rating = data.rating
    memItem.review = data.review
    memItem.avatar_url = data.avatar_url ?? undefined
    if (typeof data.is_approved === 'boolean') {
      memItem.is_approved = data.is_approved
    }
  }

  const client = getSqlClient()
  if (!client) return memItem ?? null

  const rows = await client`
    UPDATE testimonials
    SET
      name        = ${data.name},
      cohort      = ${data.cohort},
      role        = ${data.role},
      rating      = ${data.rating},
      review      = ${data.review},
      avatar_url  = ${data.avatar_url ?? null},
      is_approved = COALESCE(${data.is_approved ?? null}, is_approved)
    WHERE id = ${id}
    RETURNING id, name, cohort, role, rating, review, avatar_url, is_approved, created_at
  `
  return (rows[0] as Testimonial) ?? null
}

export async function updateTestimonialApproval(id: number, isApproved: boolean) {
  await initDb()
  const item = memoryStore.testimonials.find((t) => t.id === id)
  if (item) item.is_approved = isApproved

  const client = getSqlClient()
  if (!client) return

  try {
    await client`
      UPDATE testimonials
      SET is_approved = ${isApproved}
      WHERE id = ${id}
    `
  } catch (err: any) {
    console.warn('[db updateTestimonialApproval]:', err.message)
  }
}

export async function deleteTestimonial(id: number) {
  await initDb()
  memoryStore.testimonials = memoryStore.testimonials.filter((t) => t.id !== id)
  const client = getSqlClient()
  if (!client) return

  try {
    await client`
      DELETE FROM testimonials
      WHERE id = ${id}
    `
  } catch (err: any) {
    console.warn('[db deleteTestimonial]:', err.message)
  }
}
