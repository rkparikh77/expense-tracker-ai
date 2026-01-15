'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Expense, ExpenseFormData, ExpenseFilters, ExpenseSummary, ExpenseCategory } from '@/types/expense';
import { getExpenses, saveExpenses, generateId } from '@/lib/storage';
import { calculateSummary, isWithinDateRange } from '@/lib/utils';

interface ExpenseContextType {
  expenses: Expense[];
  filteredExpenses: Expense[];
  filters: ExpenseFilters;
  summary: ExpenseSummary;
  isLoading: boolean;
  addExpense: (data: ExpenseFormData) => void;
  updateExpense: (id: string, data: ExpenseFormData) => void;
  deleteExpense: (id: string) => void;
  setFilters: (filters: Partial<ExpenseFilters>) => void;
  resetFilters: () => void;
}

const defaultFilters: ExpenseFilters = {
  category: 'All',
  startDate: '',
  endDate: '',
  searchQuery: '',
};

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filters, setFiltersState] = useState<ExpenseFilters>(defaultFilters);
  const [isLoading, setIsLoading] = useState(true);

  // Load expenses from localStorage on mount
  useEffect(() => {
    const loadedExpenses = getExpenses();
    setExpenses(loadedExpenses);
    setIsLoading(false);
  }, []);

  // Filter expenses based on current filters
  const filteredExpenses = expenses.filter((expense) => {
    // Category filter
    if (filters.category !== 'All' && expense.category !== filters.category) {
      return false;
    }

    // Date range filter
    if (filters.startDate || filters.endDate) {
      if (!isWithinDateRange(expense.date, filters.startDate, filters.endDate)) {
        return false;
      }
    }

    // Search query filter
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      const matchesDescription = expense.description.toLowerCase().includes(query);
      const matchesCategory = expense.category.toLowerCase().includes(query);
      if (!matchesDescription && !matchesCategory) {
        return false;
      }
    }

    return true;
  });

  // Calculate summary from all expenses
  const summary = calculateSummary(expenses);

  const addExpense = useCallback((data: ExpenseFormData) => {
    const newExpense: Expense = {
      id: generateId(),
      amount: parseFloat(data.amount),
      category: data.category,
      description: data.description,
      date: data.date,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setExpenses((prev) => {
      const newExpenses = [newExpense, ...prev];
      saveExpenses(newExpenses);
      return newExpenses;
    });
  }, []);

  const updateExpense = useCallback((id: string, data: ExpenseFormData) => {
    setExpenses((prev) => {
      const updatedExpenses = prev.map((expense) =>
        expense.id === id
          ? {
              ...expense,
              amount: parseFloat(data.amount),
              category: data.category,
              description: data.description,
              date: data.date,
              updatedAt: new Date().toISOString(),
            }
          : expense
      );
      saveExpenses(updatedExpenses);
      return updatedExpenses;
    });
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => {
      const filteredExpenses = prev.filter((expense) => expense.id !== id);
      saveExpenses(filteredExpenses);
      return filteredExpenses;
    });
  }, []);

  const setFilters = useCallback((newFilters: Partial<ExpenseFilters>) => {
    setFiltersState((prev) => ({ ...prev, ...newFilters }));
  }, []);

  const resetFilters = useCallback(() => {
    setFiltersState(defaultFilters);
  }, []);

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        filteredExpenses,
        filters,
        summary,
        isLoading,
        addExpense,
        updateExpense,
        deleteExpense,
        setFilters,
        resetFilters,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const context = useContext(ExpenseContext);
  if (context === undefined) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return context;
}
