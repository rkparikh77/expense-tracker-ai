'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useExpenses } from '@/context/ExpenseContext';
import { Expense, ExpenseCategory, EXPENSE_CATEGORIES, CATEGORY_ICONS, CATEGORY_COLORS } from '@/types/expense';
import { formatCurrency, formatDate, getToday } from '@/lib/utils';
import { ExportFormat, ExportOptions, filterExpensesForExport, exportExpenses } from '@/lib/export';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ExportStep = 'configure' | 'preview' | 'exporting' | 'success';

const FORMAT_INFO: Record<ExportFormat, { label: string; description: string; icon: React.ReactNode }> = {
  csv: {
    label: 'CSV',
    description: 'Spreadsheet compatible format',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  json: {
    label: 'JSON',
    description: 'Structured data format',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
      </svg>
    ),
  },
  pdf: {
    label: 'PDF',
    description: 'Print-ready report',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
    ),
  },
};

export default function ExportModal({ isOpen, onClose }: ExportModalProps) {
  const { expenses } = useExpenses();
  const [step, setStep] = useState<ExportStep>('configure');
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [filename, setFilename] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<ExpenseCategory[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setStep('configure');
      setFormat('csv');
      setFilename('');
      setStartDate('');
      setEndDate('');
      setSelectedCategories([]);
      setError(null);
    }
  }, [isOpen]);

  // Build export options
  const exportOptions: ExportOptions = useMemo(
    () => ({
      format,
      filename: filename || `expenses-${getToday()}`,
      startDate,
      endDate,
      categories: selectedCategories,
    }),
    [format, filename, startDate, endDate, selectedCategories]
  );

  // Get filtered expenses for preview
  const filteredExpenses = useMemo(
    () => filterExpensesForExport(expenses, exportOptions),
    [expenses, exportOptions]
  );

  // Calculate summary stats
  const summaryStats = useMemo(() => {
    const totalAmount = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
    const categoryBreakdown = filteredExpenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {} as Record<string, number>);
    return { totalAmount, categoryBreakdown, count: filteredExpenses.length };
  }, [filteredExpenses]);

  // Toggle category selection
  const toggleCategory = useCallback((category: ExpenseCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
    );
  }, []);

  // Select/deselect all categories
  const toggleAllCategories = useCallback(() => {
    setSelectedCategories((prev) =>
      prev.length === EXPENSE_CATEGORIES.length ? [] : [...EXPENSE_CATEGORIES]
    );
  }, []);

  // Handle export
  const handleExport = useCallback(async () => {
    setStep('exporting');
    setError(null);
    try {
      // Simulate processing delay for better UX
      await new Promise((resolve) => setTimeout(resolve, 800));
      await exportExpenses(expenses, exportOptions);
      setStep('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed');
      setStep('configure');
    }
  }, [expenses, exportOptions]);

  // Handle close with reset
  const handleClose = useCallback(() => {
    setStep('configure');
    onClose();
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" onClick={handleClose} />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl transform transition-all">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Export Expenses</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {step === 'configure' && 'Configure your export settings'}
                {step === 'preview' && 'Review data before exporting'}
                {step === 'exporting' && 'Processing your export...'}
                {step === 'success' && 'Export completed successfully!'}
              </p>
            </div>
            <button
              onClick={handleClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
                <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm">{error}</span>
              </div>
            )}

            {step === 'configure' && (
              <div className="space-y-6">
                {/* Format Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Export Format</label>
                  <div className="grid grid-cols-3 gap-3">
                    {(Object.keys(FORMAT_INFO) as ExportFormat[]).map((fmt) => (
                      <button
                        key={fmt}
                        onClick={() => setFormat(fmt)}
                        className={`relative flex flex-col items-center p-4 rounded-xl border-2 transition-all ${
                          format === fmt
                            ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-500/20'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <div className={format === fmt ? 'text-indigo-600' : 'text-gray-400'}>
                          {FORMAT_INFO[fmt].icon}
                        </div>
                        <span className={`mt-2 font-medium ${format === fmt ? 'text-indigo-600' : 'text-gray-700'}`}>
                          {FORMAT_INFO[fmt].label}
                        </span>
                        <span className="text-xs text-gray-500 mt-0.5">{FORMAT_INFO[fmt].description}</span>
                        {format === fmt && (
                          <div className="absolute top-2 right-2">
                            <svg className="w-5 h-5 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Date Range</label>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Start Date</label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">End Date</label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Category Filter */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-gray-700">Categories</label>
                    <button
                      onClick={toggleAllCategories}
                      className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                      {selectedCategories.length === EXPENSE_CATEGORIES.length ? 'Deselect All' : 'Select All'}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {EXPENSE_CATEGORIES.map((category) => {
                      const isSelected = selectedCategories.length === 0 || selectedCategories.includes(category);
                      return (
                        <button
                          key={category}
                          onClick={() => toggleCategory(category)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                            isSelected
                              ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-500/30'
                              : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                          }`}
                        >
                          <span>{CATEGORY_ICONS[category]}</span>
                          <span>{category}</span>
                          {selectedCategories.includes(category) && (
                            <svg className="w-3.5 h-3.5 ml-0.5" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {selectedCategories.length === 0
                      ? 'All categories will be exported'
                      : `${selectedCategories.length} categor${selectedCategories.length === 1 ? 'y' : 'ies'} selected`}
                  </p>
                </div>

                {/* Filename */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Filename</label>
                  <div className="flex items-center">
                    <input
                      type="text"
                      value={filename}
                      onChange={(e) => setFilename(e.target.value.replace(/[^a-zA-Z0-9-_]/g, ''))}
                      placeholder={`expenses-${getToday()}`}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                    />
                    <span className="px-3 py-2 bg-gray-100 border border-l-0 border-gray-300 rounded-r-lg text-gray-500 text-sm">
                      .{format}
                    </span>
                  </div>
                </div>

                {/* Export Summary */}
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Export Summary</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-indigo-600">{summaryStats.count}</div>
                      <div className="text-xs text-gray-500">Records</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-indigo-600">{formatCurrency(summaryStats.totalAmount)}</div>
                      <div className="text-xs text-gray-500">Total Amount</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-indigo-600">
                        {Object.keys(summaryStats.categoryBreakdown).length}
                      </div>
                      <div className="text-xs text-gray-500">Categories</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 'preview' && (
              <div className="space-y-4">
                {/* Preview Header */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">
                    Showing {Math.min(10, filteredExpenses.length)} of {filteredExpenses.length} records
                  </span>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-500">Format:</span>
                    <span className="font-medium text-indigo-600">{FORMAT_INFO[format].label}</span>
                  </div>
                </div>

                {/* Preview Table */}
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <div className="max-h-80 overflow-y-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 sticky top-0">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Category</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Description</th>
                          <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredExpenses.slice(0, 10).map((expense) => (
                          <tr key={expense.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-600">{formatDate(expense.date)}</td>
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center gap-1.5 text-sm">
                                <span>{CATEGORY_ICONS[expense.category]}</span>
                                <span className="text-gray-700">{expense.category}</span>
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">{expense.description}</td>
                            <td className="px-4 py-3 text-sm text-gray-900 font-medium text-right">
                              {formatCurrency(expense.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {filteredExpenses.length > 10 && (
                    <div className="px-4 py-2 bg-gray-50 text-center text-xs text-gray-500 border-t border-gray-200">
                      +{filteredExpenses.length - 10} more records will be exported
                    </div>
                  )}
                </div>

                {/* Category Breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.entries(summaryStats.categoryBreakdown)
                    .sort((a, b) => b[1] - a[1])
                    .map(([category, amount]) => (
                      <div
                        key={category}
                        className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                      >
                        <span className="text-sm text-gray-600">
                          {CATEGORY_ICONS[category as ExpenseCategory]} {category}
                        </span>
                        <span className="text-sm font-medium text-gray-900">{formatCurrency(amount)}</span>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {step === 'exporting' && (
              <div className="py-12 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                  <svg className="animate-spin h-12 w-12 text-indigo-600" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Preparing Your Export</h3>
                <p className="text-gray-500">
                  Generating {FORMAT_INFO[format].label} file with {filteredExpenses.length} records...
                </p>
              </div>
            )}

            {step === 'success' && (
              <div className="py-12 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Export Complete!</h3>
                <p className="text-gray-500 mb-4">
                  Your {FORMAT_INFO[format].label} file has been downloaded successfully.
                </p>
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg text-sm text-gray-600">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>{filename || `expenses-${getToday()}`}.{format}</span>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl">
            {step === 'configure' && (
              <>
                <button
                  onClick={handleClose}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setStep('preview')}
                    disabled={filteredExpenses.length === 0}
                    className="px-4 py-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Preview Data
                  </button>
                  <button
                    onClick={handleExport}
                    disabled={filteredExpenses.length === 0}
                    className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Export {summaryStats.count} Records
                  </button>
                </div>
              </>
            )}

            {step === 'preview' && (
              <>
                <button
                  onClick={() => setStep('configure')}
                  className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back to Settings
                </button>
                <button
                  onClick={handleExport}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Export Now
                </button>
              </>
            )}

            {step === 'success' && (
              <div className="w-full flex justify-center">
                <button
                  onClick={handleClose}
                  className="px-6 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors"
                >
                  Done
                </button>
              </div>
            )}

            {step === 'exporting' && <div className="w-full" />}
          </div>
        </div>
      </div>
    </div>
  );
}
