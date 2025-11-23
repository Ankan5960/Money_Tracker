import React, { useState, useMemo } from 'react';
import { useTransactions, useSeedTransactions } from '../hooks/useTransactions';
import { formatCurrency } from '../utils/formatters';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const Dashboard: React.FC = () => {
    const [date, setDate] = useState(new Date());
    const { data: transactions, isLoading } = useTransactions(date.getFullYear(), date.getMonth());
    const seedMutation = useSeedTransactions();

    const handlePrevMonth = () => {
        setDate(new Date(date.getFullYear(), date.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setDate(new Date(date.getFullYear(), date.getMonth() + 1, 1));
    };

    const summary = useMemo(() => {
        if (!transactions) return { income: 0, expenses: 0, savings: 0, byCategory: [] };

        const income = transactions
            .filter(t => t.type === 'credit')
            .reduce((sum, t) => sum + t.amount, 0);

        const expenses = transactions
            .filter(t => t.type === 'debit')
            .reduce((sum, t) => sum + t.amount, 0);

        const categoryMap = transactions
            .filter(t => t.type === 'debit')
            .reduce((acc, t) => {
                acc[t.category] = (acc[t.category] || 0) + t.amount;
                return acc;
            }, {} as Record<string, number>);

        const byCategory = Object.entries(categoryMap).map(([name, value]) => ({ name, value }));

        return { income, expenses, savings: income - expenses, byCategory };
    }, [transactions]);

    if (isLoading) return <div className="p-8 text-center">Loading dashboard...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
                <div className="flex items-center gap-4">
                    <button onClick={() => seedMutation.mutate()} className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
                        <RefreshCw size={14} /> Seed Data
                    </button>
                    <div className="flex items-center bg-white rounded-lg shadow-sm border border-gray-200 p-1">
                        <button onClick={handlePrevMonth} className="p-1 hover:bg-gray-100 rounded">
                            <ChevronLeft size={20} />
                        </button>
                        <span className="px-4 font-medium min-w-[140px] text-center">
                            {date.toLocaleString('default', { month: 'long', year: 'numeric' })}
                        </span>
                        <button onClick={handleNextMonth} className="p-1 hover:bg-gray-100 rounded">
                            <ChevronRight size={20} />
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-gray-500 text-sm font-medium">Total Income</h3>
                    <p className="text-2xl font-bold text-green-600 mt-2">{formatCurrency(summary.income)}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-gray-500 text-sm font-medium">Total Expenses</h3>
                    <p className="text-2xl font-bold text-red-600 mt-2">{formatCurrency(summary.expenses)}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-gray-500 text-sm font-medium">Net Savings</h3>
                    <p className={`text-2xl font-bold mt-2 ${summary.savings >= 0 ? 'text-indigo-600' : 'text-red-500'}`}>
                        {formatCurrency(summary.savings)}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80">
                    <h3 className="text-gray-800 font-semibold mb-4">Expenses by Category</h3>
                    {summary.byCategory.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={summary.byCategory}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {summary.byCategory.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-full flex items-center justify-center text-gray-400">
                            No expenses this month
                        </div>
                    )}
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80 overflow-y-auto">
                    <h3 className="text-gray-800 font-semibold mb-4">Recent Transactions</h3>
                    <div className="space-y-3">
                        {transactions?.slice(0, 5).map((t) => (
                            <div key={t.id} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-lg transition-colors border border-gray-100">
                                <div>
                                    <p className="font-medium text-gray-800 capitalize">{t.category}</p>
                                    <p className="text-xs text-gray-500">{t.date.toDate().toLocaleDateString()}</p>
                                </div>
                                <span className={`font-semibold ${t.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                                    {t.type === 'credit' ? '+' : '-'}{formatCurrency(t.amount)}
                                </span>
                            </div>
                        ))}
                        {(!transactions || transactions.length === 0) && (
                            <div className="text-center text-gray-400 py-8">No transactions found</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
