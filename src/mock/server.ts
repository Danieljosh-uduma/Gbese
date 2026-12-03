// Mock implementation of the Gbese REST API. It intercepts window.fetch for
// requests to the API base URL and answers them from the in-browser database,
// so the whole app can be exercised without the real backend.

import { BASE_URL } from '../services/Auth'
import { apiDate, accountNumber, db, DEMO_OTP, MockUser, resetDB, Role, save, uid } from './db'

type Handler = (ctx: Ctx) => Response | Promise<Response>
type Ctx = {
    params: Record<string, string>
    body: unknown
    form: FormData | null
    user: MockUser | null
}

const BANKS = [
    { code: '044', name: 'Access Bank' },
    { code: '058', name: 'GTBank' },
    { code: '011', name: 'First Bank' },
    { code: '033', name: 'UBA' },
    { code: '057', name: 'Zenith Bank' },
    { code: '50211', name: 'Kuda' },
    { code: '999992', name: 'Opay' },
    { code: '50515', name: 'Moniepoint' },
    { code: '51318', name: 'FairMoney' },
    { code: '565', name: 'Carbon' },
    { code: '50489', name: 'PalmPay' },
    { code: 'IKEDC', name: 'Ikeja Electric (IKEDC)' },
    { code: 'QCRED', name: 'QuickCredit' },
]

const naira = (n: number) => '₦' + n.toLocaleString('en-NG')

function json(data: unknown, status = 200) {
    return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } })
}
const ok = (data: Record<string, unknown> = {}) => json({ success: true, ...data })
const fail = (message: string, status = 400) => json({ success: false, message }, status)
const unauthorized = () => fail('Unauthorized', 401)

function tokenFor(user: MockUser) {
    return `mock.${user._id}`
}

function loginPayload(user: MockUser) {
    const base = {
        accNumber: user.accNumber, balance: user.balance, coins: user.coins,
        createdAt: user.createdAt, updatedAt: user.updatedAt, type: user.type, _id: user._id,
    }
    return {
        success: true,
        message: 'Login successful',
        token: tokenFor(user),
        name: user.fullName,
        Account_Data: user.type === 'benefactor'
            ? { ...base, RIO: user.RIO, amountInvested: user.amountInvested, helped: user.helped }
            : { ...base, creditLimit: user.creditLimit },
    }
}

/** Shape the dashboard merges straight into the stored session user. */
function accountPayload(user: MockUser) {
    return {
        acctNumber: user.accNumber, coins: user.coins, balance: user.balance, type: user.type, _id: user._id,
        creditLimit: user.creditLimit,
        ...(user.type === 'benefactor' ? { amountInvested: user.amountInvested, RIO: user.RIO, helped: user.helped } : {}),
    }
}

function requireUser(handler: Handler): Handler {
    return ctx => (ctx.user ? handler(ctx) : unauthorized())
}

function touch(user: MockUser) {
    user.updatedAt = new Date().toISOString()
}

