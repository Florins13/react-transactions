import type { Transaction, TransactionListResponse } from "../../types/transaction"

const BACKEND_URL = 'http://localhost:8090/api/transactions'

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
    const response = await fetch(url, { signal })
    if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`)
    }
    return response.json() as Promise<T>
}

export function fetchTransactions(signal?: AbortSignal): Promise<TransactionListResponse> {
    return getJson<TransactionListResponse>(BACKEND_URL, signal)
}

export function fetchTransaction(id: string, signal?: AbortSignal): Promise<Transaction> {
    return getJson<Transaction>(`${BACKEND_URL}/${encodeURIComponent(id)}`, signal)
}
