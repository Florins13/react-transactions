import { useEffect, useState } from "react"
import type { CreateTransactionRequest, PatchTransactionRequest, Transaction, TransactionListResponse } from "../../types/transaction"
import TransactionRow from "./TransactionRow"

interface ProblemDetails {
    detail?: string
    errors?: { field: string, message: string }[]
}

async function getErrorMessage(response: Response): Promise<string> {
    try {
        const problem: ProblemDetails = await response.json()
        if (problem.errors?.length) {
            return problem.errors.map(e => `${e.field} ${e.message}`).join(', ')
        }
        if (problem.detail) {
            return problem.detail
        }
    } catch {
        // response body is not JSON
    }
    return `Request failed: ${response.status}`
}

function sendJson<T>(url: string, method: 'POST' | 'PATCH', body: unknown): Promise<T> {
    return fetch(url, {
        method,
        body: JSON.stringify(body),
        headers: { "Content-Type": method === 'PATCH' ? "application/merge-patch+json" : "application/json" },
    }).then(async response => {
        if (!response.ok) {
            throw new Error(await getErrorMessage(response))
        }
        return response.json() as Promise<T>
    })
}


export default function Transaction() {
    const BACKEND_URL = 'http://localhost:8090/api/transactions'
    const [transactionResponse, setTransactionResponse] = useState<TransactionListResponse | null>(null)
    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [error, setError] = useState<string | null>(null)
    const [inputTransaction, setInputTransaction] = useState('');
    const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set())
    useEffect(() => {
        const controller = new AbortController()
        fetch(BACKEND_URL, {
            signal: controller.signal,
        })
            .then(response => {
            if (!response.ok) {
                throw new Error(`Failed to fetch transactions: ${response.status}`)
            }
            return response.json()
            })
            .then((data: TransactionListResponse) => {
            if (!controller.signal.aborted) {
                setTransactionResponse(data)
            }
            })
            .catch((error: unknown) => {
            if (!controller.signal.aborted) {
                setError(
                error instanceof Error ? error.message : 'Failed to load transactions'
                )
            }
            })
            .finally(() => {
            if (!controller.signal.aborted) {
                setIsLoading(false)
            }
            })
    return () => controller.abort()
    }, [])

    function addTransaction(value: string){
        if (!value) return

        const now = Date.now()
        const newTransaction: Transaction = {
            id: crypto.randomUUID(),
            amount: '0.00',
            currency: 'EUR',
            description: value,
            category: 'GENERAL',
            state: 'PENDING',
            createdDate: now,
            updatedDate: now,
        }

        setTransactionResponse(prev =>
            prev ? { ...prev, items: [newTransaction, ...prev.items], total: prev.total + 1 } : prev
        )
        setInputTransaction('')
    }

    function addBackendTransaction(value: string){
        if (!value) return

        const now = Date.now()
        const newTransaction: CreateTransactionRequest = {
            amount: '1.25',
            currency: 'EUR',
            description: value,
            category: 'GENERAL',
            state: 'PENDING',
            createdDate: now,
            updatedDate: now,
        }

        sendJson<Transaction>(BACKEND_URL, 'POST', newTransaction)
            .then(data => {
                setTransactionResponse(prev => prev ? { ...prev, items: [data, ...prev.items], total: prev.total + 1 } : prev)
            })
    }

    function deleteTransaction(id: string){
        setDeletingIds(prev => new Set(prev).add(id))
        fetch(`${BACKEND_URL}/${id}`, {method: 'DELETE'}).then(response => {
        if (!response.ok) {
            throw new Error(`Failed to fetch transactions: ${response.status}`)
        }
        setTransactionResponse(prev =>
            prev ? { ...prev, items: prev.items.filter(t => t.id !== id), total: prev.total - 1 } : prev
                )
            })
        .catch((error: unknown) => {
            setError(error instanceof Error ? error.message : 'Failed to delete transaction')
        }).finally(() => {
        setDeletingIds(prev => {
            const next = new Set(prev)
            next.delete(id)
            return next
            })
        })
    }

    function replaceInList(updated: Transaction) {
        setTransactionResponse(prev =>
            prev ? { ...prev, items: prev.items.map(t => t.id === updated.id ? updated : t) } : prev
        )
    }

    function patchTransaction(id: string, changes: PatchTransactionRequest): Promise<void> {
        return sendJson<Transaction>(`${BACKEND_URL}/${id}`, 'PATCH', changes).then(replaceInList)
    }

    if(isLoading){
        return <p>Loading ...</p>
    }
    if(error){
        return <p role="alert">{error}</p>
    }
    if (!transactionResponse?.items.length) {
        return <p>No transactions found.</p>
    }
    return (
        <>
            <input value={inputTransaction} onChange={e => setInputTransaction(e.target.value)}></input> 
            <button onClick={() => addTransaction(inputTransaction)}>add to ui state</button>
            <button onClick={() => addBackendTransaction(inputTransaction)}>add to backend state</button>
            <table>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Description</th>
                        <th>Category</th>
                        <th>State</th>
                        <th>Amount</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {transactionResponse.items.map(transaction => (
                        <TransactionRow key={transaction.id}
                                        transaction={transaction} 
                                        onDelete={() => deleteTransaction(transaction.id)}
                                        onPatch={changes => patchTransaction(transaction.id, changes)}
                                        isDeleting={deletingIds.has(transaction.id)}
                                        />
                    ))}
                </tbody>
            </table>
        </>
    )
}


// react renders, since the resp is async, react does know it has to uipdate the state, thats why we need to use useState
