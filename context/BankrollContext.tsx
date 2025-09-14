
import React, { createContext, useState, useContext, ReactNode, useCallback } from 'react';
// FIX: Corrected import path for types.
import { Transaction, TransactionType } from '../types.ts';

// Define the shape of the context's value
interface BankrollContextType {
  transactions: Transaction[];
  setTransactions: (transactions: Transaction[]) => void;
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  addMultipleTransactions: (transactions: Omit<Transaction, 'id'>[]) => void;
  deleteTransaction: (transactionId: string) => void;
  deleteMultipleTransactions: (transactionIds: string[]) => void;
  updateTransaction: (transactionId: string, updatedData: Partial<Omit<Transaction, 'id' | 'date'>>) => void;
  clearTransactions: () => void;
}

// Create the context with an undefined default value
const BankrollContext = createContext<BankrollContextType | undefined>(undefined);

// Helper function to sort transactions by date
const sortTransactions = (txns: Transaction[]): Transaction[] => {
    return [...txns].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
};

// Create the provider component
export const BankrollProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [transactions, setTransactionsState] = useState<Transaction[]>([]);

  const setTransactions = useCallback((newTransactions: Transaction[]) => {
    setTransactionsState(sortTransactions(newTransactions));
  }, []);

  const addTransaction = useCallback((transaction: Omit<Transaction, 'id'>) => {
    setTransactionsState(prevTransactions => {
        const newTransaction: Transaction = {
            ...transaction,
            id: `${new Date(transaction.date).toISOString()}-${Math.random()}`,
            date: new Date(transaction.date)
        };
        return sortTransactions([...prevTransactions, newTransaction]);
    });
  }, []);

  const addMultipleTransactions = useCallback((newTransactions: Omit<Transaction, 'id'>[]) => {
      setTransactionsState(prevTransactions => {
          const processedTransactions: Transaction[] = newTransactions.map(t => ({
              ...t,
              id: `${new Date(t.date).toISOString()}-${Math.random()}`,
              date: new Date(t.date)
          }));
          return sortTransactions([...prevTransactions, ...processedTransactions]);
      });
  }, []);

  const deleteTransaction = useCallback((transactionId: string) => {
    setTransactionsState(prev => prev.filter(t => t.id !== transactionId));
  }, []);

  const deleteMultipleTransactions = useCallback((transactionIds: string[]) => {
    const idSet = new Set(transactionIds);
    setTransactionsState(prev => prev.filter(t => !idSet.has(t.id)));
  }, []);

  const updateTransaction = useCallback((transactionId: string, updatedData: Partial<Omit<Transaction, 'id' | 'date'>>) => {
      setTransactionsState(prev => sortTransactions(prev.map(t => t.id === transactionId ? { ...t, ...updatedData } : t)));
  }, []);

  const clearTransactions = useCallback(() => {
    setTransactionsState([]);
  }, []);

  // The value that will be supplied to any descendants of this provider
  const value = {
    transactions,
    setTransactions,
    addTransaction,
    addMultipleTransactions,
    deleteTransaction,
    deleteMultipleTransactions,
    updateTransaction,
    clearTransactions,
  };

  return <BankrollContext.Provider value={value}>{children}</BankrollContext.Provider>;
};

// Create a custom hook for easy access to the context
export const useBankrollContext = () => {
  const context = useContext(BankrollContext);
  if (context === undefined) {
    throw new Error('useBankrollContext must be used within a BankrollProvider');
  }
  return context;
};