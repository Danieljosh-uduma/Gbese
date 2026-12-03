export function naira(value: number | string | undefined, opts: { hide?: boolean } = {}) {
    if (opts.hide) return '₦••••••'
    const n = typeof value === 'string' ? Number(value.replace(/[^\d.-]/g, '')) : value ?? 0
    return '₦' + (Number.isFinite(n) ? n : 0).toLocaleString('en-NG', { maximumFractionDigits: 2 })
}

/** Parses the API's "dd/mm/yy - hh:mm" timestamps. */
export function parseApiDate(value: string): Date | null {
    const m = /^(\d{2})\/(\d{2})\/(\d{2})(?: - (\d{2}):(\d{2}))?/.exec(value ?? '')
    if (!m) {
        const d = new Date(value)
        return isNaN(d.getTime()) ? null : d
    }
    return new Date(2000 + Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4] ?? 0), Number(m[5] ?? 0))
}

export function shortDate(value: string) {
    const d = parseApiDate(value)
    return d ? d.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }) : value
}

export function amountValue(amount: string) {
    return Number(String(amount).replace(/[^\d.-]/g, '')) || 0
}

/** Transaction types that add money to the user's balance. */
export const MONEY_IN = ['Fund Account', 'Received', 'Debt Accepted']
