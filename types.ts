
export type UserRole = 'Dad' | 'Mom' | 'Son' | 'Daughter' | 'Other';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  relation: string;
  avatar: string;
  color: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  birthDate?: string;
  email?: string;
  phone?: string;
}

export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
  TRANSFER = 'TRANSFER'
}

export type AccountType = 'BANK' | 'CASH';

export interface Account {
  id: string;
  userId: string;
  name: string;
  type: AccountType;
  color?: string;
  initialBalance: number;
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: TransactionType;
  category: string;
  accountId: string;
  targetAccountId?: string;
  date: string;
  description: string;
  merchant?: string;
}

export interface CategoryBudget {
  category: string;
  amount: number;
}

export interface SavingGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  icon?: string;
}

export interface BugReport {
  id: string;
  userId: string;
  userName: string;
  view: string;
  timestamp: string;
  description: string;
  type: 'AI_ERROR' | 'VISUAL' | 'CALCULATION' | 'OTHER';
  status: 'OPEN' | 'RESOLVED';
}

export interface MonthlyStats {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  byCategory: { name: string; value: number }[];
  byUser: Record<string, number>;
}
