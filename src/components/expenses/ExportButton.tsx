'use client';

import React, { useState } from 'react';
import { useExpenses } from '@/context/ExpenseContext';
import { useCloudExport } from '@/context/CloudExportContext';
import ExportHub from '@/components/export/ExportHub';

export default function ExportButton() {
  const { expenses } = useExpenses();
  const { integrations, scheduledExports } = useCloudExport();
  const [isHubOpen, setIsHubOpen] = useState(false);

  const connectedCount = integrations.filter((i) => i.connected).length;
  const scheduledCount = scheduledExports.filter((s) => s.enabled).length;

  if (expenses.length === 0) {
    return null;
  }

  return (
    <>
      <button
        onClick={() => setIsHubOpen(true)}
        className="group relative inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
        </svg>
        <span>Export Hub</span>

        {/* Status indicators */}
        <div className="flex items-center gap-1 ml-1">
          {connectedCount > 0 && (
            <span className="flex h-2 w-2 rounded-full bg-green-400 animate-pulse" title={`${connectedCount} connected`} />
          )}
          {scheduledCount > 0 && (
            <span className="flex h-2 w-2 rounded-full bg-yellow-400" title={`${scheduledCount} scheduled`} />
          )}
        </div>

        {/* Hover tooltip */}
        <span className="absolute -bottom-12 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          Export, share & sync your data
        </span>
      </button>

      <ExportHub isOpen={isHubOpen} onClose={() => setIsHubOpen(false)} />
    </>
  );
}
