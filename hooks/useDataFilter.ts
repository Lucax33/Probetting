
import { useState, useMemo, useCallback } from 'react';
// FIX: Corrected import path for types.
import { Transaction, TransactionType } from '../types';
// FIX: Corrected import path for constants.
import { PREDEFINED_BOOKMAKERS } from '../constants';

const ITEMS_PER_PAGE = 20;

export const useDataFilter = (transactions: Transaction[]) => {
    const [dateRange, setDateRange] = useState({ start: '', end: '' });
    const [types, setTypes] = useState<TransactionType[]>([]);
    const [bookmakers, setBookmakers] = useState<string[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    
    const availableBookmakers = useMemo(() => {
        const uniqueBookmakers = new Set(transactions.map(t => t.bookmaker).filter(Boolean) as string[]);
        return Array.from(uniqueBookmakers).sort();
    }, [transactions]);

    const filteredTransactions = useMemo(() => {
        let result = [...transactions].reverse(); // Most recent first

        // Date Range Filter
        if (dateRange.start) {
            const startDate = new Date(dateRange.start + 'T00:00:00');
            result = result.filter(t => new Date(t.date) >= startDate);
        }
        if (dateRange.end) {
            const endDate = new Date(dateRange.end + 'T23:59:59');
            result = result.filter(t => new Date(t.date) <= endDate);
        }

        // Transaction Type Filter
        if (types.length > 0) {
            result = result.filter(t => types.includes(t.type));
        }

        // Bookmaker Filter
        if (bookmakers.length > 0) {
            result = result.filter(t => t.bookmaker && bookmakers.includes(t.bookmaker));
        }
        
        // Search Term Filter
        if (searchTerm.trim()) {
            const lowerCaseSearch = searchTerm.toLowerCase();
            result = result.filter(t => t.description?.toLowerCase().includes(lowerCaseSearch));
        }

        return result;
    }, [transactions, dateRange, types, bookmakers, searchTerm]);

    const summary = useMemo(() => {
        return filteredTransactions.reduce((acc, t) => {
            acc.count += 1;
            switch(t.type) {
                case TransactionType.WIN:
                    acc.netProfitLoss += t.amount * ((t.odds || 1) - 1);
                    break;
                case TransactionType.LOSS:
                    acc.netProfitLoss -= t.amount;
                    break;
                case TransactionType.DEPOSIT:
                    acc.totalDeposits += t.amount;
                    break;
                case TransactionType.WITHDRAWAL:
                case TransactionType.CASHOUT:
                    acc.totalWithdrawals += t.amount;
                    break;
            }
            return acc;
        }, { count: 0, netProfitLoss: 0, totalDeposits: 0, totalWithdrawals: 0 });
    }, [filteredTransactions]);
    
    // FIX: Refactored pagination logic to be self-contained and correct.
    const pagination = useMemo(() => {
        const totalPages = Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE);
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        const paginatedData = filteredTransactions.slice(startIndex, endIndex);

        return {
            currentPage,
            totalPages: totalPages > 0 ? totalPages : 1,
            paginatedData,
            totalItems: filteredTransactions.length,
        };
    }, [filteredTransactions, currentPage]);

    // Reset page to 1 whenever filters change
    const intelligentSetTypes = (newTypes: TransactionType[]) => {
        setCurrentPage(1);
        setTypes(newTypes);
    };
    const intelligentSetBookmakers = (newBookmakers: string[]) => {
        setCurrentPage(1);
        setBookmakers(newBookmakers);
    };
     const intelligentSetDateRange = (newDateRange: { start: string, end: string }) => {
        setCurrentPage(1);
        setDateRange(newDateRange);
    };
    const intelligentSetSearchTerm = (newSearchTerm: string) => {
        setCurrentPage(1);
        setSearchTerm(newSearchTerm);
    };
    
    const resetFilters = useCallback(() => {
        setDateRange({ start: '', end: '' });
        setTypes([]);
        setBookmakers([]);
        setSearchTerm('');
        setCurrentPage(1);
    }, []);

    // FIX: The return statement now provides the complete and correct pagination object.
    return {
        filteredTransactions: pagination.paginatedData, // Expose only paginated data
        summary,
        filters: {
            dateRange,
            types,
            bookmakers,
            searchTerm,
            availableBookmakers,
        },
        pagination,
        setDateRange: intelligentSetDateRange,
        setTypes: intelligentSetTypes,
        setBookmakers: intelligentSetBookmakers,
        setSearchTerm: intelligentSetSearchTerm,
        setCurrentPage,
        resetFilters,
    };
};