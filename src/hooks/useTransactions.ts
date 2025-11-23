import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import * as api from '../services/firestore';
import type { Transaction } from '../types';

export const useTransactions = (year: number, month: number) => {
    const { user } = useAuth();
    return useQuery({
        queryKey: ['transactions', user?.uid, year, month],
        queryFn: () => {
            if (!user) return Promise.resolve([]);
            return api.getTransactionsByMonth(user.uid, year, month);
        },
        enabled: !!user,
    });
};

export const useAddTransaction = () => {
    const { user } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => {
            if (!user) throw new Error('User not authenticated');
            return api.addTransaction(user.uid, transaction);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
        },
    });
};

export const useDeleteTransaction = () => {
    const { user } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => {
            if (!user) throw new Error('User not authenticated');
            return api.deleteTransaction(user.uid, id);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
        },
    });
};

export const useSeedTransactions = () => {
    const { user } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => {
            if (!user) throw new Error('User not authenticated');
            return api.seedTransactions(user.uid);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
        },
    });
};
