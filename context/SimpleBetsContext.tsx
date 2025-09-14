
import React, { createContext, useState, useContext, ReactNode, useCallback } from 'react';
// FIX: Corrected import path for types.
import { Transaction } from '../types.ts';

interface SimpleBetsContextType {
  simpleTransactions: Transaction[];
  setSimpleTransactions: (transactions: Transaction[]) => void;
  addSimpleTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  addMultipleSimpleTransactions: (transactions: Omit<Transaction, 'id'>[]) => void;
  deleteSimpleTransaction: (transactionId: string) => void;
  deleteMultipleSimpleTransactions: (transactionIds: string[]) => void;
  updateSimpleTransaction: (transactionId: string, updatedData: Partial<Omit<Transaction, 'id' | 'date'>>) => void;
  clearSimpleTransactions: () => void;
}

const SimpleBetsContext = createContext<SimpleBetsContextType | undefined>(undefined);

const sortTransactions = (txns: Transaction[]): Transaction[] => {
    return [...txns].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
};

export const SimpleBetsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [simpleTransactions, setSimpleTransactionsState] = useState<Transaction[]>([]);

  const setSimpleTransactions = useCallback((newTransactions: Transaction[]) => {
    setSimpleTransactionsState(sortTransactions(newTransactions));
  }, []);

  const addSimpleTransaction = useCallback((transaction: Omit<Transaction, 'id'>) => {
    setSimpleTransactionsState(prev => {
        const newTransaction: Transaction = {
            ...transaction,
            id: `simple-${new Date(transaction.date).toISOString()}-${Math.random()}`,
            date: new Date(transaction.date)
        };
        return sortTransactions([...prev, newTransaction]);
    });
  }, []);
  
  const addMultipleSimpleTransactions = useCallback((newTransactions: Omit<Transaction, 'id'>[]) => {
      setSimpleTransactionsState(prev => {
          const processed: Transaction[] = newTransactions.map(t => ({
              ...t,
              id: `simple-${new Date(t.date).toISOString()}-${Math.random()}`,
              date: new Date(t.date)
          }));
          return sortTransactions([...prev, ...processed]);
      });
  }, []);

  const deleteSimpleTransaction = useCallback((transactionId: string) => {
    setSimpleTransactionsState(prev => prev.filter(t => t.id !== transactionId));
  }, []);

  const deleteMultipleSimpleTransactions = useCallback((transactionIds: string[]) => {
    const idSet = new Set(transactionIds);
    setSimpleTransactionsState(prev => prev.filter(t => !idSet.has(t.id)));
  }, []);

  const updateSimpleTransaction = useCallback((transactionId: string, updatedData: Partial<Omit<Transaction, 'id' | 'date'>>) => {
      setSimpleTransactionsState(prev => sortTransactions(prev.map(t => t.id === transactionId ? { ...t, ...updatedData } : t)));
  }, []);

  const clearSimpleTransactions = useCallback(() => {
    setSimpleTransactionsState([]);
  }, []);

  const value = {
    simpleTransactions,
    setSimpleTransactions,
    addSimpleTransaction,
    addMultipleSimpleTransactions,
    deleteSimpleTransaction,
    deleteMultipleSimpleTransactions,
    updateSimpleTransaction,
    clearSimpleTransactions,
  };

  return <SimpleBetsContext.Provider value={value}>{children}</SimpleBetsContext.Provider>;
};

export const useSimpleBetsContext = () => {
  const context = useContext(SimpleBetsContext);
  if (context === undefined) {
    throw new Error('useSimpleBetsContext must be used within a SimpleBetsProvider');
  }
  return context;
};