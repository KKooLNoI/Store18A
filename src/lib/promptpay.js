/**
 * Thai PromptPay EMVCo QR Code Payload Generator (BOT Standard)
 * Supports:
 * - 10-digit Thai mobile number (e.g. 0617856138 -> 0066617856138)
 * - 13-digit National ID / Tax ID
 * - 15-digit e-Wallet ID
 */

function tlv(id, value) {
  const str = String(value)
  const len = String(str.length).padStart(2, '0')
  return `${id}${len}${str}`
}

function crc16Ccitt(payload) {
  let crc = 0xffff
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff
      } else {
        crc = (crc << 1) & 0xffff
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

export function sanitizePromptPayId(raw) {
  return String(raw || '').replace(/[^0-9]/g, '')
}

export function generatePromptPayPayload(rawId, amount) {
  const digits = sanitizePromptPayId(rawId)
  if (!digits) return ''

  let targetTag = ''
  if (digits.length === 10 && digits.startsWith('0')) {
    // Mobile number -> 0066 + last 9 digits
    targetTag = tlv('01', `0066${digits.slice(1)}`)
  } else if (digits.length === 13) {
    // National ID / Tax ID
    targetTag = tlv('02', digits)
  } else if (digits.length === 15) {
    // e-Wallet ID
    targetTag = tlv('03', digits)
  } else if (digits.length === 11 && digits.startsWith('66')) {
    targetTag = tlv('01', `00${digits}`)
  } else {
    return ''
  }

  const numericAmount = Number(amount)
  const hasAmount = Number.isFinite(numericAmount) && numericAmount > 0

  const merchantInfo = tlv(
    '29',
    tlv('00', 'A000000677010111') + targetTag
  )

  const parts = [
    tlv('00', '01'), // Payload Format Indicator
    tlv('01', hasAmount ? '12' : '11'), // 12 = Dynamic (with amount), 11 = Static
    merchantInfo,
    tlv('58', 'TH'), // Country Code
    tlv('53', '764'), // Currency THB
  ]

  if (hasAmount) {
    parts.push(tlv('54', numericAmount.toFixed(2)))
  }

  const body = parts.join('') + '6304'
  return body + crc16Ccitt(body)
}

export function formatBaht(amount) {
  const n = Number(amount || 0)
  if (!Number.isFinite(n)) return '฿0'
  const isWhole = Math.abs(n - Math.round(n)) < 0.001
  return `฿${n.toLocaleString('th-TH', {
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: 2,
  })}`
}

export function formatNumber(amount) {
  const n = Number(amount || 0)
  if (!Number.isFinite(n)) return '0.00'
  return n.toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export function formatThaiDateTime(iso) {
  if (!iso) return '-'
  const d = new Date(iso)
  return d.toLocaleString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatThaiDate(iso) {
  if (!iso) return '-'
  const d = new Date(iso)
  return d.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
