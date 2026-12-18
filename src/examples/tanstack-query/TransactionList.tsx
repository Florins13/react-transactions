import { Link } from "react-router"
import { useTransactions } from "./queries"

export default function TransactionList() {
    const { data, isPending, isError, error, isFetching, refetch } = useTransactions()

    if (isPending) {
        return <p>Loading ...</p>
    }
    if (isError) {
        return <p role="alert">{error.message}</p>
    }
    if (!data.items.length) {
        return <p>No transactions found.</p>
    }

    return (
        <>
            <button onClick={() => refetch()} disabled={isFetching}>{isFetching ? 'Refreshing…' : 'Refresh'}</button>
            <table>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Description</th>
                        <th>Category</th>
                        <th>State</th>
                        <th>Amount</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {data.items.map(transaction => (
                        <tr key={transaction.id}>
                            <td>{new Date(transaction.createdDate).toLocaleString()}</td>
                            <td>{transaction.description}</td>
                            <td>{transaction.category}</td>
                            <td>{transaction.state}</td>
                            <td style={{ textAlign: 'right' }}>
                                {new Intl.NumberFormat(undefined, { style: 'currency', currency: transaction.currency }).format(Number(transaction.amount))}
                            </td>
                            <td><Link to={transaction.id}>Details</Link></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    )
}
