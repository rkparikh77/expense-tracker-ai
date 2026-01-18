'use client';

import React, { useState } from 'react';
import { useExpenses } from '@/context/ExpenseContext';
import { useCloudExport } from '@/context/CloudExportContext';
import { formatCurrency } from '@/lib/utils';
import ShareModal from './ShareModal';

type ExportDestination = 'download' | 'email' | 'cloud';

export default function QuickExportPanel() {
  const { expenses } = useExpenses();
  const { integrations, addExportToHistory } = useCloudExport();
  const [destination, setDestination] = useState<ExportDestination>('download');
  const [email, setEmail] = useState('');
  const [selectedCloud, setSelectedCloud] = useState<string | null>(null);
  const [format, setFormat] = useState<'csv' | 'json' | 'pdf'>('csv');
  const [exporting, setExporting] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [lastExportId, setLastExportId] = useState<string | null>(null);

  const connectedIntegrations = integrations.filter((i) => i.connected);
  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);

  const handleExport = async () => {
    setExporting(true);
    // Simulate export
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const exportId = Date.now().toString();
    setLastExportId(exportId);

    addExportToHistory({
      templateName: 'Quick Export',
      format,
      recordCount: expenses.length,
      totalAmount,
      destination: destination === 'email' ? `Email (${email})` : destination === 'cloud' ? selectedCloud || 'Cloud' : 'Download',
      status: 'completed',
      fileSize: `${Math.round(expenses.length * 0.5)} KB`,
    });

    setExporting(false);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Quick Stats */}
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5">
        <h3 className="text-sm font-medium text-gray-500 mb-3">Export Preview</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <div className="text-2xl font-bold text-gray-900">{expenses.length}</div>
            <div className="text-sm text-gray-500">Records</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">{formatCurrency(totalAmount)}</div>
            <div className="text-sm text-gray-500">Total Value</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">~{Math.round(expenses.length * 0.5)} KB</div>
            <div className="text-sm text-gray-500">Est. Size</div>
          </div>
        </div>
      </div>

      {/* Format Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">Export Format</label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'csv', label: 'CSV', desc: 'Spreadsheet', icon: '📊' },
            { id: 'json', label: 'JSON', desc: 'Data format', icon: '📋' },
            { id: 'pdf', label: 'PDF', desc: 'Report', icon: '📄' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFormat(f.id as typeof format)}
              className={`p-4 rounded-xl border-2 text-left transition-all ${
                format === f.id
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <span className="text-2xl">{f.icon}</span>
              <div className="mt-2 font-medium text-gray-900">{f.label}</div>
              <div className="text-xs text-gray-500">{f.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Destination */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">Send To</label>
        <div className="space-y-3">
          {/* Download Option */}
          <button
            onClick={() => setDestination('download')}
            className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
              destination === 'download'
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100">
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </div>
            <div className="flex-1 text-left">
              <div className="font-medium text-gray-900">Download to Device</div>
              <div className="text-sm text-gray-500">Save file directly to your computer</div>
            </div>
            {destination === 'download' && (
              <svg className="w-6 h-6 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            )}
          </button>

          {/* Email Option */}
          <button
            onClick={() => setDestination('email')}
            className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
              destination === 'email'
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="flex-1 text-left">
              <div className="font-medium text-gray-900">Send via Email</div>
              <div className="text-sm text-gray-500">Receive export in your inbox</div>
            </div>
            {destination === 'email' && (
              <svg className="w-6 h-6 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            )}
          </button>

          {destination === 'email' && (
            <div className="pl-16">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email address"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          )}

          {/* Cloud Option */}
          <button
            onClick={() => setDestination('cloud')}
            className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
              destination === 'cloud'
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <div className="flex-1 text-left">
              <div className="font-medium text-gray-900">Save to Cloud</div>
              <div className="text-sm text-gray-500">
                {connectedIntegrations.length > 0
                  ? `${connectedIntegrations.length} service${connectedIntegrations.length > 1 ? 's' : ''} connected`
                  : 'Connect a cloud service first'}
              </div>
            </div>
            {destination === 'cloud' && (
              <svg className="w-6 h-6 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            )}
          </button>

          {destination === 'cloud' && connectedIntegrations.length > 0 && (
            <div className="pl-16 flex flex-wrap gap-2">
              {connectedIntegrations.map((integration) => (
                <button
                  key={integration.id}
                  onClick={() => setSelectedCloud(integration.name)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    selectedCloud === integration.name
                      ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-500'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {integration.name}
                </button>
              ))}
            </div>
          )}

          {destination === 'cloud' && connectedIntegrations.length === 0 && (
            <div className="pl-16">
              <p className="text-sm text-amber-600 bg-amber-50 px-4 py-2 rounded-lg">
                No cloud services connected. Go to Integrations tab to connect.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Export Button */}
      <div className="flex gap-3">
        <button
          onClick={handleExport}
          disabled={exporting || expenses.length === 0 || (destination === 'email' && !email) || (destination === 'cloud' && !selectedCloud)}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {exporting ? (
            <>
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Exporting...</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span>Export Now</span>
            </>
          )}
        </button>
        <button
          onClick={() => setShowShare(true)}
          disabled={!lastExportId}
          className="px-4 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
        </button>
      </div>

      {showShare && lastExportId && (
        <ShareModal exportId={lastExportId} onClose={() => setShowShare(false)} />
      )}
    </div>
  );
}
