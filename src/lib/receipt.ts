export interface ReceiptData {
  id?: number
  reference: string
  name: string
  email: string
  phone?: string
  county?: string
  study_level?: string
  referral?: string
  course?: string
  amount: number
  status: 'pending' | 'success' | 'failed' | string
  receipt_number?: string
  created_at?: string | Date
  paid_at?: string | Date
}

export interface FeeLineItem {
  slNo: number
  particulars: string
  description: string
  amount: number
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
]

const TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
]

function convertHundreds(n: number): string {
  const parts: string[] = []
  if (n >= 100) {
    parts.push(`${ONES[Math.floor(n / 100)]} Hundred`)
    n %= 100
  }
  if (n >= 20) {
    const tenWord = TENS[Math.floor(n / 10)]
    const oneWord = ONES[n % 10]
    parts.push(oneWord ? `${tenWord}-${oneWord}` : tenWord)
  } else if (n > 0) {
    parts.push(ONES[n])
  }
  return parts.join(' ')
}

/**
 * Converts a numeric KES amount into formal receipt wording,
 * e.g. 8000 -> "Kenyan Shillings Eight Thousand Only"
 */
export function numberToKesWords(amount: number): string {
  const rounded = Math.round(Number(amount) || 0)
  if (rounded <= 0) return 'Kenyan Shillings Zero Only'

  let remaining = rounded
  const chunks: string[] = []

  const scales: Array<[number, string]> = [
    [1_000_000_000, 'Billion'],
    [1_000_000, 'Million'],
    [1_000, 'Thousand'],
  ]

  for (const [value, label] of scales) {
    if (remaining >= value) {
      const count = Math.floor(remaining / value)
      chunks.push(`${convertHundreds(count)} ${label}`)
      remaining %= value
    }
  }

  if (remaining > 0) {
    chunks.push(convertHundreds(remaining))
  }

  return `Kenyan Shillings ${chunks.join(' ')} Only`
}

/**
 * Formats an institutional receipt serial number, e.g. MA/ONLINE/C1/2026/0004
 */
export function formatOfficialReceiptNo(record: Pick<ReceiptData, 'id' | 'reference' | 'paid_at' | 'created_at'>): string {
  const rawDate = record.paid_at || record.created_at
  const year = rawDate ? new Date(rawDate).getFullYear() || 2026 : 2026

  if (record.id && Number.isFinite(Number(record.id))) {
    return `MA/ONLINE/${year}/${String(record.id).padStart(4, '0')}`
  }

  const suffix = (record.reference || '')
    .split('-')
    .pop()
    ?.replace(/[^A-Z0-9]/gi, '')
    .toUpperCase()
    .slice(0, 6) || '0001'

  return `MA/ONLINE/${year}/${suffix}`
}

/**
 * Formats a clean student registration identifier, e.g. MA-2026-0004
 */
export function formatStudentRegNo(record: Pick<ReceiptData, 'id' | 'reference' | 'paid_at' | 'created_at'>): string {
  const rawDate = record.paid_at || record.created_at
  const year = rawDate ? new Date(rawDate).getFullYear() || 2026 : 2026

  if (record.id && Number.isFinite(Number(record.id))) {
    return `MA-${year}-${String(record.id).padStart(4, '0')}`
  }

  const suffix = (record.reference || '')
    .split('-')
    .pop()
    ?.replace(/[^A-Z0-9]/gi, '')
    .toUpperCase()
    .slice(0, 6) || '0001'

  return `MA-${year}-${suffix}`
}

/**
 * Splits total course tuition into an authoritative itemized academic fee schedule
 * whose rows always sum strictly to `totalAmount`.
 */
export function buildFeeBreakdown(totalAmount: number, courseName?: string): FeeLineItem[] {
  const total = Math.max(0, Math.round(Number(totalAmount) || 0))
  const labFee = Math.round(total * 0.1875) // 1,500 on 8,000
  const portfolioFee = Math.round(total * 0.125) // 1,000 on 8,000
  const certFee = Math.round(total * 0.0625) // 500 on 8,000
  const tuitionFee = Math.max(0, total - labFee - portfolioFee - certFee) // 5,000 on 8,000

  const programmeTitle = courseName || 'Medical Virtual Assistant Programme'

  return [
    {
      slNo: 1,
      particulars: 'Core Clinical & Administrative Tuition',
      description: `${programmeTitle} — 6-Week Live Instruction`,
      amount: tuitionFee,
    },
    {
      slNo: 2,
      particulars: 'EHR & Billing Sandbox Lab Fee',
      description: 'Practical Access (US Cloud EMRs, CoverMyMeds & Insurance Verification)',
      amount: labFee,
    },
    {
      slNo: 3,
      particulars: 'Capstone Assessment & Portfolio Review',
      description: '1-on-1 Evaluation of Verified Clinical Work Samples',
      amount: portfolioFee,
    },
    {
      slNo: 4,
      particulars: 'Certification & Cohort Registration',
      description: 'Official Completion Certificate & Alumni Network Onboarding',
      amount: certFee,
    },
  ]
}

export function formatKesCurrency(amount: number): string {
  const num = Number(amount) || 0
  return num.toLocaleString('en-KE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export function formatReceiptDate(dateInput?: string | Date): { dateStr: string; dateTimeStr: string } {
  const d = dateInput ? new Date(dateInput) : new Date()
  const validDate = Number.isNaN(d.getTime()) ? new Date() : d

  const dateStr = validDate.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  const timeStr = validDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })

  return {
    dateStr,
    dateTimeStr: `${dateStr} · ${timeStr}`,
  }
}
