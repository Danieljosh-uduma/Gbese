// In-browser mock database for Gbese. Persists to localStorage so testers
// keep their accounts, balances and transactions across reloads.

export type Role = 'benefactor' | 'beneficiary'

export type MockUser = {
    _id: string
    fullName: string
    email: string
    password: string
    phone: string
    dateOfBirth: string
    gender: string
    type: Role
    accNumber: string
    balance: number
    coins: number
    creditLimit: number
    amountInvested: number
    RIO: number
    helped: number
    stat: {
        debtTransfers: number
        helped: number
        successRate: number
        responseTime: number
        repeatCase: number
    }
    createdAt: string
    updatedAt: string
}

export type MockTransaction = {
    _id: string
    userId: string
    type: string
    amount: string
    createdAt: string
    recipient: string
    status: 'Complete' | 'Pending' | 'Failed'
    purpose?: string
    transferId?: string
    debtSource?: string
    incentive?: string
    note?: string
}

export type MockDebt = {
    _id: string
    userId: string
    bankCode: string
    debtSource: string
    amount: number
    accountNumber: string
    dueDate: string
    interestRate: number
    incentives: string
    description: string
    transferMethod: string
    receiverId?: string
    statementFileName?: string
    paymentLink: string
    createdAt: string
}

export type PendingSignup = {
    key: string
    phone: string
    verified: boolean
    userId?: string
}

export type MockDB = {
    version: number
    users: MockUser[]
    transactions: MockTransaction[]
    debts: MockDebt[]
    signups: PendingSignup[]
}

const STORAGE_KEY = 'gbese-mock-db'
const VERSION = 1

export const DEMO_PASSWORD = '123456'
export const DEMO_OTP = '12345'

export function uid(prefix = '') {
    return prefix + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
}

export function accountNumber() {
    return '20' + Math.floor(10000000 + Math.random() * 89999999).toString()
}

