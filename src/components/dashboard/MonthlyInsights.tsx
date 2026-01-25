'use client';

import React, { useMemo } from 'react';
import { useExpenses } from '@/context/ExpenseContext';
import { CATEGORY_COLORS, CATEGORY_ICONS, ExpenseCategory } from '@/types/expense';
import { formatCurrency } from '@/lib/utils';

export default function MonthlyInsights() {
  const { summary, expenses, isLoading } = useExpenses();

  // Get top 3 spending categories for current month
  const topCategories = useMemo(() => {
    const categories = Object.entries(summary.categoryBreakdown)
      .map(([category, amount]) => ({
        category: category as ExpenseCategory,
        amount,
      }))
      .filter(({ amount }) => amount > 0)
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 3);
    return categories;
  }, [summary.categoryBreakdown]);

  // Calculate budget streak (consecutive days with spending under daily average)
  const budgetStreak = useMemo(() => {
    if (expenses.length === 0) return 0;

    // Get daily spending for the past 30 days
    const today = new Date();
    const dailySpending: Record<string, number> = {};

    // Calculate average daily spending
    const totalDays = 30;
    const dailyBudget = summary.monthlySpending / 30;

    // Group expenses by date
    expenses.forEach((expense) => {
      const dateKey = expense.date.split('T')[0];
      dailySpending[dateKey] = (dailySpending[dateKey] || 0) + expense.amount;
    });

    // Count consecutive days under budget starting from today
    let streak = 0;
    for (let i = 0; i < totalDays; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateKey = date.toISOString().split('T')[0];
      const spent = dailySpending[dateKey] || 0;

      if (spent <= dailyBudget || spent === 0) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  }, [expenses, summary.monthlySpending]);

  // Calculate donut chart segments
  const donutSegments = useMemo(() => {
    const total = summary.monthlySpending;
    if (total === 0) return [];

    let currentAngle = -90; // Start from top
    const segments: { category: ExpenseCategory; startAngle: number; endAngle: number; percentage: number }[] = [];

    topCategories.forEach(({ category, amount }) => {
      const percentage = (amount / total) * 100;
      const angle = (percentage / 100) * 360;
      segments.push({
        category,
        startAngle: currentAngle,
        endAngle: currentAngle + angle,
        percentage,
      });
      currentAngle += angle;
    });

    // Add "Other" segment for remaining categories
    const topTotal = topCategories.reduce((sum, { amount }) => sum + amount, 0);
    const otherAmount = total - topTotal;
    if (otherAmount > 0) {
      const otherPercentage = (otherAmount / total) * 100;
      const otherAngle = (otherPercentage / 100) * 360;
      segments.push({
        category: 'Other' as ExpenseCategory,
        startAngle: currentAngle,
        endAngle: currentAngle + otherAngle,
        percentage: otherPercentage,
      });
    }

    return segments;
  }, [summary.monthlySpending, topCategories]);

  // Helper to create SVG arc path
  const createArcPath = (startAngle: number, endAngle: number, outerRadius: number, innerRadius: number) => {
    const startOuter = polarToCartesian(50, 50, outerRadius, startAngle);
    const endOuter = polarToCartesian(50, 50, outerRadius, endAngle);
    const startInner = polarToCartesian(50, 50, innerRadius, endAngle);
    const endInner = polarToCartesian(50, 50, innerRadius, startAngle);
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;

    return [
      `M ${startOuter.x} ${startOuter.y}`,
      `A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${endOuter.x} ${endOuter.y}`,
      `L ${startInner.x} ${startInner.y}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${endInner.x} ${endInner.y}`,
      'Z',
    ].join(' ');
  };

  const polarToCartesian = (cx: number, cy: number, radius: number, angle: number) => {
    const rad = (angle * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="h-6 bg-gray-200 rounded w-40 mb-2 animate-pulse" />
        <div className="h-1 bg-gray-200 rounded w-48 mb-6 animate-pulse" />
        <div className="flex justify-center mb-6">
          <div className="w-40 h-40 bg-gray-200 rounded-full animate-pulse" />
        </div>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center gap-3 animate-pulse">
              <div className="w-1 h-8 bg-gray-200 rounded" />
              <div className="w-6 h-6 bg-gray-200 rounded" />
              <div className="h-4 bg-gray-200 rounded w-24" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      {/* Title with wavy underline */}
      <div className="mb-6">
        <h3 className="text-xl font-bold text-gray-900 italic">Monthly Insights</h3>
        <svg className="w-48 h-3 mt-1" viewBox="0 0 200 12">
          <path
            d="M0 6 Q 10 0, 20 6 T 40 6 T 60 6 T 80 6 T 100 6 T 120 6 T 140 6 T 160 6 T 180 6 T 200 6"
            fill="none"
            stroke="#d1d5db"
            strokeWidth="2"
            strokeDasharray="4 2"
          />
        </svg>
      </div>

      {summary.monthlySpending === 0 ? (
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
          <p className="text-gray-500">No insights available yet</p>
          <p className="text-sm text-gray-400 mt-1">Add some expenses to see your insights</p>
        </div>
      ) : (
        <>
          {/* Donut Chart */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <svg width="160" height="160" viewBox="0 0 100 100">
                {donutSegments.map((segment, index) => (
                  <path
                    key={index}
                    d={createArcPath(segment.startAngle, segment.endAngle - 0.5, 45, 28)}
                    fill={CATEGORY_COLORS[segment.category]}
                    className="transition-all duration-300 hover:opacity-80"
                  />
                ))}
                {/* Center circle */}
                <circle cx="50" cy="50" r="26" fill="white" />
              </svg>
              {/* Center label */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="bg-white px-2 py-1 rounded text-xs font-medium text-gray-600 shadow-sm border border-gray-200">
                  Spending
                </span>
              </div>
            </div>
          </div>

          {/* Top 3 Categories */}
          <div className="space-y-3 mb-6">
            <p className="text-xs text-gray-400 text-right italic">Top 3!</p>
            {topCategories.map(({ category, amount }) => (
              <div key={category} className="flex items-center gap-3">
                <div
                  className="w-1.5 h-10 rounded-full"
                  style={{ backgroundColor: CATEGORY_COLORS[category] }}
                />
                <span className="text-xl">{CATEGORY_ICONS[category]}</span>
                <span className="text-gray-700 font-medium">
                  {category}: <span className="text-gray-900">{formatCurrency(amount)}</span>
                </span>
              </div>
            ))}
          </div>

          {/* Budget Streak Card */}
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-4">
            <h4 className="text-center text-gray-700 font-semibold mb-2">Budget Streak</h4>
            <div className="flex items-center justify-center gap-4">
              <div className="text-center">
                <span className="text-3xl font-bold text-green-500">{budgetStreak}</span>
                <p className="text-gray-600 text-sm">days!</p>
              </div>
              {/* Progress bar visualization */}
              <div className="w-20 h-6 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-green-400 to-green-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((budgetStreak / 30) * 100, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
