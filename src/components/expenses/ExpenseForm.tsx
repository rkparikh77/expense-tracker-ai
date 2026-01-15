'use client';

import React, { useState, useEffect } from 'react';
import { ExpenseFormData, ExpenseCategory, EXPENSE_CATEGORIES, CATEGORY_ICONS, Expense } from '@/types/expense';
import { getToday, cn } from '@/lib/utils';
import { useExpenses } from '@/context/ExpenseContext';

interface ExpenseFormProps {
  expense?: Expense;
  onClose?: () => void;
  onSuccess?: () => void;
}

interface FormErrors {
  amount?: string;
  description?: string;
  date?: string;
  category?: string;
}

export default function ExpenseForm({ expense, onClose, onSuccess }: ExpenseFormProps) {
  const { addExpense, updateExpense } = useExpenses();
  const isEditing = !!expense;

  const [formData, setFormData] = useState<ExpenseFormData>({
    amount: expense?.amount.toString() || '',
    category: expense?.category || 'Food',
    description: expense?.description || '',
    date: expense?.date.split('T')[0] || getToday(),
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Amount validation
    const amount = parseFloat(formData.amount);
    if (!formData.amount || isNaN(amount)) {
      newErrors.amount = 'Please enter a valid amount';
    } else if (amount <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    } else if (amount > 1000000) {
      newErrors.amount = 'Amount cannot exceed $1,000,000';
    }

    // Description validation
    if (!formData.description.trim()) {
      newErrors.description = 'Please enter a description';
    } else if (formData.description.length > 200) {
      newErrors.description = 'Description cannot exceed 200 characters';
    }

    // Date validation
    if (!formData.date) {
      newErrors.date = 'Please select a date';
    } else {
      const selectedDate = new Date(formData.date);
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      if (selectedDate > today) {
        newErrors.date = 'Date cannot be in the future';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      if (isEditing && expense) {
        updateExpense(expense.id, formData);
      } else {
        addExpense(formData);
      }

      setShowSuccess(true);

      if (!isEditing) {
        // Reset form for new expense
        setFormData({
          amount: '',
          category: 'Food',
          description: '',
          date: getToday(),
        });
      }

      setTimeout(() => {
        setShowSuccess(false);
        onSuccess?.();
        if (isEditing) {
          onClose?.();
        }
      }, 1500);
    } catch (error) {
      console.error('Error saving expense:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {showSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          <span>{isEditing ? 'Expense updated successfully!' : 'Expense added successfully!'}</span>
        </div>
      )}

      {/* Amount Field */}
      <div>
        <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
          Amount
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
          <input
            type="number"
            id="amount"
            name="amount"
            value={formData.amount}
            onChange={handleInputChange}
            placeholder="0.00"
            step="0.01"
            min="0"
            className={cn(
              'w-full pl-8 pr-4 py-3 border rounded-lg text-gray-900 placeholder-gray-400',
              'focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors',
              errors.amount ? 'border-red-300 bg-red-50' : 'border-gray-300'
            )}
          />
        </div>
        {errors.amount && <p className="mt-1 text-sm text-red-600">{errors.amount}</p>}
      </div>

      {/* Category Field */}
      <div>
        <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
          Category
        </label>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {EXPENSE_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => {
                setFormData((prev) => ({ ...prev, category }));
                if (errors.category) {
                  setErrors((prev) => ({ ...prev, category: undefined }));
                }
              }}
              className={cn(
                'flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all',
                formData.category === category
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                  : 'border-gray-200 hover:border-gray-300 text-gray-600'
              )}
            >
              <span className="text-xl mb-1">{CATEGORY_ICONS[category]}</span>
              <span className="text-xs font-medium">{category}</span>
            </button>
          ))}
        </div>
        {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
      </div>

      {/* Description Field */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <input
          type="text"
          id="description"
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          placeholder="What was this expense for?"
          className={cn(
            'w-full px-4 py-3 border rounded-lg text-gray-900 placeholder-gray-400',
            'focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors',
            errors.description ? 'border-red-300 bg-red-50' : 'border-gray-300'
          )}
        />
        <div className="flex justify-between mt-1">
          {errors.description ? (
            <p className="text-sm text-red-600">{errors.description}</p>
          ) : (
            <span />
          )}
          <span className="text-xs text-gray-400">{formData.description.length}/200</span>
        </div>
      </div>

      {/* Date Field */}
      <div>
        <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
          Date
        </label>
        <input
          type="date"
          id="date"
          name="date"
          value={formData.date}
          onChange={handleInputChange}
          max={getToday()}
          className={cn(
            'w-full px-4 py-3 border rounded-lg text-gray-900',
            'focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors',
            errors.date ? 'border-red-300 bg-red-50' : 'border-gray-300'
          )}
        />
        {errors.date && <p className="mt-1 text-sm text-red-600">{errors.date}</p>}
      </div>

      {/* Submit Button */}
      <div className="flex gap-3">
        {isEditing && onClose && (
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className={cn(
            'flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium',
            'hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2',
            'transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
            'flex items-center justify-center gap-2'
          )}
        >
          {isSubmitting ? (
            <>
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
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
              <span>Saving...</span>
            </>
          ) : (
            <span>{isEditing ? 'Update Expense' : 'Add Expense'}</span>
          )}
        </button>
      </div>
    </form>
  );
}
