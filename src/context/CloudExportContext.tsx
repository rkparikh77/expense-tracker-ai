'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  CloudIntegration,
  ExportHistoryItem,
  ScheduledExport,
  ShareableExport,
  CLOUD_PROVIDERS,
} from '@/types/cloudExport';

interface CloudExportContextType {
  integrations: CloudIntegration[];
  exportHistory: ExportHistoryItem[];
  scheduledExports: ScheduledExport[];
  shareableExports: ShareableExport[];
  connectIntegration: (id: string) => Promise<void>;
  disconnectIntegration: (id: string) => void;
  addExportToHistory: (item: Omit<ExportHistoryItem, 'id' | 'createdAt'>) => void;
  addScheduledExport: (schedule: Omit<ScheduledExport, 'id' | 'createdAt'>) => void;
  removeScheduledExport: (id: string) => void;
  toggleScheduledExport: (id: string) => void;
  createShareableLink: (exportId: string) => ShareableExport;
  revokeShareableLink: (id: string) => void;
}

const CloudExportContext = createContext<CloudExportContextType | undefined>(undefined);

// Generate mock data for demo
const generateMockHistory = (): ExportHistoryItem[] => {
  const now = new Date();
  return [
    {
      id: '1',
      templateName: 'Monthly Summary',
      format: 'pdf',
      recordCount: 45,
      totalAmount: 2340.5,
      destination: 'Download',
      status: 'completed',
      createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
      fileSize: '245 KB',
    },
    {
      id: '2',
      templateName: 'Raw Data Export',
      format: 'csv',
      recordCount: 128,
      totalAmount: 8920.0,
      destination: 'Google Drive',
      status: 'completed',
      createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
      fileSize: '52 KB',
      shareLink: 'https://share.expense.app/x7k2m',
    },
    {
      id: '3',
      templateName: 'Tax Report',
      format: 'pdf',
      recordCount: 312,
      totalAmount: 24500.75,
      destination: 'Email',
      status: 'completed',
      createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      fileSize: '1.2 MB',
    },
    {
      id: '4',
      templateName: 'Category Analysis',
      format: 'xlsx',
      recordCount: 89,
      totalAmount: 4200.25,
      destination: 'Dropbox',
      status: 'failed',
      createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];
};

export function CloudExportProvider({ children }: { children: React.ReactNode }) {
  const [integrations, setIntegrations] = useState<CloudIntegration[]>(CLOUD_PROVIDERS);
  const [exportHistory, setExportHistory] = useState<ExportHistoryItem[]>(generateMockHistory());
  const [scheduledExports, setScheduledExports] = useState<ScheduledExport[]>([
    {
      id: '1',
      templateId: 'monthly-summary',
      frequency: 'monthly',
      destination: 'email',
      email: 'user@example.com',
      nextRun: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      enabled: true,
      createdAt: new Date().toISOString(),
    },
  ]);
  const [shareableExports, setShareableExports] = useState<ShareableExport[]>([]);

  const connectIntegration = useCallback(async (id: string) => {
    // Simulate OAuth flow
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIntegrations((prev) =>
      prev.map((integration) =>
        integration.id === id
          ? {
              ...integration,
              connected: true,
              lastSync: new Date().toISOString(),
              email: 'user@example.com',
            }
          : integration
      )
    );
  }, []);

  const disconnectIntegration = useCallback((id: string) => {
    setIntegrations((prev) =>
      prev.map((integration) =>
        integration.id === id
          ? { ...integration, connected: false, lastSync: undefined, email: undefined }
          : integration
      )
    );
  }, []);

  const addExportToHistory = useCallback(
    (item: Omit<ExportHistoryItem, 'id' | 'createdAt'>) => {
      const newItem: ExportHistoryItem = {
        ...item,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      };
      setExportHistory((prev) => [newItem, ...prev]);
    },
    []
  );

  const addScheduledExport = useCallback(
    (schedule: Omit<ScheduledExport, 'id' | 'createdAt'>) => {
      const newSchedule: ScheduledExport = {
        ...schedule,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      };
      setScheduledExports((prev) => [...prev, newSchedule]);
    },
    []
  );

  const removeScheduledExport = useCallback((id: string) => {
    setScheduledExports((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const toggleScheduledExport = useCallback((id: string) => {
    setScheduledExports((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
  }, []);

  const createShareableLink = useCallback((exportId: string): ShareableExport => {
    const shareId = Math.random().toString(36).substring(2, 8);
    const newShare: ShareableExport = {
      id: Date.now().toString(),
      exportId,
      link: `https://share.expense.app/${shareId}`,
      qrCode: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://share.expense.app/${shareId}`,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      accessCount: 0,
      createdAt: new Date().toISOString(),
    };
    setShareableExports((prev) => [...prev, newShare]);
    return newShare;
  }, []);

  const revokeShareableLink = useCallback((id: string) => {
    setShareableExports((prev) => prev.filter((s) => s.id !== id));
  }, []);

  return (
    <CloudExportContext.Provider
      value={{
        integrations,
        exportHistory,
        scheduledExports,
        shareableExports,
        connectIntegration,
        disconnectIntegration,
        addExportToHistory,
        addScheduledExport,
        removeScheduledExport,
        toggleScheduledExport,
        createShareableLink,
        revokeShareableLink,
      }}
    >
      {children}
    </CloudExportContext.Provider>
  );
}

export function useCloudExport() {
  const context = useContext(CloudExportContext);
  if (context === undefined) {
    throw new Error('useCloudExport must be used within a CloudExportProvider');
  }
  return context;
}