/** Formats a date the way the real API does: "dd/mm/yy - hh:mm" */
export function apiDate(d: Date) {
    const p = (n: number) => n.toString().padStart(2, '0')
    return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${String(d.getFullYear()).slice(-2)} - ${p(d.getHours())}:${p(d.getMinutes())}`
}

function daysAgo(n: number, hour = 10) {
    const d = new Date()
    d.setDate(d.getDate() - n)
    d.setHours(hour, 15, 0, 0)
    return d
}

function makeUser(partial: Partial<MockUser> & Pick<MockUser, '_id' | 'fullName' | 'email' | 'type'>): MockUser {
    const now = new Date().toISOString()
    return {
        password: DEMO_PASSWORD,
        phone: '08000000000',
        dateOfBirth: '1995-01-01',
        gender: 'other',
        accNumber: accountNumber(),
        balance: 0,
        coins: 50,
        creditLimit: partial.type === 'beneficiary' ? 50000 : 0,
        amountInvested: 0,
        RIO: 0,
        helped: 0,
        stat: { debtTransfers: 0, helped: 0, successRate: 0, responseTime: 0, repeatCase: 0 },
        createdAt: now,
        updatedAt: now,
        ...partial,
    }
}

function seed(): MockDB {
    const ada = makeUser({
        _id: 'u_ada', fullName: 'Ada Okafor', email: 'ada@gbese.test', type: 'beneficiary',
        accNumber: '2034567810', balance: 18500, coins: 120, creditLimit: 50000, phone: '08031234567',
        stat: { debtTransfers: 3, helped: 0, successRate: 92, responseTime: 4, repeatCase: 1 },
    })
    const tunde = makeUser({
        _id: 'u_tunde', fullName: 'Tunde Bakare', email: 'tunde@gbese.test', type: 'benefactor',
        accNumber: '2045678921', balance: 245000, coins: 340, amountInvested: 182000, RIO: 11.4, helped: 14,
        phone: '08051234567',
        stat: { debtTransfers: 14, helped: 14, successRate: 98, responseTime: 2, repeatCase: 3 },
    })
    const benefactors: MockUser[] = [
        ['u_ngozi', 'Ngozi Eze', 9, 96, 1, 2],
        ['u_emeka', 'Emeka Nwosu', 22, 88, 3, 5],
        ['u_halima', 'Halima Bello', 5, 100, 1, 0],
        ['u_seyi', 'Seyi Adeyemi', 31, 91, 6, 7],
        ['u_chioma', 'Chioma Obi', 12, 94, 2, 1],
    ].map(([id, name, helped, rate, resp, repeat]) => makeUser({
        _id: id as string, fullName: name as string, email: `${(name as string).split(' ')[0].toLowerCase()}@gbese.test`,
        type: 'benefactor', balance: 100000, helped: helped as number,
        stat: { debtTransfers: helped as number, helped: helped as number, successRate: rate as number, responseTime: resp as number, repeatCase: repeat as number },
    }))

    const transactions: MockTransaction[] = [
        { _id: uid('t_'), userId: 'u_ada', type: 'Fund Account', amount: '₦20,000', createdAt: apiDate(daysAgo(9)), recipient: 'Ada Okafor', status: 'Complete', transferId: 'GB-' + uid().toUpperCase().slice(0, 6), purpose: 'Wallet top-up' },
        { _id: uid('t_'), userId: 'u_ada', type: 'Debt Transfer', amount: '₦35,000', createdAt: apiDate(daysAgo(6, 14)), recipient: 'Marketplace', status: 'Pending', transferId: 'GB-' + uid().toUpperCase().slice(0, 6), debtSource: 'FairMoney', incentive: '15 Gbese coins', purpose: 'Loan repayment', note: 'School fees loan due end of month.' },
        { _id: uid('t_'), userId: 'u_ada', type: 'Send Money', amount: '₦1,500', createdAt: apiDate(daysAgo(3, 18)), recipient: 'Tunde Bakare', status: 'Complete', transferId: 'GB-' + uid().toUpperCase().slice(0, 6), purpose: 'Transfer' },
        { _id: uid('t_'), userId: 'u_ada', type: 'Send Money', amount: '₦4,000', createdAt: apiDate(daysAgo(1, 9)), recipient: '2099999999', status: 'Failed', transferId: 'GB-' + uid().toUpperCase().slice(0, 6), purpose: 'Transfer', note: 'Recipient account not found.' },
        { _id: uid('t_'), userId: 'u_tunde', type: 'Fund Account', amount: '₦150,000', createdAt: apiDate(daysAgo(12)), recipient: 'Tunde Bakare', status: 'Complete', transferId: 'GB-' + uid().toUpperCase().slice(0, 6) },
        { _id: uid('t_'), userId: 'u_tunde', type: 'Debt Payment', amount: '₦12,000', createdAt: apiDate(daysAgo(5)), recipient: 'Jamal Reed', status: 'Complete', transferId: 'GB-' + uid().toUpperCase().slice(0, 6), debtSource: 'Opay', incentive: '9.8% return' },
        { _id: uid('t_'), userId: 'u_tunde', type: 'Send Money', amount: '₦1,500', createdAt: apiDate(daysAgo(3, 18)), recipient: 'Ada Okafor', status: 'Complete', transferId: 'GB-' + uid().toUpperCase().slice(0, 6), purpose: 'Received' },
    ]

    return { version: VERSION, users: [ada, tunde, ...benefactors], transactions, debts: [], signups: [] }
}

let cache: MockDB | null = null

export function db(): MockDB {
    if (cache) return cache
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) {
            const parsed = JSON.parse(raw) as MockDB
            if (parsed.version === VERSION) {
                cache = parsed
                return cache
            }
        }
    } catch {
        // fall through to seed
    }
    cache = seed()
    save()
    return cache
}

export function save() {
    if (cache) localStorage.setItem(STORAGE_KEY, JSON.stringify(cache))
}

export function resetDB() {
    cache = seed()
    save()
}
