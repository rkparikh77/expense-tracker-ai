'use client';

import React, { useState } from 'react';
import { useCloudExport } from '@/context/CloudExportContext';
import { EXPORT_TEMPLATES, CloudProvider } from '@/types/cloudExport';
import { formatDate } from '@/lib/utils';

export default function SchedulePanel() {
  const { scheduledExports, addScheduledExport, removeScheduledExport, toggleScheduledExport, integrations } = useCloudExport();
  const [showCreate, setShowCreate] = useState(false);
  const [newSchedule, setNewSchedule] = useState<{
    templateId: string;
    frequency: 'daily' | 'weekly' | 'monthly';
    destination: CloudProvider | 'email';
    email: string;
  }>({
    templateId: 'monthly-summary',
    frequency: 'monthly',
    destination: 'email',
    email: '',
  });

  const connectedIntegrations = integrations.filter((i) => i.connected);

  const handleCreate = () => {
    const nextRun = new Date();
    switch (newSchedule.frequency) {
      case 'daily':
        nextRun.setDate(nextRun.getDate() + 1);
        break;
      case 'weekly':
        nextRun.setDate(nextRun.getDate() + 7);
        break;
      case 'monthly':
        nextRun.setMonth(nextRun.getMonth() + 1);
        break;
    }

    addScheduledExport({
      ...newSchedule,
      nextRun: nextRun.toISOString(),
      enabled: true,
    });
    setShowCreate(false);
    setNewSchedule({
      templateId: 'monthly-summary',
      frequency: 'monthly',
      destination: 'email',
      email: '',
    });
  };

  const getTemplateName = (id: string) => {
    return EXPORT_TEMPLATES.find((t) => t.id === id)?.name || id;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Scheduled Exports</h3>
          <p className="text-sm text-gray-500 mt-1">
            Automate your exports with recurring schedules
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Schedule
        </button>
      </div>

      {/* Create New Schedule Form */}
      {showCreate && (
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-5 border border-indigo-200">
          <h4 className="font-medium text-gray-900 mb-4">Create New Schedule</h4>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Template</label>
              <select
                value={newSchedule.templateId}
                onChange={(e) => setNewSchedule({ ...newSchedule, templateId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                {EXPORT_TEMPLATES.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.icon} {template.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Frequency</label>
              <div className="grid grid-cols-3 gap-2">
                {(['daily', 'weekly', 'monthly'] as const).map((freq) => (
                  <button
                    key={freq}
                    onClick={() => setNewSchedule({ ...newSchedule, frequency: freq })}
                    className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                      newSchedule.frequency === freq
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {freq}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Send To</label>
              <select
                value={newSchedule.destination}
                onChange={(e) => setNewSchedule({ ...newSchedule, destination: e.target.value as typeof newSchedule.destination })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="email">Email</option>
                {connectedIntegrations.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name}
                  </option>
                ))}
              </select>
            </div>

            {newSchedule.destination === 'email' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={newSchedule.email}
                  onChange={(e) => setNewSchedule({ ...newSchedule, email: e.target.value })}
                  placeholder="your@email.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleCreate}
                disabled={newSchedule.destination === 'email' && !newSchedule.email}
                className="flex-1 px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
              >
                Create Schedule
              </button>
              <button
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scheduled Exports List */}
      {scheduledExports.length > 0 ? (
        <div className="space-y-3">
          {scheduledExports.map((schedule) => (
            <div
              key={schedule.id}
              className={`flex items-center justify-between p-4 rounded-xl border ${
                schedule.enabled
                  ? 'bg-white border-gray-200'
                  : 'bg-gray-50 border-gray-200 opacity-60'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`p-2 rounded-lg ${schedule.enabled ? 'bg-indigo-100' : 'bg-gray-200'}`}>
                  <svg className={`w-5 h-5 ${schedule.enabled ? 'text-indigo-600' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <div className="font-medium text-gray-900">
                    {getTemplateName(schedule.templateId)}
                  </div>
                  <div className="text-sm text-gray-500">
                    {schedule.frequency.charAt(0).toUpperCase() + schedule.frequency.slice(1)} •{' '}
                    {schedule.destination === 'email' ? `Email to ${schedule.email}` : schedule.destination}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    Next run: {formatDate(schedule.nextRun)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleScheduledExport(schedule.id)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    schedule.enabled ? 'bg-indigo-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      schedule.enabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <button
                  onClick={() => removeScheduledExport(schedule.id)}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        !showCreate && (
          <div className="text-center py-12">
            <svg className="w-12 h-12 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h4 className="mt-4 text-lg font-medium text-gray-900">No scheduled exports</h4>
            <p className="mt-1 text-sm text-gray-500">
              Create a schedule to automatically export your data
            </p>
            <button
              onClick={() => setShowCreate(true)}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create your first schedule
            </button>
          </div>
        )
      )}
    </div>
  );
}
