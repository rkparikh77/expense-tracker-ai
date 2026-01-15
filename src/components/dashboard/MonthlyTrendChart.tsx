'use client';

import React from 'react';
import { useExpenses } from '@/context/ExpenseContext';
import { formatCurrency } from '@/lib/utils';

export default function MonthlyTrendChart() {
  const { summary, isLoading } = useExpenses();

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="h-5 bg-gray-200 rounded w-40 mb-6 animate-pulse" />
        <div className="h-48 flex items-end justify-between gap-2">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="flex-1 bg-gray-200 rounded-t animate-pulse"
              style={{ height: `${Math.random() * 80 + 20}%` }}
            />
          ))}
        </div>
      </div>
    );
  }

  const { monthlyTrend } = summary;
  const maxAmount = Math.max(...monthlyTrend.map((m) => m.amount), 1);
  const hasData = monthlyTrend.some((m) => m.amount > 0);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Monthly Trend</h3>

      {!hasData ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <p className="text-gray-500">No trend data available</p>
        </div>
      ) : (
        <div className="h-48">
          <div className="flex items-end justify-between gap-2 h-full">
            {monthlyTrend.map((month, index) => {
              const heightPercent = maxAmount > 0 ? (month.amount / maxAmount) * 100 : 0;

              return (
                <div key={month.month} className="flex-1 flex flex-col items-center group">
                  <div className="relative w-full flex flex-col items-center flex-1">
                    {/* Tooltip */}
                    <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                      <div className="bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap">
                        {formatCurrency(month.amount)}
                      </div>
                    </div>

                    {/* Bar */}
                    <div className="w-full flex items-end justify-center h-full">
                      <div
                        className="w-full max-w-12 bg-indigo-500 rounded-t transition-all duration-500 ease-out hover:bg-indigo-600 cursor-pointer"
                        style={{
                          height: `${Math.max(heightPercent, month.amount > 0 ? 5 : 0)}%`,
                          minHeight: month.amount > 0 ? '4px' : '0',
                        }}
                      />
                    </div>
                  </div>

                  {/* Month Label */}
                  <span className="text-xs text-gray-500 mt-2 font-medium">{month.month}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
