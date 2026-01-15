export type CloudProvider = 'google-drive' | 'dropbox' | 'onedrive' | 'notion' | 'airtable';
export type ExportFormat = 'csv' | 'json' | 'pdf' | 'xlsx' | 'google-sheets';

export interface CloudIntegration {
  id: CloudProvider;
  name: string;
  icon: string;
  connected: boolean;
  lastSync?: string;
  email?: string;
}

export interface ExportTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  format: ExportFormat;
  filters: {
    categories?: string[];
    dateRange?: 'week' | 'month' | 'quarter' | 'year' | 'all';
  };
  sections: string[];
}

export interface ScheduledExport {
  id: string;
  templateId: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  destination: CloudProvider | 'email';
  email?: string;
  nextRun: string;
  enabled: boolean;
  createdAt: string;
}

export interface ExportHistoryItem {
  id: string;
  templateName: string;
  format: ExportFormat;
  recordCount: number;
  totalAmount: number;
  destination: string;
  status: 'completed' | 'failed' | 'pending';
  createdAt: string;
  fileSize?: string;
  shareLink?: string;
}

export interface ShareableExport {
  id: string;
  exportId: string;
  link: string;
  qrCode: string;
  expiresAt: string;
  accessCount: number;
  password?: string;
  createdAt: string;
}

export const CLOUD_PROVIDERS: CloudIntegration[] = [
  { id: 'google-drive', name: 'Google Drive', icon: 'google', connected: false },
  { id: 'dropbox', name: 'Dropbox', icon: 'dropbox', connected: false },
  { id: 'onedrive', name: 'OneDrive', icon: 'microsoft', connected: false },
  { id: 'notion', name: 'Notion', icon: 'notion', connected: false },
  { id: 'airtable', name: 'Airtable', icon: 'airtable', connected: false },
];

export const EXPORT_TEMPLATES: ExportTemplate[] = [
  {
    id: 'tax-report',
    name: 'Tax Report',
    description: 'Comprehensive expense report for tax purposes with category breakdown',
    icon: '📋',
    format: 'pdf',
    filters: { dateRange: 'year' },
    sections: ['summary', 'categoryBreakdown', 'details', 'totals'],
  },
  {
    id: 'monthly-summary',
    name: 'Monthly Summary',
    description: 'Quick overview of this month\'s spending patterns',
    icon: '📊',
    format: 'pdf',
    filters: { dateRange: 'month' },
    sections: ['summary', 'topCategories', 'trends'],
  },
  {
    id: 'category-analysis',
    name: 'Category Analysis',
    description: 'Deep dive into spending by category with trends',
    icon: '🔍',
    format: 'xlsx',
    filters: { dateRange: 'quarter' },
    sections: ['categoryBreakdown', 'trends', 'comparisons'],
  },
  {
    id: 'raw-data',
    name: 'Raw Data Export',
    description: 'All expense data in spreadsheet format for custom analysis',
    icon: '📁',
    format: 'csv',
    filters: { dateRange: 'all' },
    sections: ['details'],
  },
  {
    id: 'sheets-sync',
    name: 'Google Sheets Sync',
    description: 'Live sync with Google Sheets for real-time tracking',
    icon: '📗',
    format: 'google-sheets',
    filters: { dateRange: 'all' },
    sections: ['details', 'formulas'],
  },
];
