'use client';

import React, { useState } from 'react';
import { useExpenses } from '@/context/ExpenseContext';
import { downloadCSV, cn } from '@/lib/utils';

export default function ExportButton() {
  const { filteredExpenses, expenses } = useExpenses();
  const [showOptions, setShowOptions] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleExport = async (exportAll: boolean) => {
    setExporting(true);
    try {
      const expensesToExport = exportAll ? expenses : filteredExpenses;
      if (expensesToExport.length === 0) {
        alert('No expenses to export');
        return;
      }
      downloadCSV(expensesToExport);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export expenses');
    } finally {
      setExporting(false);
      setShowOptions(false);
    }
  };

  if (expenses.length === 0) {
    return null;
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowOptions(!showOptions)}
        disabled={exporting}
        className={cn(
          'inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg',
          'text-sm font-medium text-gray-700 bg-white hover:bg-gray-50',
          'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2',
          'transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
        )}
      >
        {exporting ? (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        ) : (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
        )}
        Export CSV
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {showOptions && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowOptions(false)}
          />
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
            <button
              onClick={() => handleExport(false)}
              className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
            >
              Export filtered ({filteredExpenses.length})
            </button>
            <button
              onClick={() => handleExport(true)}
              className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
            >
              Export all ({expenses.length})
            </button>
          </div>
        </>
      )}
    </div>
  );
}
