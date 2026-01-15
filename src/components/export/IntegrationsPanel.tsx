'use client';

import React, { useState } from 'react';
import { useCloudExport } from '@/context/CloudExportContext';
import { CloudProvider } from '@/types/cloudExport';
import { formatDate } from '@/lib/utils';

const PROVIDER_ICONS: Record<string, React.ReactNode> = {
  'google-drive': (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
      <path d="M4.433 22l4.5-7.794H22l-4.5 7.794H4.433z" fill="#4285F4" />
      <path d="M15.5 6.206L11 14.206H22l-4.5-8H15.5z" fill="#FBBC05" />
      <path d="M2 14.206l4.5 7.794 4.5-7.794L6.5 6.206 2 14.206z" fill="#34A853" />
      <path d="M6.5 6.206h9L11 14.206 6.5 6.206z" fill="#EA4335" />
    </svg>
  ),
  dropbox: (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="#0061FF">
      <path d="M6 2l6 3.75L6 9.5 0 5.75 6 2zm12 0l6 3.75-6 3.75-6-3.75L18 2zM0 13.25L6 9.5l6 3.75-6 3.75-6-3.75zm18-3.75l6 3.75-6 3.75-6-3.75 6-3.75zM6 17.75l6-3.75 6 3.75-6 3.75-6-3.75z" />
    </svg>
  ),
  onedrive: (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
      <path d="M14.5 18H5.8c-2.1 0-3.8-1.7-3.8-3.8 0-1.8 1.3-3.4 3-3.7.2-2.8 2.5-5 5.3-5 1.9 0 3.6 1 4.5 2.6.5-.2 1-.3 1.6-.3 2.1 0 3.8 1.7 3.8 3.8v.3c1.4.4 2.5 1.7 2.5 3.2 0 1.9-1.5 3.4-3.4 3.4h-4.8v-.5z" fill="#0078D4" />
    </svg>
  ),
  notion: (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
      <path fillRule="evenodd" clipRule="evenodd" d="M4.5 3.5h15a1 1 0 011 1v15a1 1 0 01-1 1h-15a1 1 0 01-1-1v-15a1 1 0 011-1zm2.5 3v11h3V9.5h2.5v8h3v-11H7z" fill="#000" />
    </svg>
  ),
  airtable: (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
      <path d="M11.5 3L3 6.5v11L11.5 21l8.5-3.5v-11L11.5 3z" fill="#FCB400" />
      <path d="M11.5 3L3 6.5l8.5 3.5 8.5-3.5L11.5 3z" fill="#18BFFF" />
      <path d="M11.5 10v11l8.5-3.5v-11L11.5 10z" fill="#F82B60" />
      <path d="M11.5 10L3 6.5v11l8.5 3.5V10z" fill="#18BFFF" />
    </svg>
  ),
};

const PROVIDER_COLORS: Record<string, string> = {
  'google-drive': 'from-blue-50 to-green-50',
  dropbox: 'from-blue-50 to-blue-100',
  onedrive: 'from-sky-50 to-sky-100',
  notion: 'from-gray-50 to-gray-100',
  airtable: 'from-yellow-50 to-pink-50',
};

export default function IntegrationsPanel() {
  const { integrations, connectIntegration, disconnectIntegration } = useCloudExport();
  const [connecting, setConnecting] = useState<string | null>(null);

  const handleConnect = async (id: CloudProvider) => {
    setConnecting(id);
    await connectIntegration(id);
    setConnecting(null);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900">Cloud Integrations</h3>
        <p className="text-sm text-gray-500 mt-1">
          Connect your favorite cloud services for seamless export and backup
        </p>
      </div>

      {/* Connected Services */}
      {integrations.some((i) => i.connected) && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">Connected</h4>
          <div className="space-y-3">
            {integrations
              .filter((i) => i.connected)
              .map((integration) => (
                <div
                  key={integration.id}
                  className={`flex items-center justify-between p-4 rounded-xl bg-gradient-to-r ${
                    PROVIDER_COLORS[integration.id] || 'from-gray-50 to-gray-100'
                  } border border-green-200`}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0">{PROVIDER_ICONS[integration.id]}</div>
                    <div>
                      <div className="font-medium text-gray-900">{integration.name}</div>
                      <div className="text-sm text-gray-500">
                        {integration.email && <span>{integration.email} • </span>}
                        Last synced {integration.lastSync ? formatDate(integration.lastSync) : 'never'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                      Connected
                    </span>
                    <button
                      onClick={() => disconnectIntegration(integration.id)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Disconnect"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Available Services */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">Available Integrations</h4>
        <div className="grid gap-3">
          {integrations
            .filter((i) => !i.connected)
            .map((integration) => (
              <div
                key={integration.id}
                className={`flex items-center justify-between p-4 rounded-xl bg-gradient-to-r ${
                  PROVIDER_COLORS[integration.id] || 'from-gray-50 to-gray-100'
                } border border-gray-200 hover:border-gray-300 transition-colors`}
              >
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 opacity-60">{PROVIDER_ICONS[integration.id]}</div>
                  <div>
                    <div className="font-medium text-gray-900">{integration.name}</div>
                    <div className="text-sm text-gray-500">
                      {integration.id === 'google-drive' && 'Sync exports to your Google Drive'}
                      {integration.id === 'dropbox' && 'Auto-backup to Dropbox'}
                      {integration.id === 'onedrive' && 'Save to Microsoft OneDrive'}
                      {integration.id === 'notion' && 'Create expense databases in Notion'}
                      {integration.id === 'airtable' && 'Sync with Airtable bases'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleConnect(integration.id)}
                  disabled={connecting === integration.id}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-colors disabled:opacity-50"
                >
                  {connecting === integration.id ? (
                    <>
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Connecting...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                      </svg>
                      Connect
                    </>
                  )}
                </button>
              </div>
            ))}
        </div>
      </div>

      {/* Sync Settings */}
      <div className="bg-gray-50 rounded-xl p-4">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Sync Settings</h4>
        <div className="space-y-3">
          <label className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Auto-sync on export</span>
            <input type="checkbox" defaultChecked className="rounded text-indigo-600 focus:ring-indigo-500" />
          </label>
          <label className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Sync deletion to cloud</span>
            <input type="checkbox" className="rounded text-indigo-600 focus:ring-indigo-500" />
          </label>
          <label className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Compress before upload</span>
            <input type="checkbox" defaultChecked className="rounded text-indigo-600 focus:ring-indigo-500" />
          </label>
        </div>
      </div>
    </div>
  );
}
