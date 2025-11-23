import React, { useState, useMemo } from 'react';
import { useTransactions } from '../hooks/useTransactions';
import { formatCurrency } from '../utils/formatters';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Download, ChevronLeft, ChevronRight } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const Reports: React.FC = () => {
    const [date, setDate] = useState(new Date());
    const { data: transactions, isLoading } = useTransactions(date.getFullYear(), date.getMonth());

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

        const byCategory = Object.entries(categoryMap)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value);

        return { income, expenses, savings: income - expenses, byCategory };
    }, [transactions]);

    const handleExportCSV = () => {
        if (!transactions) return;

        const headers = ['Date', 'Type', 'Category', 'Amount', 'Notes'];
        const rows = transactions.map(t => [
            t.date.toDate().toLocaleDateString(),
            t.type,
            t.category,
            t.amount.toString(),
            `"${t.notes || ''}"`
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `transactions_${date.getFullYear()}_${date.getMonth() + 1}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (isLoading) return <div className="p-8 text-center">Loading reports...</div>;

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <h2 className="text-2xl font-bold text-gray-800">Monthly Report</h2>

                <div className="flex items-center gap-4">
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

                    <button
                        onClick={handleExportCSV}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors font-medium"
                    >
                        <Download size={18} />
                        <span className="hidden sm:inline">Export CSV</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-gray-500 text-sm font-medium">Net Savings</h3>
                    <p className={`text-3xl font-bold mt-2 ${summary.savings >= 0 ? 'text-indigo-600' : 'text-red-500'}`}>
                        {formatCurrency(summary.savings)}
                    </p>
                    <p className="text-sm text-gray-400 mt-1">
                        {summary.savings >= 0 ? 'Saved this month' : 'Overspent this month'}
                    </p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 md:col-span-2 flex flex-col justify-center">
                    <div className="flex items-center justify-between px-4">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Income</h3>
                            <p className="text-xl font-bold text-green-600">{formatCurrency(summary.income)}</p>
                        </div>
                        <div className="h-8 w-px bg-gray-200"></div>
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Expenses</h3>
                            <p className="text-xl font-bold text-red-600">{formatCurrency(summary.expenses)}</p>
                        </div>
                        <div className="h-8 w-px bg-gray-200"></div>
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Savings Rate</h3>
                            <p className="text-xl font-bold text-indigo-600">
                                {summary.income > 0 ? Math.round((summary.savings / summary.income) * 100) : 0}%
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-96">
                <h3 className="text-gray-800 font-semibold mb-6">Spending by Category</h3>
                {summary.byCategory.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={summary.byCategory} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} />
                            <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `$${value}`} />
                            <Tooltip formatter={(value: number) => formatCurrency(value)} cursor={{ fill: '#f9fafb' }} />
                            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                {summary.byCategory.map((_, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="h-full flex items-center justify-center text-gray-400">
                        No data available for this month
                    </div>
                )}
            </div>
        </div>
    );
};

export default Reports;
