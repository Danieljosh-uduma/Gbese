// KYC answers are kept on this device until the API supports verification.
export type KycDraft = { bvn: string; address: string; proofName: string; status: 'draft' | 'submitted' }
const KEY = 'gbese-kyc'

export function readKyc(): KycDraft {
    try { return { bvn: '', address: '', proofName: '', status: 'draft', ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } }
    catch { return { bvn: '', address: '', proofName: '', status: 'draft' } }
}
export function writeKyc(patch: Partial<KycDraft>) {
    localStorage.setItem(KEY, JSON.stringify({ ...readKyc(), ...patch }))
}
