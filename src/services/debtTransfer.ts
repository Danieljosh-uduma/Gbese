import { BankDetails } from "../types/debtTransfer";
import { authed } from "./request";

function getBankList(token: string | undefined) {
    return authed('/v3/banks/all', token)
}

function uploadDetail(token: string | undefined, bankDetail: BankDetails) {
    const formData = new FormData()
    formData.append('bankCode', bankDetail.bankCode)
    formData.append('debtSource', bankDetail.debtSource)
    formData.append('amount', String(bankDetail.amount))
    formData.append('accountNumber', bankDetail.accountNumber)
    formData.append('dueDate', bankDetail.dueDate)
    formData.append('interestRate', String(bankDetail.interestRate))
    formData.append('incentives', bankDetail.incentives)
    formData.append('description', bankDetail.description)
    formData.append('transferMethod', bankDetail.method)
    formData.append('statementFile', bankDetail.statementFile)
    if (bankDetail.method === 'specific') {
        formData.append('receiverId', bankDetail.selectedUser)
    }
    return authed('/v4/debt/upload', token, { method: 'POST', body: formData })
}

function fundAccount(token: string | undefined, amount: string) {
    return authed('/v6/fund/account', token, { method: 'PATCH', body: JSON.stringify({ amount }) })
}

function getTransactionHistory(token: string | undefined) {
    return authed('/v6/transactions', token)
}

function sendMoneyInternal(token: string | undefined, accNumber: string, amount: string, note = '') {
    return authed('/v6/send/internal', token, { method: 'POST', body: JSON.stringify({ accNumber, amount, note }) })
}

export {
    getBankList,
    uploadDetail,
    fundAccount,
    getTransactionHistory,
    sendMoneyInternal,
}
