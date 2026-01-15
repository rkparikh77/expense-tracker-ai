import { Expense } from '@/types/expense';

const STORAGE_KEY = 'expense-tracker-data';

export function getExpenses(): Expense[] {
  if (typeof window === 'undefined') return [];

  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading expenses from localStorage:', error);
    return [];
  }
}

export function saveExpenses(expenses: Expense[]): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch (error) {
    console.error('Error saving expenses to localStorage:', error);
  }
}

export function addExpense(expense: Expense): Expense[] {
  const expenses = getExpenses();
  const newExpenses = [expense, ...expenses];
  saveExpenses(newExpenses);
  return newExpenses;
}

export function updateExpense(id: string, updates: Partial<Expense>): Expense[] {
  const expenses = getExpenses();
  const updatedExpenses = expenses.map((expense) =>
    expense.id === id
      ? { ...expense, ...updates, updatedAt: new Date().toISOString() }
      : expense
  );
  saveExpenses(updatedExpenses);
  return updatedExpenses;
}

export function deleteExpense(id: string): Expense[] {
  const expenses = getExpenses();
  const filteredExpenses = expenses.filter((expense) => expense.id !== id);
  saveExpenses(filteredExpenses);
  return filteredExpenses;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
