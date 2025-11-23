import { Timestamp } from 'firebase/firestore';

export type TransactionType = 'debit' | 'credit';

export interface Transaction {
    id: string;
    date: Timestamp;
    type: TransactionType;
    category: string;
    amount: number;
    notes?: string;
    createdAt: Timestamp;
}

export interface UserSettings {
    currency: string;
}

export interface ExpenseSummary {
    income: number;
    expenses: number;
    savings: number;
    categoryBreakdown: Record<string, number>;
}
