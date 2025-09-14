import { useMemo } from 'react';
// FIX: Corrected import path for types.
import { Transaction, TransactionType, GlobalBankrollStats, TransactionWithBalance, BookmakerStats } from '../types.ts';
import { DailySummaryStats } from './useBankroll.ts';

const useSimpleBankroll = (transactions: Transaction[]) => {
  const transactionsWithBalance = useMemo((): TransactionWithBalance[] => {
    let runningBalance = 0;
    // This now correctly calculates a true running balance, including deposits.
    return transactions.map(t => {
      switch (t.type) {
        case TransactionType.DEPOSIT:
          if (t.source !== 'WITHDRAWAL_BANK') {
            runningBalance += t.amount;
          }
          break;
        case TransactionType.WIN:
          runningBalance += t.amount * ((t.odds || 1) - 1);
          break;
        case TransactionType.LOSS:
        case TransactionType.OPEN:
          runningBalance -= t.amount;
          break;
        case TransactionType.CASHOUT:
          runningBalance -= t.amount;
          break;
        case TransactionType.WITHDRAWAL:
          // Internal transfers don't affect the total balance.
          break;
      }
      return { ...t, runningBalance };
    });
  }, [transactions]);
  
  const withdrawalBankBalance = useMemo(() => {
    return transactions.reduce((balance, t) => {
      switch (t.type) {
        case TransactionType.WITHDRAWAL:
          return balance + t.amount;
        case TransactionType.CASHOUT:
          return balance - t.amount;
        case TransactionType.DEPOSIT:
          if (t.source === 'WITHDRAWAL_BANK') {
            return balance - t.amount;
          }
          break;
      }
      return balance;
    }, 0);
  }, [transactions]);


  const profitAndLossData = useMemo(() => {
    let runningProfitLoss = 0;
    
    const bettingTransactions = transactions.filter(
        t => t.type === TransactionType.WIN || t.type === TransactionType.LOSS
    );
    
    if (bettingTransactions.length === 0) return [];

    return bettingTransactions.map(t => {
        if (t.type === TransactionType.WIN) {
            runningProfitLoss += t.amount * ((t.odds || 1) - 1);
        } else { // LOSS
            runningProfitLoss -= t.amount;
        }
        return { date: t.date, profitLoss: runningProfitLoss };
    });
  }, [transactions]);

  const stats: GlobalBankrollStats = useMemo(() => {
    const totalDeposits = transactions
      .filter(t => t.type === TransactionType.DEPOSIT && t.source !== 'WITHDRAWAL_BANK')
      .reduce((sum, t) => sum + t.amount, 0);
      
    const totalWinsAmount = transactions
      .filter(t => t.type === TransactionType.WIN)
      .reduce((sum, t) => sum + (t.amount * ((t.odds || 1) - 1)), 0);

    const totalLossesAmount = transactions
      .filter(t => t.type === TransactionType.LOSS)
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalProfitLoss = totalWinsAmount - totalLossesAmount;

    // The main display metric for simple bets is the Total Profit/Loss.
    const currentBankroll = totalProfitLoss; 

    const totalStaked = transactions
        .filter(t => [TransactionType.WIN, TransactionType.LOSS, TransactionType.OPEN].includes(t.type))
        .reduce((sum, t) => sum + t.amount, 0);
    const roi = totalStaked > 0 ? (totalProfitLoss / totalStaked) * 100 : 0;
    
    const totalWins = transactions.filter(t => t.type === TransactionType.WIN).length;
    const totalLosses = transactions.filter(t => t.type === TransactionType.LOSS).length;
    const totalBets = totalWins + totalLosses;
    const winRate = totalBets > 0 ? (totalWins / totalBets) * 100 : 0;

    return {
      currentBankroll,
      totalProfitLoss,
      roi,
      winRate,
      totalWins,
      totalLosses,
    };
  }, [transactions]);
  
  const bookmakerStats: BookmakerStats[] = useMemo(() => {
    const statsByBookmaker: { [key: string]: { balance: number; initialDeposit: number; wins: number; losses: number; openBetsAmount: number; } } = {};

    transactions.forEach(t => {
        if (t.bookmaker) {
            if (!statsByBookmaker[t.bookmaker]) {
                statsByBookmaker[t.bookmaker] = { balance: 0, initialDeposit: 0, wins: 0, losses: 0, openBetsAmount: 0 };
            }
            const currentStats = statsByBookmaker[t.bookmaker];

            switch (t.type) {
                case TransactionType.DEPOSIT:
                    currentStats.balance += t.amount;
                    if (t.source !== 'WITHDRAWAL_BANK') {
                        currentStats.initialDeposit += t.amount;
                    }
                    break;
                case TransactionType.WIN:
                    currentStats.balance += t.amount * ((t.odds || 1) - 1);
                    currentStats.wins += t.amount * ((t.odds || 1) - 1);
                    break;
                case TransactionType.WITHDRAWAL:
                case TransactionType.LOSS:
                    currentStats.balance -= t.amount;
                    if(t.type === TransactionType.LOSS) currentStats.losses += t.amount;
                    break;
                case TransactionType.OPEN:
                    currentStats.openBetsAmount += t.amount;
                    break;
            }
        }
    });

    return Object.entries(statsByBookmaker)
        .map(([name, s]) => {
            const totalEquity = s.balance;
            const available = totalEquity - s.openBetsAmount;
            return {
                name,
                balance: totalEquity,
                availableBalance: available,
                openBetsAmount: s.openBetsAmount,
                initialDeposit: s.initialDeposit,
                profitLoss: s.wins - s.losses,
            };
        })
        .sort((a, b) => b.balance - a.balance);
  }, [transactions]);

  const totalInBookmakers = useMemo(() => {
     // This reflects the total capital in bookmakers, including deposits.
     return bookmakerStats.reduce((sum, stat) => sum + stat.balance, 0);
  }, [bookmakerStats]);

  const openBetsStats = useMemo(() => {
    const openTransactions = transactions.filter(t => t.type === TransactionType.OPEN);
    const totalAmountOpen = openTransactions.reduce((sum, t) => sum + t.amount, 0);
    const openAmountByBookmaker = Object.entries(openTransactions.reduce((acc, t) => {
        if (t.bookmaker) acc[t.bookmaker] = (acc[t.bookmaker] || 0) + t.amount;
        return acc;
    }, {} as Record<string, number>))
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount);
    
    return { 
        totalAmountOpen,
        openAmountByBookmaker, 
        // FIX: Ensure date objects are correctly compared using getTime() to prevent type errors.
        openSingleBets: openTransactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        openSurebets: {}, // Not used in simple bets
    };
  }, [transactions]);
  
  const dailyStats = useMemo(() => {
    const statsByDay: Record<string, { profitLoss: number, totalBets: number }> = {};
    
    transactions.forEach(t => {
        const dayKey = t.date.toISOString().split('T')[0];
        if (!statsByDay[dayKey]) {
            statsByDay[dayKey] = { profitLoss: 0, totalBets: 0 };
        }

        if ([TransactionType.WIN, TransactionType.LOSS, TransactionType.OPEN].includes(t.type)) {
            statsByDay[dayKey].totalBets += 1;
        }

        if (t.type === TransactionType.WIN) {
            statsByDay[dayKey].profitLoss += t.amount * ((t.odds || 1) - 1);
        } else if (t.type === TransactionType.LOSS) {
            statsByDay[dayKey].profitLoss -= t.amount;
        }
    });

    return statsByDay;
  }, [transactions]);
  
  const getStatsForDay = (date: Date): DailySummaryStats | null => {
      try {
        const dayKey = date.toISOString().split('T')[0];
        const transactionsOnDay = transactions.filter(t => t.date.toISOString().split('T')[0] === dayKey);
        if (transactionsOnDay.length === 0) return null;
        
        const startOfDay = new Date(date); startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date); endOfDay.setHours(23, 59, 59, 999);
        
        const lastTransactionBeforeDay = [...transactionsWithBalance].filter(t => t.date < startOfDay).pop();
        const stakeInicialDoDia = lastTransactionBeforeDay ? lastTransactionBeforeDay.runningBalance : 0;
        
        const lastTransactionOfDay = [...transactionsWithBalance].filter(t => t.date <= endOfDay).pop();
        const saldoFinalDoDia = lastTransactionOfDay ? lastTransactionOfDay.runningBalance : 0;
        const lucroDoDia = dailyStats[dayKey]?.profitLoss ?? 0;
        const totalApostado = transactionsOnDay.filter(t => [TransactionType.WIN, TransactionType.LOSS, TransactionType.OPEN].includes(t.type)).reduce((sum, t) => sum + t.amount, 0);
        const totalOperacoes = transactionsOnDay.filter(t => [TransactionType.WIN, TransactionType.LOSS, TransactionType.OPEN].includes(t.type)).length;
        const retornoGarantido = 0; // Not applicable for simple bets summary

        const calculateBookmakerDistribution = (transactionSet: Transaction[]) => {
            const bookmakerStats: { [key: string]: { balance: number } } = {};
            transactionSet.forEach(t => {
                if (t.bookmaker) {
                    if (!bookmakerStats[t.bookmaker]) bookmakerStats[t.bookmaker] = { balance: 0 };
                    const current = bookmakerStats[t.bookmaker];
                    switch (t.type) {
                        case TransactionType.DEPOSIT: current.balance += t.amount; break;
                        case TransactionType.WIN: current.balance += t.amount * ((t.odds || 1) - 1); break;
                        case TransactionType.WITHDRAWAL: case TransactionType.LOSS: case TransactionType.OPEN: current.balance -= t.amount; break;
                    }
                }
            });
            return Object.entries(bookmakerStats).map(([name, stats]) => ({ name, balance: stats.balance })).sort((a,b) => b.balance - a.balance);
        };
        
        const transactionsBeforeDay = transactions.filter(t => t.date < startOfDay);
        const distribuicaoInicialPorCasas = calculateBookmakerDistribution(transactionsBeforeDay);
        const transactionsUntilEndOfDay = transactions.filter(t => t.date <= endOfDay);
        const distribuicaoFinalPorCasas = calculateBookmakerDistribution(transactionsUntilEndOfDay);
        
        return { date, stakeInicialDoDia, totalApostado, totalOperacoes, retornoGarantido, lucroDoDia, distribuicaoInicialPorCasas, distribuicaoFinalPorCasas, saldoFinalDoDia, transactionsOnDay };
      } catch (error) {
          console.error(`Error calculating stats for day ${date.toISOString()}:`, error);
          return null;
      }
    };

  return { stats, transactionsWithBalance, bookmakerStats, profitAndLossData, dailyStats, totalInBookmakers, openBetsStats, withdrawalBankBalance, getStatsForDay };
};

export default useSimpleBankroll;