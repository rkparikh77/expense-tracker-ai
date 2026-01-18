'use client';

import React, { useState } from 'react';
import { useCloudExport } from '@/context/CloudExportContext';
import { formatCurrency, formatDate } from '@/lib/utils';
import ShareModal from './ShareModal';

const STATUS_STYLES = {
  completed: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
  pending: 'bg-yellow-100 text-yellow-700',
};

const FORMAT_COLORS = {
  csv: 'bg-emerald-100 text-emerald-700',
  json: 'bg-blue-100 text-blue-700',
  pdf: 'bg-red-100 text-red-700',
  xlsx: 'bg-green-100 text-green-700',
  'google-sheets': 'bg-teal-100 text-teal-700',
};

export default function HistoryPanel() {
  const { exportHistory, createShareableLink } = useCloudExport();
  const [shareExportId, setShareExportId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'completed' | 'failed'>('all');

  const filteredHistory = exportHistory.filter((item) => {
    if (filter === 'all') return true;
    return item.status === filter;
  });

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Export History</h3>
          <p className="text-sm text-gray-500 mt-1">
            View and manage your previous exports
          </p>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          {(['all', 'completed', 'failed'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md capitalize transition-all ${
                filter === f
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-4 gap-3">
        <div className="bg-gray-50 rounded-xl p-4">
          <div className="text-2xl font-bold text-gray-900">{exportHistory.length}</div>
          <div className="text-sm text-gray-500">Total Exports</div>
        </div>
        <div className="bg-green-50 rounded-xl p-4">
          <div className="text-2xl font-bold text-green-600">
            {exportHistory.filter((e) => e.status === 'completed').length}
          </div>
          <div className="text-sm text-gray-500">Successful</div>
        </div>
        <div className="bg-red-50 rounded-xl p-4">
          <div className="text-2xl font-bold text-red-600">
            {exportHistory.filter((e) => e.status === 'failed').length}
          </div>
          <div className="text-sm text-gray-500">Failed</div>
        </div>
        <div className="bg-blue-50 rounded-xl p-4">
          <div className="text-2xl font-bold text-blue-600">
            {exportHistory.filter((e) => e.shareLink).length}
          </div>
          <div className="text-sm text-gray-500">Shared</div>
        </div>
      </div>

      {/* History List */}
      {filteredHistory.length > 0 ? (
        <div className="space-y-3">
          {filteredHistory.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-200 hover:border-gray-300 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className={`p-2 rounded-lg ${item.status === 'completed' ? 'bg-green-100' : item.status === 'failed' ? 'bg-red-100' : 'bg-yellow-100'}`}>
                  {item.status === 'completed' ? (
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : item.status === 'failed' ? (
                    <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5 text-yellow-600 animate-spin" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">{item.templateName}</span>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${FORMAT_COLORS[item.format] || 'bg-gray-100 text-gray-700'}`}>
                      {item.format.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                    <span>{item.recordCount} records</span>
                    <span>•</span>
                    <span>{formatCurrency(item.totalAmount)}</span>
                    <span>•</span>
                    <span>{item.destination}</span>
                    {item.fileSize && (
                      <>
                        <span>•</span>
                        <span>{item.fileSize}</span>
                      </>
                    )}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    {formatTimeAgo(item.createdAt)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {item.shareLink ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full">
                      Shared
                    </span>
                    <button
                      onClick={() => navigator.clipboard.writeText(item.shareLink!)}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Copy link"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                      </svg>
                    </button>
                  </div>
                ) : item.status === 'completed' ? (
                  <button
                    onClick={() => setShareExportId(item.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                    </svg>
                    Share
                  </button>
                ) : null}

                <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <svg className="w-12 h-12 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h4 className="mt-4 text-lg font-medium text-gray-900">No exports yet</h4>
          <p className="mt-1 text-sm text-gray-500">
            Your export history will appear here
          </p>
        </div>
      )}

      {shareExportId && (
        <ShareModal exportId={shareExportId} onClose={() => setShareExportId(null)} />
      )}
    </div>
  );
}