const routes: Array<[string, string, Handler]> = [
    // --- auth / signup ---
    ['POST', '/v1/phone/register', ({ body }) => {
        const { phone } = body as { phone?: string }
        if (!phone || phone.replace(/\D/g, '').length < 10) return fail('Enter a valid phone number')
        const key = uid('k_')
        db().signups.push({ key, phone, verified: false })
        save()
        return ok({ key, message: `OTP sent. Use ${DEMO_OTP} in demo mode.` })
    }],
    ['POST', '/v1/phone/verify', ({ body }) => {
        const { key, otp } = body as { key?: string; otp?: string }
        const signup = db().signups.find(s => s.key === key)
        if (!signup) return fail('This code has expired. Request a new one.')
        if (otp !== DEMO_OTP) return json({ success: false, message: `Incorrect code. In demo mode the code is ${DEMO_OTP}.` })
        signup.verified = true
        save()
        return ok({ key })
    }],
    ['POST', '/v2/User', ({ body }) => {
        const b = body as { key?: string; fullName?: string; email?: string; password?: string; dateOfBirth?: string; gender?: string }
        const signup = db().signups.find(s => s.key === b.key && s.verified)
        if (!signup) return fail('Verify your phone number first')
        if (db().users.some(u => u.email.toLowerCase() === b.email?.toLowerCase())) {
            return json({ success: false, message: 'An account with this email already exists. Log in instead.' })
        }
        const now = new Date().toISOString()
        const user: MockUser = {
            _id: uid('u_'), fullName: b.fullName ?? '', email: b.email ?? '', password: b.password ?? '',
            phone: signup.phone, dateOfBirth: b.dateOfBirth ?? '', gender: b.gender ?? '', type: 'beneficiary',
            accNumber: accountNumber(), balance: 0, coins: 50, creditLimit: 50000, amountInvested: 0, RIO: 0, helped: 0,
            stat: { debtTransfers: 0, helped: 0, successRate: 0, responseTime: 0, repeatCase: 0 },
            createdAt: now, updatedAt: now,
        }
        db().users.push(user)
        signup.userId = user._id
        save()
        return ok({ key: b.key })
    }],
    ['POST', '/v2/signup', ({ body }) => {
        const { key, type } = body as { key?: string; type?: Role }
        const signup = db().signups.find(s => s.key === key)
        const user = db().users.find(u => u._id === signup?.userId)
        if (!user) return fail('Finish your profile first')
        if (type !== 'benefactor' && type !== 'beneficiary') return fail('Invalid role')
        user.type = type
        user.creditLimit = type === 'beneficiary' ? 50000 : 0
        touch(user)
        db().signups = db().signups.filter(s => s.key !== key)
        save()
        return json(loginPayload(user))
    }],
    ['POST', '/v2/login', ({ body }) => {
        const { email, password } = body as { email?: string; password?: string }
        const user = db().users.find(u => u.email.toLowerCase() === email?.toLowerCase())
        if (!user || user.password !== password) return fail('Invalid credentials', 401)
        return json(loginPayload(user))
    }],

    // --- account ---
    ['GET', '/v5/user/account', requireUser(({ user }) => ok({ data: accountPayload(user!) }))],
    ['GET', '/v5/user/stat', requireUser(({ user }) => ok({ data: user!.stat }))],
    ['GET', '/v5/user/stat/:id', requireUser(({ params }) => {
        const other = db().users.find(u => u._id === params.id)
        return other ? ok({ data: other.stat }) : fail('User not found', 404)
    })],
    ['GET', '/v5/benefactor', requireUser(({ user }) => ok({
        data: db().users
            .filter(u => u.type === 'benefactor' && u._id !== user!._id)
            .map(u => ({
                _id: 'b_' + u._id, helped: u.helped, debtTransfers: u.stat.debtTransfers, repeatCase: u.stat.repeatCase,
                responseTime: u.stat.responseTime, successRate: u.stat.successRate,
                user: { _id: u._id, fullName: u.fullName, type: u.type },
            })),
    }))],

    // --- money ---
    ['GET', '/v3/banks/all', requireUser(() => ok({ data: BANKS }))],
    ['PATCH', '/v6/fund/account', requireUser(({ user, body }) => {
        const amount = Number((body as { amount?: string }).amount)
        if (!amount || amount <= 0) return fail('Enter an amount greater than zero')
        user!.balance += amount
        touch(user!)
        db().transactions.unshift({
            _id: uid('t_'), userId: user!._id, type: 'Fund Account', amount: naira(amount), createdAt: apiDate(new Date()),
            recipient: user!.fullName, status: 'Complete', transferId: 'GB-' + uid().toUpperCase().slice(0, 6), purpose: 'Wallet top-up',
        })
        save()
        // The real API returns a hosted checkout URL; the mock credits instantly.
        return ok({ data: { mock: true, amount, balance: user!.balance } })
    })],
    ['POST', '/v6/send/internal', requireUser(({ user, body }) => {
        const { accNumber, amount: raw, note } = body as { accNumber?: string; amount?: string; note?: string }
        const amount = Number(raw)
        if (!amount || amount <= 0) return fail('Enter an amount greater than zero')
        const to = db().users.find(u => u.accNumber === accNumber)
        if (!to) return fail('No Gbese account matches that number')
        if (to._id === user!._id) return fail('You cannot send money to yourself')
        if (user!.balance < amount) return fail('Insufficient balance')
        user!.balance -= amount
        to.balance += amount
        touch(user!); touch(to)
        const reference = 'GB-' + uid().toUpperCase().slice(0, 8)
        const createdAt = apiDate(new Date())
        db().transactions.unshift(
            { _id: uid('t_'), userId: user!._id, type: 'Send Money', amount: naira(amount), createdAt, recipient: to.fullName, status: 'Complete', transferId: reference, purpose: 'Transfer', note },
            { _id: uid('t_'), userId: to._id, type: 'Received', amount: naira(amount), createdAt, recipient: user!.fullName, status: 'Complete', transferId: reference, purpose: 'Transfer', note },
        )
        save()
        return ok({ data: { to: to.fullName, date: new Date().toDateString(), amount: amount.toLocaleString('en-NG'), reference, fee: '₦0', total: naira(amount) } })
    })],
    ['GET', '/v6/transactions', requireUser(({ user }) => ok({
        data: db().transactions.filter(t => t.userId === user!._id),
    }))],

    // --- debt transfer ---
    ['POST', '/v4/debt/upload', requireUser(({ user, form }) => {
        if (!form) return fail('Expected multipart form data')
        const amount = Number(form.get('amount'))
        if (!amount || amount <= 0) return fail('Enter the debt amount')
        const file = form.get('statementFile')
        const _id = 'GBD-' + uid().toUpperCase().slice(0, 7)
        const bank = BANKS.find(b => b.code === form.get('bankCode'))
        const method = String(form.get('transferMethod') ?? 'marketplace')
        const receiver = db().users.find(u => u._id === form.get('receiverId'))
        const incentives = String(form.get('incentives') ?? '')
        const debt = {
            _id, userId: user!._id, bankCode: String(form.get('bankCode') ?? ''), debtSource: String(form.get('debtSource') ?? ''),
            amount, accountNumber: String(form.get('accountNumber') ?? ''), dueDate: String(form.get('dueDate') ?? ''),
            interestRate: Number(form.get('interestRate') ?? 0), incentives, description: String(form.get('description') ?? ''),
            transferMethod: method, receiverId: receiver?._id, statementFileName: file instanceof File ? file.name : undefined,
            paymentLink: `${location.origin}/pay/${_id.toLowerCase()}`, createdAt: new Date().toISOString(),
        }
        db().debts.push(debt)
        const coins = /^\d+$/.test(incentives) ? Number(incentives) : 0
        if (coins > 0) user!.coins = Math.max(0, user!.coins - coins)
        user!.stat.debtTransfers += 1
        touch(user!)
        db().transactions.unshift({
            _id: uid('t_'), userId: user!._id, type: 'Debt Transfer', amount: naira(amount), createdAt: apiDate(new Date()),
            recipient: receiver?.fullName ?? (method === 'sharedLink' ? 'Payment link' : 'Marketplace'), status: 'Pending',
            transferId: _id, debtSource: bank?.name ?? debt.debtSource, incentive: coins ? `${coins} Gbese coins` : incentives || undefined,
            purpose: debt.debtSource || 'Debt transfer', note: debt.description || undefined,
        })
        save()
        return ok({ data: { _id, amount: String(amount), paymentLink: debt.paymentLink } })
    })],
]

