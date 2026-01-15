import { Expense, ExpenseCategory, ExpenseSummary, EXPENSE_CATEGORIES } from '@/types/expense';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateForInput(dateString: string): string {
  const date = new Date(dateString);
  return date.toISOString().split('T')[0];
}

export function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

export function getStartOfMonth(): string {
  const date = new Date();
  return new Date(date.getFullYear(), date.getMonth(), 1).toISOString().split('T')[0];
}

export function getStartOfWeek(): string {
  const date = new Date();
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(date.setDate(diff)).toISOString().split('T')[0];
}

export function isWithinDateRange(
  dateString: string,
  startDate: string,
  endDate: string
): boolean {
  const date = new Date(dateString);
  const start = startDate ? new Date(startDate) : new Date('1970-01-01');
  const end = endDate ? new Date(endDate) : new Date('2100-01-01');
  return date >= start && date <= end;
}

export function calculateSummary(expenses: Expense[]): ExpenseSummary {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1));

  const categoryBreakdown = EXPENSE_CATEGORIES.reduce((acc, category) => {
    acc[category] = 0;
    return acc;
  }, {} as Record<ExpenseCategory, number>);

  let totalSpending = 0;
  let monthlySpending = 0;
  let weeklySpending = 0;

  expenses.forEach((expense) => {
    const expenseDate = new Date(expense.date);
    totalSpending += expense.amount;
    categoryBreakdown[expense.category] += expense.amount;

    if (expenseDate >= startOfMonth) {
      monthlySpending += expense.amount;
    }
    if (expenseDate >= startOfWeek) {
      weeklySpending += expense.amount;
    }
  });

  // Calculate monthly trend for last 6 months
  const monthlyTrend: { month: string; amount: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
    const monthName = monthDate.toLocaleDateString('en-US', { month: 'short' });

    const monthTotal = expenses
      .filter((expense) => {
        const expenseDate = new Date(expense.date);
        return expenseDate >= monthDate && expenseDate <= monthEnd;
      })
      .reduce((sum, expense) => sum + expense.amount, 0);

    monthlyTrend.push({ month: monthName, amount: monthTotal });
  }

  return {
    totalSpending,
    monthlySpending,
    weeklySpending,
    averageExpense: expenses.length > 0 ? totalSpending / expenses.length : 0,
    expenseCount: expenses.length,
    categoryBreakdown,
    monthlyTrend,
  };
}

export function exportToCSV(expenses: Expense[]): string {
  const headers = ['Date', 'Category', 'Description', 'Amount'];
  const rows = expenses.map((expense) => [
    formatDate(expense.date),
    expense.category,
    `"${expense.description.replace(/"/g, '""')}"`,
    expense.amount.toFixed(2),
  ]);

  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
}

export function downloadCSV(expenses: Expense[]): void {
  const csv = exportToCSV(expenses);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `expenses-${getToday()}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function cn(...classes: (string | boolean | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
