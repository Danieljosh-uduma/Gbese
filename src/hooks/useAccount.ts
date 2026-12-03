import { useCallback, useEffect, useState } from 'react'
import { useAuth } from './useAuth'
import { getUserDetails } from '../services/marketplace'
import { getTransactionHistory } from '../services/debtTransfer'
import { userType } from '../types/User'

export type Transaction = {
    _id?: string
    type: string
    amount: string
    createdAt: string
    recipient: string
    status: string
    purpose?: string
    transferId?: string
    debtSource?: string
    incentive?: string
    note?: string
}

/** Refreshes the signed-in user's balance/coins from the API on mount. */
export function useAccountRefresh() {
    const { user, login, logout } = useAuth()
    const token = user?.token
    useEffect(() => {
        if (!token) return
        getUserDetails(token)
            .then(res => {
                if (res.success) login({ ...user, ...res.data, token, fullname: user?.fullname } as userType)
                else if (res.status === 401) logout()
            })
            .catch(() => { /* keep cached values */ })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token])
}

export function useTransactions() {
    const { user, logout } = useAuth()
    const [data, setData] = useState<Transaction[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const token = user?.token

    const load = useCallback(() => {
        setLoading(true)
        setError('')
        getTransactionHistory(token)
            .then(res => {
                if (res.success) setData(res.data ?? [])
                else if (res.status === 401) logout()
                else setError('We couldn’t load your transactions.')
            })
            .catch(() => setError('We couldn’t load your transactions. Check your connection and try again.'))
            .finally(() => setLoading(false))
    }, [token, logout])

    useEffect(() => { load() }, [load])
    return { data, loading, error, reload: load }
}