function match(method: string, path: string) {
    for (const [m, pattern, handler] of routes) {
        if (m !== method) continue
        const pp = pattern.split('/'), ap = path.split('/')
        if (pp.length !== ap.length) continue
        const params: Record<string, string> = {}
        if (pp.every((seg, i) => (seg.startsWith(':') ? ((params[seg.slice(1)] = decodeURIComponent(ap[i])), true) : seg.toLowerCase() === ap[i].toLowerCase()))) {
            return { handler, params }
        }
    }
    return null
}

function userFromHeaders(headers: Headers) {
    const auth = headers.get('Authorization') ?? ''
    const token = auth.replace(/^Bearer\s+/i, '')
    if (!token.startsWith('mock.')) return null
    return db().users.find(u => u._id === token.slice(5)) ?? null
}

const delay = () => new Promise(r => setTimeout(r, 250 + Math.random() * 450))

export function installMockServer() {
    const realFetch = window.fetch.bind(window)

    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
        if (!url.startsWith(BASE_URL)) return realFetch(input, init)

        const request = new Request(input, init)
        const path = new URL(url).pathname.replace(new URL(BASE_URL).pathname, '').replace(/\/$/, '')
        const found = match(request.method.toUpperCase(), path)
        await delay()
        if (!found) return fail(`Mock API has no route for ${request.method} ${path}`, 404)

        let body: unknown = {}
        let form: FormData | null = null
        const type = request.headers.get('Content-Type') ?? ''
        if (type.includes('multipart/form-data')) form = await request.formData()
        else if (request.method !== 'GET') body = await request.json().catch(() => ({}))

        try {
            return await found.handler({ params: found.params, body, form, user: userFromHeaders(request.headers) })
        } catch (err) {
            console.error('[mock api]', err)
            return fail('Mock server error', 500)
        }
    }

    Object.assign(window, { gbeseMock: { reset: () => { resetDB(); location.reload() }, db } })
    console.info('%c[gbese] Mock API enabled', 'color:#5D3FD3;font-weight:bold', '— window.gbeseMock.reset() restores demo data')
}
