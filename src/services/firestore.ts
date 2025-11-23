import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
    where,
    orderBy,
    getDocs,
    Timestamp,
    writeBatch
} from 'firebase/firestore';
import { db } from '../firebase';
import type { Transaction, TransactionType } from '../types';

const getTransactionsCollection = (uid: string) => collection(db, 'users', uid, 'transactions');

export const addTransaction = async (uid: string, transaction: Omit<Transaction, 'id' | 'createdAt'>) => {
    const colRef = getTransactionsCollection(uid);
    const docRef = await addDoc(colRef, {
        ...transaction,
        createdAt: Timestamp.now(),
    });
    return docRef.id;
};

export const updateTransaction = async (uid: string, id: string, transaction: Partial<Transaction>) => {
    const docRef = doc(db, 'users', uid, 'transactions', id);
    await updateDoc(docRef, transaction);
};

export const deleteTransaction = async (uid: string, id: string) => {
    const docRef = doc(db, 'users', uid, 'transactions', id);
    await deleteDoc(docRef);
};

export const getTransactionsByMonth = async (uid: string, year: number, month: number) => {
    const start = new Date(year, month, 1);
    const end = new Date(year, month + 1, 0, 23, 59, 59);

    const q = query(
        getTransactionsCollection(uid),
        where('date', '>=', Timestamp.fromDate(start)),
        where('date', '<=', Timestamp.fromDate(end)),
        orderBy('date', 'desc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
};

export const seedTransactions = async (uid: string) => {
    const batch = writeBatch(db);
    const categories = ['food', 'rent', 'transport', 'shopping', 'bills', 'entertainment'];

    for (let i = 0; i < 10; i++) {
        const docRef = doc(getTransactionsCollection(uid));
        const type: TransactionType = Math.random() > 0.3 ? 'debit' : 'credit';
        const amount = Math.floor(Math.random() * 1000) + 50;
        const category = type === 'credit' ? 'income' : categories[Math.floor(Math.random() * categories.length)];

        batch.set(docRef, {
            date: Timestamp.fromDate(new Date(2025, 10, Math.floor(Math.random() * 28) + 1)), // Nov 2025
            type,
            category,
            amount,
            notes: `Sample transaction ${i + 1}`,
            createdAt: Timestamp.now(),
        });
    }

    await batch.commit();
};
