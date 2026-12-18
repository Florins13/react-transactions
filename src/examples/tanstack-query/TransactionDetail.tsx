import { Link, useParams } from "react-router"
import { useTransaction } from "./queries"

export default function TransactionDetail() {
    const { id = '' } = useParams()
    const { data, isPending, isError, error } = useTransaction(id)

    return (
        <>
            <p><Link to="/tan-stack">← Back to list</Link></p>
            {isPending && <p>Loading ...</p>}
            {isError && <p role="alert">{error.message}</p>}
            {data && (
                <dl>
                    <dt>Id</dt><dd>{data.id}</dd>
                    <dt>Description</dt><dd>{data.description}</dd>
                    <dt>Category</dt><dd>{data.category}</dd>
                    <dt>State</dt><dd>{data.state}</dd>
                    <dt>Amount</dt><dd>{data.amount} {data.currency}</dd>
                    <dt>Created</dt><dd>{new Date(data.createdDate).toLocaleString()}</dd>
                    <dt>Updated</dt><dd>{new Date(data.updatedDate).toLocaleString()}</dd>
                </dl>
            )}
        </>
    )
}
