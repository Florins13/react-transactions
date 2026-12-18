import { useState } from "react"
import { TRANSACTION_STATES } from "../../types/transaction"
import type { PatchTransactionRequest, Transaction, TransactionState } from "../../types/transaction"

interface TransactionRowProps {
    transaction: Transaction
    onDelete: () => void
    onPatch: (changes: PatchTransactionRequest) => Promise<void>
    isDeleting: boolean
}

// a react component always receive one argument, the props object
// <TransactionRow transaction={t} onDelete={fn} />
// calls your function as  TransactionRow({ transaction: t, onDelete: fn }) , with all the attributes collected into one object.
// destructuring the object in arguemtn instead of doing props: TransactionRowProps
export default function TransactionRow({ transaction, onDelete, onPatch, isDeleting }: TransactionRowProps) {
    const [isSaving, setIsSaving] = useState(false)
    const [saveError, setSaveError] = useState<string | null>(null)

    function submit(request: () => Promise<void>) {
        setIsSaving(true)
        setSaveError(null)
        request()
            .catch((error: unknown) => {
                setSaveError(error instanceof Error ? error.message : 'Failed to save transaction')
            })
            .finally(() => setIsSaving(false))
    }

    function changeState(state: TransactionState) {
        submit(() => onPatch({ state }))
    }

    const amount = new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: transaction.currency,
    }).format(Number(transaction.amount))

    return (
        <tr>
            <td>{new Date(transaction.createdDate).toLocaleString()}</td>
            <td>{transaction.description}</td>
            <td>{transaction.category}</td>
            <td>
                <select
                    aria-label="State"
                    value={transaction.state}
                    disabled={isSaving || isDeleting}
                    onChange={e => changeState(e.target.value as TransactionState)}
                >
                    {TRANSACTION_STATES.map(state => <option key={state} value={state}>{state}</option>)}
                </select>
            </td>
            <td style={{ textAlign: 'right' }}>{amount}</td>
            <td>
                <button onClick={onDelete} disabled={isSaving || isDeleting}>{isDeleting ? 'Deleting…' : 'Delete'}</button>
                {saveError && <p role="alert">{saveError}</p>}
            </td>
        </tr>
    )
}

