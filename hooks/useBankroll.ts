import { useMemo } from 'react';
// FIX: Corrected import path for types.
import { Transaction, TransactionType, GlobalBankrollStats, TransactionWithBalance, BookmakerStats } from '../types.ts';

export interface DailySummaryStats {
    date: Date;
    stakeInicialDoDia: number;
    totalApostado: number;
    totalOperacoes: number;
    retornoGarantido: number;
    lucroDoDia: number;
    distribuicaoInicialPorCasas: { name: string; balance: number }[];
    distribuicaoFinalPorCasas: { name: string; balance: number }[];
    saldoFinalDoDia: number;
    transactionsOnDay: Transaction[];
}

export interface MonthlySummaryStats {
    date: Date; // Represents the month
    stakeInicialDoMes: number;
    saldoFinalDoMes: number;
    lucroDoMes: number;
    roiDoMes: number;
    totalApostado: number;
    totalOperacoes: number;
    totalWins: number;
    totalLosses: number;
    winRate: number;
}


const useBankroll = (transactions: Transaction[]) => {
  const transactionsWithBalance = useMemo((): TransactionWithBalance[] => {
    let runningBalance = 0;
    // Transactions are assumed to be pre-sorted
    return transactions.map(t => {
      switch (t.type) {
        case TransactionType.DEPOSIT:
          // Only external deposits affect the total bankroll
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
        // WITHDRAWAL is an internal transfer, so it doesn't affect the total running balance
        case TransactionType.WITHDRAWAL:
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
    
    if (bettingTransactions.length === 0) {
        return [];
    }

    return bettingTransactions.map(t => {
        if (t.type === TransactionType.WIN) {
            runningProfitLoss += t.amount * ((t.odds || 1) - 1);
        } else { // LOSS
            runningProfitLoss -= t.amount;
        }
        return { date: t.date, profitLoss: runningProfitLoss };
    });
  }, [transactions]);

  const profitLossByBookmaker = useMemo(() => {
    const bookmakers = Array.from(new Set(transactions.map(t => t.bookmaker).filter(Boolean))) as string[];
    const data: ({ date: Date } & Record<string, number>)[] = [];
    const runningTotals: Record<string, number> = {};
    bookmakers.forEach(b => runningTotals[b] = 0);

    const bettingTransactions = transactions.filter(
        t => (t.type === TransactionType.WIN || t.type === TransactionType.LOSS) && t.bookmaker
    );
    
    if (bettingTransactions.length === 0) {
        return { data: [], bookmakers: []};
    }

    bettingTransactions.forEach(t => {
        const bookmaker = t.bookmaker!;
        let profit = 0;
        if (t.type === TransactionType.WIN) {
            profit = t.amount * ((t.odds || 1) - 1);
        } else {
            profit = -t.amount;
        }
        runningTotals[bookmaker] += profit;
        data.push(Object.assign({
            date: t.date,
        }, runningTotals));
    });

    return { data, bookmakers };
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
    
    const currentBankroll = transactionsWithBalance.length > 0 ? transactionsWithBalance[transactionsWithBalance.length - 1].runningBalance : 0;
    
    const totalProfitLoss = totalWinsAmount - totalLossesAmount;

    const roi = totalDeposits > 0 ? (totalProfitLoss / totalDeposits) * 100 : 0;
    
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
  }, [transactions, transactionsWithBalance]);
  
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
                    // Profit is added to balance. The original stake is returned, and profit is added.
                    // The OPEN transaction already removed the stake, so we add back stake + profit.
                    // Profit = stake * (odds - 1). Full return = stake * odds.
                    // Simplified: balance increases by profit, as stake is already accounted for.
                    currentStats.balance += t.amount * ((t.odds || 1) - 1);
                    currentStats.wins += t.amount * ((t.odds || 1) - 1);
                    break;
                case TransactionType.WITHDRAWAL:
                case TransactionType.LOSS:
                    currentStats.balance -= t.amount;
                    if(t.type === TransactionType.LOSS) currentStats.losses += t.amount;
                    break;
                case TransactionType.OPEN:
                    // The stake for an open bet is removed from the bookmaker's available balance,
                    // but it is still part of the total equity in that bookmaker.
                    currentStats.openBetsAmount += t.amount;
                    // We don't adjust the main balance here. We calculate total equity first, then derive available balance.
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
                balance: totalEquity, // Total equity (liquid + staked)
                availableBalance: available, // Liquid funds available for new bets/withdrawals
                openBetsAmount: s.openBetsAmount,
                initialDeposit: s.initialDeposit,
                profitLoss: s.wins - s.losses,
            };
        })
        .sort((a, b) => b.balance - a.balance);
  }, [transactions]);

  const totalInBookmakers = useMemo(() => {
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
    
    const openSurebets: Record<string, Transaction[]> = {};
    const openSingleBets: Transaction[] = [];

    // Group all open transactions that have a surebetId.
    const potentialSurebets = openTransactions.reduce((acc, t) => {
        if (t.surebetId) {
            if (!acc[t.surebetId]) {
                acc[t.surebetId] = [];
            }
            acc[t.surebetId].push(t);
        }
        return acc;
    }, {} as Record<string, Transaction[]>);

    // Classify groups as either surebets or single bets.
    for (const surebetId in potentialSurebets) {
        const legs = potentialSurebets[surebetId];
        if (legs.length > 1) {
            openSurebets[surebetId] = legs.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        } else {
            // If a group has only one leg, it's a single bet.
            openSingleBets.push(...legs);
        }
    }

    // Add open transactions that never had a surebetId.
    openTransactions.forEach(t => {
        if (!t.surebetId) {
            openSingleBets.push(t);
        }
    });
    
    return { 
        totalAmountOpen, 
        openAmountByBookmaker,
        openSingleBets: openSingleBets.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        openSurebets,
    };
  }, [transactions]);

  const resolvedSurebets = useMemo(() => {
    const resolvedTransactions = transactions.filter(
        t => t.type === TransactionType.WIN || t.type === TransactionType.LOSS
    );

    const potentialSurebets = resolvedTransactions.reduce((acc, t) => {
        if (t.surebetId) {
            if (!acc[t.surebetId]) {
                acc[t.surebetId] = [];
            }
            acc[t.surebetId].push(t);
        }
        return acc;
    }, {} as Record<string, Transaction[]>);

    // Filter for groups where all legs from the original transactions are resolved
    const allSurebetLegs = transactions.reduce((acc, t) => {
        if(t.surebetId) {
            if(!acc[t.surebetId]) acc[t.surebetId] = [];
            acc[t.surebetId].push(t);
        }
        return acc;
    }, {} as Record<string, Transaction[]>);
    
    const fullyResolvedSurebets: Record<string, Transaction[]> = {};
    for (const surebetId in potentialSurebets) {
        const originalLegs = allSurebetLegs[surebetId] || [];
        const areAllLegsResolved = originalLegs.every(leg => leg.type === TransactionType.WIN || leg.type === TransactionType.LOSS);
        
        if (originalLegs.length > 1 && areAllLegsResolved) {
             fullyResolvedSurebets[surebetId] = originalLegs.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        }
    }
    
    // FIX: Ensure dates are handled as Date objects to prevent type errors with `.getTime()`.
    // Sort by date of the first leg, most recent first
    return Object.values(fullyResolvedSurebets).sort((a,b) => new Date(b[0].date).getTime() - new Date(a[0].date).getTime());

  }, [transactions]);
  
  const dailyStats = useMemo(() => {
    const statsByDay: Record<string, { profitLoss: number }> = {};
    
    transactions.forEach(t => {
        if (t.type === TransactionType.WIN || t.type === TransactionType.LOSS) {
            const dayKey = t.date.toISOString().split('T')[0];
            if (!statsByDay[dayKey]) statsByDay[dayKey] = { profitLoss: 0 };
            if (t.type === TransactionType.WIN) {
                statsByDay[dayKey].profitLoss += t.amount * ((t.odds || 1) - 1);
            } else {
                statsByDay[dayKey].profitLoss -= t.amount;
            }
        }
    });

    return statsByDay;
  }, [transactions]);

  const dailyPlByBookmaker = useMemo(() => {
    const statsByDay: Record<string, Record<string, number>> = {};
    transactions.forEach(t => {
        if ((t.type === TransactionType.WIN || t.type === TransactionType.LOSS) && t.bookmaker) {
            const dayKey = t.date.toISOString().split('T')[0];
            if (!statsByDay[dayKey]) {
                statsByDay[dayKey] = {};
            }
            if (!statsByDay[dayKey][t.bookmaker]) {
                statsByDay[dayKey][t.bookmaker] = 0;
            }
            
            let profit = 0;
            if (t.type === TransactionType.WIN) {
                profit = t.amount * ((t.odds || 1) - 1);
            } else {
                profit = -t.amount;
            }
            statsByDay[dayKey][t.bookmaker] += profit;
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
        const bettingTransactionsOnDay = transactionsOnDay.filter(t => [TransactionType.WIN, TransactionType.LOSS, TransactionType.OPEN].includes(t.type));
        const surebetIdsOnDay = new Set(bettingTransactionsOnDay.filter(t => t.surebetId).map(t => t.surebetId));
        const singleBetsOnDay = bettingTransactionsOnDay.filter(t => !t.surebetId).length;
        const totalOperacoes = surebetIdsOnDay.size + singleBetsOnDay;
        const retornoGarantido = transactionsOnDay.filter(t => t.type === TransactionType.WIN).reduce((sum, t) => sum + (t.amount * (t.odds ?? 1)), 0);

        const calculateBookmakerDistribution = (transactionSet: Transaction[]) => {
            const bookmakerBalances: { [key: string]: number } = {};
            transactionSet.forEach(t => {
                if (t.bookmaker) {
                    if (!bookmakerBalances[t.bookmaker]) bookmakerBalances[t.bookmaker] = 0;
                    
                    switch (t.type) {
                        case TransactionType.DEPOSIT: 
                            bookmakerBalances[t.bookmaker] += t.amount; 
                            break;
                        case TransactionType.WIN: 
                            bookmakerBalances[t.bookmaker] += t.amount * ((t.odds || 1) - 1); 
                            break;
                        case TransactionType.WITHDRAWAL: 
                        case TransactionType.LOSS: 
                        case TransactionType.OPEN: 
                            bookmakerBalances[t.bookmaker] -= t.amount; 
                            break;
                    }
                }
            });
            return Object.entries(bookmakerBalances)
                         .map(([name, balance]) => ({ name, balance }))
                         .sort((a,b) => b.balance - a.balance);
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
    
    const getStatsForMonth = (dateForMonth: Date): MonthlySummaryStats | null => {
        try {
            const year = dateForMonth.getFullYear();
            const month = dateForMonth.getMonth();
            const startOfMonth = new Date(year, month, 1); startOfMonth.setHours(0, 0, 0, 0);
            const endOfMonth = new Date(year, month + 1, 0); endOfMonth.setHours(23, 59, 59, 999);

            const transactionsInMonth = transactions.filter(t => t.date >= startOfMonth && t.date <= endOfMonth);
            if (transactionsInMonth.length === 0) return null;

            const lastTransactionBeforeMonth = [...transactionsWithBalance].filter(t => t.date < startOfMonth).pop();
            const stakeInicialDoMes = lastTransactionBeforeMonth ? lastTransactionBeforeMonth.runningBalance : 0;
            const lastTransactionOfMonth = [...transactionsWithBalance].filter(t => t.date <= endOfMonth).pop();
            const saldoFinalDoMes = lastTransactionOfMonth ? lastTransactionOfMonth.runningBalance : 0;
            
            const bettingTransactionsInMonth = transactionsInMonth.filter(t => [TransactionType.WIN, TransactionType.LOSS, TransactionType.OPEN].includes(t.type));
            const surebetIdsInMonth = new Set(bettingTransactionsInMonth.filter(t => t.surebetId).map(t => t.surebetId));
            const singleBetsInMonth = bettingTransactionsInMonth.filter(t => !t.surebetId).length;
            const totalOperacoes = surebetIdsInMonth.size + singleBetsInMonth;
            const totalApostado = bettingTransactionsInMonth.reduce((sum, t) => sum + t.amount, 0);
            
            let lucroDoMes = 0;
            let totalWins = 0;
            let totalLosses = 0;
            transactionsInMonth.forEach(t => {
                if (t.type === TransactionType.WIN) {
                    lucroDoMes += t.amount * ((t.odds || 1) - 1);
                    totalWins++;
                } else if (t.type === TransactionType.LOSS) {
                    lucroDoMes -= t.amount;
                    totalLosses++;
                }
            });

            const roiDoMes = totalApostado > 0 ? (lucroDoMes / totalApostado) * 100 : 0;
            const winRate = (totalWins + totalLosses) > 0 ? (totalWins / (totalWins + totalLosses)) * 100 : 0;
            
            return { date: startOfMonth, stakeInicialDoMes, saldoFinalDoMes, lucroDoMes, roiDoMes, totalApostado, totalOperacoes, totalWins, totalLosses, winRate };
        } catch (error) {
            console.error(`Error calculating stats for month ${dateForMonth.toISOString()}:`, error);
            return null;
        }
    };

  return { stats, transactionsWithBalance, bookmakerStats, profitAndLossData, profitLossByBookmaker, dailyStats, dailyPlByBookmaker, totalInBookmakers, openBetsStats, resolvedSurebets, getStatsForDay, getStatsForMonth, withdrawalBankBalance };
};

export default useBankroll;