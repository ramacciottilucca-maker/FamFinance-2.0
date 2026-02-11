
import { User, Transaction, TransactionType, Account } from './types';

// Inizializziamo a vuoto per il "primo accesso" richiesto
export const USERS: User[] = [];

export const RELATIONS = [
  'Babbo', 'Mamma', 'Figlio 1', 'Figlio 2', 'Figlia', 'Nonno', 'Nonna', 'Zio', 'Zia', 'Altro'
];

export const INITIAL_CATEGORIES = [
  'Spesa', 'Casa', 'Svago', 'Istruzione', 'Salute', 'Bollette', 'Stipendio', 'Trasporti', 'Altro'
];

export const INITIAL_ACCOUNTS: Account[] = [];

export const INITIAL_TRANSACTIONS: Transaction[] = [];
