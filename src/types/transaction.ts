export const CATEGORIES = [
  'GROCERIES',
  'RESTAURANTS',
  'TRANSPORT',
  'TRAVEL',
  'SHOPPING',
  'ENTERTAINMENT',
  'BILLS',
  'HEALTH',
  'TRANSFER',
  'GENERAL',
] as const

export type Category = typeof CATEGORIES[number]

export const TRANSACTION_STATES = [
  'PENDING',
  'ACTIVE',
  'COMPLETED',
  'DECLINED',
  'REVERTED',
] as const

export type TransactionState = typeof TRANSACTION_STATES[number]

export interface Transaction {
  id: string
  amount: string
  currency: string
  description: string
  category: Category
  state: TransactionState
  createdDate: number
  updatedDate: number
}

export interface TransactionListResponse {
  items: Transaction[]
  total: number
  limit: number
  offset: number
}

export interface CreateTransactionRequest {
  amount: string
  currency: string
  description: string
  category: Category
  state?: TransactionState
  createdDate: number
  updatedDate: number
}


export interface ReplaceTransactionRequest {
  amount: string
  currency: string
  description: string
  category: Category
  state: TransactionState
}

/** Body of PATCH (JSON Merge Patch): only the fields to change */
export type PatchTransactionRequest = Partial<ReplaceTransactionRequest>
