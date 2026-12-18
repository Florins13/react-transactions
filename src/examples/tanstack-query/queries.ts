import { useQuery } from "@tanstack/react-query"
import { fetchTransaction, fetchTransactions } from "./api"

export const transactionKeys = {
    all: ['transactions'] as const,
    list: () => [...transactionKeys.all, 'list'] as const,
    detail: (id: string) => [...transactionKeys.all, 'detail', id] as const,
}

export function useTransactions() {
    return useQuery({
        queryKey: transactionKeys.list(),
        queryFn: ({ signal }) => fetchTransactions(signal),
    })
}

export function useTransaction(id: string) {
    return useQuery({
        queryKey: transactionKeys.detail(id),
        queryFn: ({ signal }) => fetchTransaction(id, signal),
    })
}
