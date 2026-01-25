'use client';

import SummaryCards from '@/components/dashboard/SummaryCards';
import CategoryChart from '@/components/dashboard/CategoryChart';
import MonthlyTrendChart from '@/components/dashboard/MonthlyTrendChart';
import MonthlyInsights from '@/components/dashboard/MonthlyInsights';
import RecentExpenses from '@/components/dashboard/RecentExpenses';
import ExportButton from '@/components/expenses/ExportButton';
import Link from 'next/link';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Overview of your spending habits</p>
        </div>
        <div className="flex items-center gap-3">
          <ExportButton />
          <Link
            href="/add"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Expense
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <SummaryCards />

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryChart />
        <MonthlyTrendChart />
      </div>

      {/* Monthly Insights */}
      <MonthlyInsights />

      {/* Recent Expenses */}
      <RecentExpenses />
    </div>
  );
}
