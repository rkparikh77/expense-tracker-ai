'use client';

import React, { useState } from 'react';
import { useExpenses } from '@/context/ExpenseContext';
import { useCloudExport } from '@/context/CloudExportContext';
import { EXPORT_TEMPLATES, ExportTemplate } from '@/types/cloudExport';
import { formatCurrency } from '@/lib/utils';

export default function TemplatesPanel() {
  const { expenses } = useExpenses();
  const { addExportToHistory, integrations } = useCloudExport();
  const [selectedTemplate, setSelectedTemplate] = useState<ExportTemplate | null>(null);
  const [exporting, setExporting] = useState(false);

  const connectedIntegrations = integrations.filter((i) => i.connected);

  const getRecordCount = (template: ExportTemplate) => {
    const now = new Date();
    let startDate = new Date(0);

    switch (template.filters.dateRange) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'quarter':
        startDate = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
    }

    return expenses.filter((e) => new Date(e.date) >= startDate).length;
  };

  const handleExport = async (template: ExportTemplate) => {
    setExporting(true);
    setSelectedTemplate(template);

    // Simulate export
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const recordCount = getRecordCount(template);
    const totalAmount = expenses
      .filter((e) => {
        const now = new Date();
        let startDate = new Date(0);
        switch (template.filters.dateRange) {
          case 'week':
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
          case 'month':
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
          case 'quarter':
            startDate = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
            break;
          case 'year':
            startDate = new Date(now.getFullYear(), 0, 1);
            break;
        }
        return new Date(e.date) >= startDate;
      })
      .reduce((sum, e) => sum + e.amount, 0);

    addExportToHistory({
      templateName: template.name,
      format: template.format,
      recordCount,
      totalAmount,
      destination: 'Download',
      status: 'completed',
      fileSize: `${Math.round(recordCount * 2)} KB`,
    });

    setExporting(false);
    setSelectedTemplate(null);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900">Export Templates</h3>
        <p className="text-sm text-gray-500 mt-1">
          Pre-configured export formats for common use cases
        </p>
      </div>

      {/* Templates Grid */}
      <div className="grid gap-4">
        {EXPORT_TEMPLATES.map((template) => {
          const recordCount = getRecordCount(template);
          const isExporting = exporting && selectedTemplate?.id === template.id;
          const needsIntegration = template.format === 'google-sheets' && connectedIntegrations.length === 0;

          return (
            <div
              key={template.id}
              className={`relative overflow-hidden rounded-xl border-2 transition-all ${
                isExporting
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              {isExporting && (
                <div className="absolute inset-0 bg-indigo-500/10 flex items-center justify-center backdrop-blur-sm z-10">
                  <div className="flex flex-col items-center gap-2">
                    <svg className="animate-spin h-8 w-8 text-indigo-600" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span className="text-sm font-medium text-indigo-600">Generating {template.name}...</span>
                  </div>
                </div>
              )}

              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="text-3xl">{template.icon}</div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{template.name}</h4>
                      <p className="text-sm text-gray-500 mt-0.5">{template.description}</p>
                      <div className="flex items-center gap-3 mt-3">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                          {template.format.toUpperCase()}
                        </span>
                        <span className="text-xs text-gray-500">
                          {template.filters.dateRange === 'all' ? 'All time' : `Last ${template.filters.dateRange}`}
                        </span>
                        <span className="text-xs text-gray-500">•</span>
                        <span className="text-xs text-gray-500">{recordCount} records</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleExport(template)}
                    disabled={isExporting || recordCount === 0 || needsIntegration}
                    className={`flex-shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      needsIntegration
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    } disabled:opacity-50`}
                  >
                    {needsIntegration ? (
                      'Connect Google'
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Export
                      </>
                    )}
                  </button>
                </div>

                {/* Sections Preview */}
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>Includes:</span>
                    {template.sections.map((section, index) => (
                      <span key={section} className="capitalize">
                        {section.replace(/([A-Z])/g, ' $1').trim()}
                        {index < template.sections.length - 1 && ' •'}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Custom Template */}
      <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-gray-400 transition-colors cursor-pointer">
        <svg className="w-10 h-10 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        <h4 className="mt-2 font-medium text-gray-700">Create Custom Template</h4>
        <p className="text-sm text-gray-500 mt-1">Design your own export format with custom fields</p>
      </div>
    </div>
  );
}
