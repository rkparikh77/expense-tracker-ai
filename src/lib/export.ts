import { Expense, ExpenseCategory, CATEGORY_ICONS } from '@/types/expense';
import { formatDate, formatCurrency } from './utils';

export type ExportFormat = 'csv' | 'json' | 'pdf';

export interface ExportOptions {
  format: ExportFormat;
  filename: string;
  startDate: string;
  endDate: string;
  categories: ExpenseCategory[];
}

// Filter expenses based on export options
export function filterExpensesForExport(
  expenses: Expense[],
  options: ExportOptions
): Expense[] {
  return expenses.filter((expense) => {
    // Date range filter
    if (options.startDate) {
      const expenseDate = new Date(expense.date);
      const startDate = new Date(options.startDate);
      if (expenseDate < startDate) return false;
    }
    if (options.endDate) {
      const expenseDate = new Date(expense.date);
      const endDate = new Date(options.endDate);
      endDate.setHours(23, 59, 59, 999);
      if (expenseDate > endDate) return false;
    }
    // Category filter
    if (options.categories.length > 0 && !options.categories.includes(expense.category)) {
      return false;
    }
    return true;
  });
}

// CSV Export
export function generateCSV(expenses: Expense[]): string {
  const headers = ['Date', 'Category', 'Description', 'Amount'];
  const rows = expenses.map((expense) => [
    formatDate(expense.date),
    expense.category,
    `"${expense.description.replace(/"/g, '""')}"`,
    expense.amount.toFixed(2),
  ]);
  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
}

// JSON Export
export function generateJSON(expenses: Expense[]): string {
  const exportData = {
    exportDate: new Date().toISOString(),
    totalRecords: expenses.length,
    totalAmount: expenses.reduce((sum, e) => sum + e.amount, 0),
    expenses: expenses.map((expense) => ({
      date: expense.date,
      category: expense.category,
      description: expense.description,
      amount: expense.amount,
    })),
  };
  return JSON.stringify(exportData, null, 2);
}

// PDF Export (generates HTML that can be printed/saved as PDF)
export function generatePDFContent(expenses: Expense[]): string {
  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
  const categoryTotals = expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {} as Record<string, number>);

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Expense Report</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 40px; color: #1f2937; }
        .header { text-align: center; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 2px solid #e5e7eb; }
        .header h1 { font-size: 28px; color: #4f46e5; margin-bottom: 8px; }
        .header p { color: #6b7280; font-size: 14px; }
        .summary { display: flex; justify-content: space-around; margin-bottom: 40px; padding: 20px; background: #f9fafb; border-radius: 8px; }
        .summary-item { text-align: center; }
        .summary-item .value { font-size: 24px; font-weight: 700; color: #4f46e5; }
        .summary-item .label { font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; }
        .category-breakdown { margin-bottom: 40px; }
        .category-breakdown h2 { font-size: 18px; margin-bottom: 16px; color: #374151; }
        .category-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
        .category-item { padding: 12px; background: #f3f4f6; border-radius: 6px; display: flex; justify-content: space-between; }
        .category-name { font-weight: 500; }
        .category-amount { color: #4f46e5; font-weight: 600; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th { background: #4f46e5; color: white; padding: 12px; text-align: left; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
        td { padding: 12px; border-bottom: 1px solid #e5e7eb; font-size: 14px; }
        tr:nth-child(even) { background: #f9fafb; }
        .amount { text-align: right; font-weight: 500; }
        .footer { margin-top: 40px; text-align: center; color: #9ca3af; font-size: 12px; }
        @media print { body { padding: 20px; } }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Expense Report</h1>
        <p>Generated on ${formatDate(new Date().toISOString())}</p>
      </div>

      <div class="summary">
        <div class="summary-item">
          <div class="value">${expenses.length}</div>
          <div class="label">Total Expenses</div>
        </div>
        <div class="summary-item">
          <div class="value">${formatCurrency(totalAmount)}</div>
          <div class="label">Total Amount</div>
        </div>
        <div class="summary-item">
          <div class="value">${formatCurrency(expenses.length > 0 ? totalAmount / expenses.length : 0)}</div>
          <div class="label">Average Expense</div>
        </div>
      </div>

      <div class="category-breakdown">
        <h2>Category Breakdown</h2>
        <div class="category-grid">
          ${Object.entries(categoryTotals)
            .sort((a, b) => b[1] - a[1])
            .map(
              ([category, amount]) => `
            <div class="category-item">
              <span class="category-name">${CATEGORY_ICONS[category as ExpenseCategory] || ''} ${category}</span>
              <span class="category-amount">${formatCurrency(amount)}</span>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <h2 style="font-size: 18px; margin-bottom: 16px; color: #374151;">Expense Details</h2>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Category</th>
            <th>Description</th>
            <th style="text-align: right;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${expenses
            .map(
              (expense) => `
            <tr>
              <td>${formatDate(expense.date)}</td>
              <td>${CATEGORY_ICONS[expense.category]} ${expense.category}</td>
              <td>${expense.description}</td>
              <td class="amount">${formatCurrency(expense.amount)}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>

      <div class="footer">
        <p>Expense Tracker - Export Report</p>
      </div>
    </body>
    </html>
  `;
}

// Download file utility
export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Open PDF in new window for printing/saving
export function openPDFPreview(content: string): void {
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(content);
    printWindow.document.close();
    // Trigger print dialog after content loads
    printWindow.onload = () => {
      printWindow.print();
    };
  }
}

// Main export function
export async function exportExpenses(
  expenses: Expense[],
  options: ExportOptions
): Promise<void> {
  const filteredExpenses = filterExpensesForExport(expenses, options);

  if (filteredExpenses.length === 0) {
    throw new Error('No expenses match the selected filters');
  }

  const filename = options.filename || `expenses-${new Date().toISOString().split('T')[0]}`;

  switch (options.format) {
    case 'csv': {
      const csv = generateCSV(filteredExpenses);
      downloadFile(csv, `${filename}.csv`, 'text/csv;charset=utf-8;');
      break;
    }
    case 'json': {
      const json = generateJSON(filteredExpenses);
      downloadFile(json, `${filename}.json`, 'application/json');
      break;
    }
    case 'pdf': {
      const pdfContent = generatePDFContent(filteredExpenses);
      openPDFPreview(pdfContent);
      break;
    }
  }
}
