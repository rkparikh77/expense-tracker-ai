'use client';

import React, { useState } from 'react';
import { useExpenses } from '@/context/ExpenseContext';
import { useCloudExport } from '@/context/CloudExportContext';
import IntegrationsPanel from './IntegrationsPanel';
import TemplatesPanel from './TemplatesPanel';
import HistoryPanel from './HistoryPanel';
import SchedulePanel from './SchedulePanel';
import QuickExportPanel from './QuickExportPanel';

interface ExportHubProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabId = 'quick' | 'templates' | 'integrations' | 'schedule' | 'history';

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  {
    id: 'quick',
    label: 'Quick Export',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  {
    id: 'templates',
    label: 'Templates',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
      </svg>
    ),
  },
  {
    id: 'integrations',
    label: 'Integrations',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    id: 'schedule',
    label: 'Scheduled',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    id: 'history',
    label: 'History',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  },
];

export default function ExportHub({ isOpen, onClose }: ExportHubProps) {
  const { expenses } = useExpenses();
  const { integrations, exportHistory, scheduledExports } = useCloudExport();
  const [activeTab, setActiveTab] = useState<TabId>('quick');

  const connectedCount = integrations.filter((i) => i.connected).length;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Slide-over Panel */}
      <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-3xl">
          <div className="flex h-full flex-col bg-white shadow-2xl">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 px-6 py-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-white">Export Hub</h2>
                    <p className="text-sm text-indigo-200">Export, share, and sync your data</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="rounded-lg p-2 text-indigo-200 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Stats Bar */}
              <div className="mt-4 grid grid-cols-4 gap-3">
                <div className="rounded-lg bg-white/10 backdrop-blur px-3 py-2">
                  <div className="text-lg font-semibold text-white">{expenses.length}</div>
                  <div className="text-xs text-indigo-200">Expenses</div>
                </div>
                <div className="rounded-lg bg-white/10 backdrop-blur px-3 py-2">
                  <div className="text-lg font-semibold text-white">{connectedCount}</div>
                  <div className="text-xs text-indigo-200">Connected</div>
                </div>
                <div className="rounded-lg bg-white/10 backdrop-blur px-3 py-2">
                  <div className="text-lg font-semibold text-white">{scheduledExports.filter(s => s.enabled).length}</div>
                  <div className="text-xs text-indigo-200">Scheduled</div>
                </div>
                <div className="rounded-lg bg-white/10 backdrop-blur px-3 py-2">
                  <div className="text-lg font-semibold text-white">{exportHistory.length}</div>
                  <div className="text-xs text-indigo-200">Exports</div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200">
              <nav className="flex px-4 -mb-px overflow-x-auto" aria-label="Tabs">
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                      activeTab === tab.id
                        ? 'border-indigo-500 text-indigo-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                    {tab.id === 'integrations' && connectedCount > 0 && (
                      <span className="ml-1 px-1.5 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">
                        {connectedCount}
                      </span>
                    )}
                    {tab.id === 'schedule' && scheduledExports.filter(s => s.enabled).length > 0 && (
                      <span className="ml-1 px-1.5 py-0.5 text-xs bg-indigo-100 text-indigo-700 rounded-full">
                        {scheduledExports.filter(s => s.enabled).length}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              {activeTab === 'quick' && <QuickExportPanel />}
              {activeTab === 'templates' && <TemplatesPanel />}
              {activeTab === 'integrations' && <IntegrationsPanel />}
              {activeTab === 'schedule' && <SchedulePanel />}
              {activeTab === 'history' && <HistoryPanel />}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 bg-gray-50 px-6 py-3">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-green-400 animate-pulse"></span>
                  <span>All systems operational</span>
                </div>
                <div className="flex items-center gap-4">
                  <span>Last sync: Just now</span>
                  <button className="text-indigo-600 hover:text-indigo-700 font-medium">
                    Sync now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
