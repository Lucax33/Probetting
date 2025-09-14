
import React, { useState, useCallback, useEffect } from 'react';
import { useBankrollContext } from '../context/BankrollContext.tsx';
import { useSimpleBetsContext } from '../context/SimpleBetsContext.tsx';
import useBankroll, { DailySummaryStats, MonthlySummaryStats } from '../hooks/useBankroll.ts';
import useRiskManager from '../hooks/useRiskManager.ts';

import { Header } from '../components/Header.tsx';
import { Dashboard } from '../components/Dashboard.tsx';
import { TotalBankrollSummary } from '../components/TotalBankrollSummary.tsx';
// FIX: Corrected import path for RecentSurebets.
import { RecentSurebets } from '../components/RecentSurebets.tsx';
import { BookmakerBalances } from '../components/BookmakerBalances.tsx';
import { CalendarView } from '../components/CalendarView.tsx';
import { OpenBetsSummary } from '../components/OpenBetsSummary.tsx';
import { PerformanceTab } from '../components/PerformanceTab.tsx';
import { HistoricalDataTab } from '../components/HistoricalDataTab.tsx';
import { BookmakerRiskProfile } from '../components/BookmakerRiskProfile.tsx';
import { RiskThermometer } from '../components/RiskThermometer.tsx';
import { InteractiveTour } from '../components/InteractiveTour.tsx';

// FIX: Corrected import path for TransactionForm.
import { TransactionForm } from '../components/TransactionForm.tsx';
import { DailySummaryModal } from '../components/DailySummaryModal.tsx';
import { MonthlySummaryModal } from '../components/MonthlySummaryModal.tsx';
import { ShareCardModal } from '../components/ShareCardModal.tsx';
import { LogoutModal } from '../components/LogoutModal.tsx';
import { DeleteConfirmationModal } from '../components/DeleteConfirmationModal.tsx';
import { EditResolvedSurebetModal } from '../components/EditResolvedSurebetModal.tsx';
import { Squares2X2Icon, ChartPieIcon, FireIcon, ArchiveBoxIcon, PlusIcon } from '../components/IconComponents.tsx';

// FIX: Corrected import path for types.
import { Transaction, TransactionType } from '../types.ts';
// FIX: Corrected import path for csvGenerator.
import { generateCSV } from '../utils/csvGenerator.ts';
import { AppMode } from '../App.tsx';

interface DashboardPageProps {
  onLogout: () => void;
  appMode: AppMode;
  setAppMode: (mode: AppMode) => void;
}

type ActiveTab = 'overview' | 'performance' | 'risk' | 'historico';

const TabButton: React.FC<{
  label: string;
  isActive: boolean;
  onClick: () => void;
  icon: React.ReactNode;
}> = ({ label, isActive, onClick, icon }) => (
    <button
        onClick={onClick}
        className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold rounded-md transition-colors duration-300 ${
            isActive
            ? 'bg-brand-primary text-probetting-dark shadow-glow-green-sm'
            : 'text-text-secondary hover:bg-surface-accent hover:text-text-primary'
        }`}
    >
        {icon}
        <span className="hidden sm:inline">{label}</span>
    </button>
);


const DashboardPage: React.FC<DashboardPageProps> = ({ onLogout, appMode, setAppMode }) => {
    const { 
        transactions,
        addTransaction, 
        addMultipleTransactions, 
        deleteMultipleTransactions,
        updateTransaction 
    } = useBankrollContext();
    const { simpleTransactions } = useSimpleBetsContext();

    const { 
        stats, 
        bookmakerStats,
        profitAndLossData,
        profitLossByBookmaker,
        dailyStats,
        dailyPlByBookmaker,
        totalInBookmakers,
        openBetsStats,
        resolvedSurebets,
        withdrawalBankBalance,
        getStatsForDay,
        getStatsForMonth
    } = useBankroll(transactions);
    
    const riskData = useRiskManager(transactions);


    // State Management
    const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
    const [isTxFormOpen, setIsTxFormOpen] = useState(false);
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
    const [surebetToDelete, setSurebetToDelete] = useState<Transaction[] | null>(null);
    const [surebetToEdit, setSurebetToEdit] = useState<Transaction[] | null>(null);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedMonth, setSelectedMonth] = useState<Date | null>(null);
    const [dailySummary, setDailySummary] = useState<DailySummaryStats | null>(null);
    const [monthlySummary, setMonthlySummary] = useState<MonthlySummaryStats | null>(null);
    const [shareableCardStats, setShareableCardStats] = useState<DailySummaryStats | null>(null);
    const [selectedRiskBookmaker, setSelectedRiskBookmaker] = useState<string | null>(null);
    const [isTourActive, setIsTourActive] = useState(false);

    useEffect(() => {
      // Show tour only if there are transactions, otherwise it points to nothing.
      const tourCompleted = localStorage.getItem('probettingTourCompleted');
      if (!tourCompleted && transactions.length > 0) {
        setIsTourActive(true);
      }
    }, [transactions]);

     useEffect(() => {
        if (riskData.detailedProfiles.length > 0 && !selectedRiskBookmaker) {
            setSelectedRiskBookmaker(riskData.detailedProfiles[0].name);
        } else if (riskData.detailedProfiles.length > 0 && selectedRiskBookmaker) {
            if (!riskData.detailedProfiles.some(p => p.name === selectedRiskBookmaker)) {
                setSelectedRiskBookmaker(riskData.detailedProfiles[0].name);
            }
        } else if (riskData.detailedProfiles.length === 0) {
            setSelectedRiskBookmaker(null);
        }
    }, [riskData.detailedProfiles, selectedRiskBookmaker]);

    const handleDateSelect = useCallback((date: Date | null) => {
        setSelectedDate(date);
        if (date) {
            const summary = getStatsForDay(date);
            if (summary) {
                setDailySummary(summary);
            }
        }
    }, [getStatsForDay]);

    const handleMonthSelect = useCallback((date: Date) => {
        const summary = getStatsForMonth(date);
        if (summary) {
            setMonthlySummary(summary);
        }
    }, [getStatsForMonth]);

    const handleGenerateShareCard = useCallback((stats: DailySummaryStats) => {
        setDailySummary(null); // Close daily summary modal
        setShareableCardStats(stats);
    }, []);
    
    const handleDownloadCSV = () => {
        const csvString = generateCSV(transactions, simpleTransactions);
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        const date = new Date().toISOString().split('T')[0];
        link.setAttribute("download", `probetting_UNIVERSAL_backup_${date}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleDownloadAndLogout = () => {
        handleDownloadCSV();
        onLogout();
    };
    
    const handleConfirmDeleteSurebet = () => {
        if(!surebetToDelete) return;
        const idsToDelete = surebetToDelete.map(leg => leg.id);
        deleteMultipleTransactions(idsToDelete);
        setSurebetToDelete(null);
    };
    
    const handleConfirmEditSurebet = (newWinningLegId: string, finalOdd?: number) => {
        if(!surebetToEdit) return;
        
        surebetToEdit.forEach(leg => {
             if (leg.id === newWinningLegId) {
                updateTransaction(leg.id, {
                    type: TransactionType.WIN,
                    odds: finalOdd || leg.odds,
                });
            } else {
                updateTransaction(leg.id, { type: TransactionType.LOSS });
            }
        });
        setSurebetToEdit(null);
    };

    const handleResolveSingleBet = (transactionId: string, newStatus: 'WIN' | 'LOSS', finalOdd?: number) => {
        const bet = transactions.find(t => t.id === transactionId);
        if(!bet) return;
        
        updateTransaction(transactionId, {
            type: newStatus === 'WIN' ? TransactionType.WIN : TransactionType.LOSS,
            odds: finalOdd || bet.odds,
        });
    };

    const handleResolveSurebet = (surebetId: string, winningTransactionId: string, finalOdd?: number) => {
        const surebetLegs = transactions.filter(t => t.surebetId === surebetId && t.type === TransactionType.OPEN);
        surebetLegs.forEach(leg => {
            if (leg.id === winningTransactionId) {
                updateTransaction(leg.id, {
                    type: TransactionType.WIN,
                    odds: finalOdd || leg.odds,
                });
            } else {
                updateTransaction(leg.id, { type: TransactionType.LOSS });
            }
        });
    };
    
    const handleCancelBet = (transactionId: string) => {
        deleteMultipleTransactions([transactionId]);
    };
    
    const handleFinishTour = () => {
        setIsTourActive(false);
        localStorage.setItem('probettingTourCompleted', 'true');
    };

  return (
    <div className="min-h-screen w-full bg-probetting-dark text-text-primary font-roboto">
        {isTourActive && <InteractiveTour onFinish={handleFinishTour} />}
        <Header onLogout={() => setIsLogoutModalOpen(true)} appMode={appMode} setAppMode={setAppMode} />
        
        <main className="container mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8 py-8">
            <div className="space-y-6">
                <div data-tour-id="bankroll-summary">
                    <TotalBankrollSummary currentBankroll={stats.currentBankroll} totalInBookmakers={totalInBookmakers} withdrawalBankBalance={withdrawalBankBalance} />
                </div>
                <div data-tour-id="kpi-dashboard">
                    <Dashboard stats={stats} />
                </div>

                 <div data-tour-id="main-tabs" className="bg-surface p-1.5 rounded-xl border border-border-color flex items-center justify-center gap-1 sm:gap-2 sticky top-[80px] md:top-[124px] z-20 backdrop-blur-md bg-surface/80">
                    <TabButton label="Visão Geral" isActive={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon={<Squares2X2Icon className="w-5 h-5"/>} />
                    <TabButton label="Performance" isActive={activeTab === 'performance'} onClick={() => setActiveTab('performance')} icon={<ChartPieIcon className="w-5 h-5"/>} />
                    <TabButton label="Análise de Risco" isActive={activeTab === 'risk'} onClick={() => setActiveTab('risk')} icon={<FireIcon className="w-5 h-5"/>} />
                    <TabButton label="Histórico" isActive={activeTab === 'historico'} onClick={() => setActiveTab('historico')} icon={<ArchiveBoxIcon className="w-5 h-5"/>} />
                </div>
                
                <div key={activeTab} className="animate-fade-in">
                    {activeTab === 'overview' && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                            <div className="lg:col-span-2 space-y-6">
                                <div data-tour-id="open-bets">
                                    <OpenBetsSummary stats={openBetsStats} onResolveSingleBet={handleResolveSingleBet} onResolveSurebet={handleResolveSurebet} onCancel={handleCancelBet} />
                                </div>
                                <RecentSurebets 
                                    surebets={resolvedSurebets}
                                    onEdit={setSurebetToEdit}
                                    onDelete={setSurebetToDelete}
                                />
                            </div>
                            <div className="lg:col-span-1 space-y-6">
                                <div data-tour-id="calendar-view">
                                    <CalendarView dailyStats={dailyStats} selectedDate={selectedDate} onDateSelect={handleDateSelect} onMonthSelect={handleMonthSelect} />
                                </div>
                                <BookmakerBalances stats={bookmakerStats} />
                            </div>
                        </div>
                    )}

                    {activeTab === 'performance' && (
                        <PerformanceTab 
                            profitAndLossData={profitAndLossData}
                            profitLossByBookmaker={profitLossByBookmaker}
                            dailyStats={dailyStats}
                            dailyPlByBookmaker={dailyPlByBookmaker}
                        />
                    )}
                    
                    {activeTab === 'historico' && (
                        <HistoricalDataTab transactions={transactions} />
                    )}

                    {activeTab === 'risk' && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                            <div className="lg:col-span-1">
                                <BookmakerRiskProfile 
                                    profiles={riskData.detailedProfiles}
                                    selectedBookmaker={selectedRiskBookmaker}
                                    onSelectBookmaker={setSelectedRiskBookmaker}
                                />
                            </div>
                            <div className="lg:col-span-2">
                                <RiskThermometer 
                                    detailedProfile={riskData.detailedProfiles.find(p => p.name === selectedRiskBookmaker) || null}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </main>
        
        <button
            onClick={() => setIsTxFormOpen(true)}
            data-tour-id="add-transaction-btn"
            className="fixed bottom-6 right-6 bg-brand-primary text-probetting-dark p-4 rounded-full shadow-lg shadow-glow-green-sm hover:scale-110 transition-transform"
            title="Adicionar Nova Operação de Arbitragem"
        >
            <PlusIcon className="h-7 w-7" />
        </button>

        {isTxFormOpen && <TransactionForm isOpen={isTxFormOpen} onClose={() => setIsTxFormOpen(false)} onAddTransaction={addTransaction} onAddMultipleTransactions={addMultipleTransactions} withdrawalBankBalance={withdrawalBankBalance} bookmakerStats={bookmakerStats}/> }
        {dailySummary && <DailySummaryModal stats={dailySummary} onClose={() => setDailySummary(null)} onGenerateCard={handleGenerateShareCard} /> }
        {monthlySummary && <MonthlySummaryModal stats={monthlySummary} onClose={() => setMonthlySummary(null)} />}
        {shareableCardStats && <ShareCardModal stats={shareableCardStats} onClose={() => setShareableCardStats(null)} />}
        {isLogoutModalOpen && <LogoutModal isOpen={isLogoutModalOpen} onClose={() => setIsLogoutModalOpen(false)} onDownloadAndLogout={handleDownloadAndLogout} onLogoutWithoutSaving={onLogout}/>}
        {surebetToEdit && <EditResolvedSurebetModal isOpen={!!surebetToEdit} onClose={() => setSurebetToEdit(null)} onConfirm={handleConfirmEditSurebet} transactions={surebetToEdit} />}
        {surebetToDelete && <DeleteConfirmationModal isOpen={!!surebetToDelete} onClose={() => setSurebetToDelete(null)} onConfirm={handleConfirmDeleteSurebet} title="Confirmar Exclusão" message={`Tem certeza que deseja excluir esta operação de surebet? TODAS as ${surebetToDelete.length} pernas associadas serão removidas permanentemente. Esta ação não pode ser desfeita.`} /> }
    </div>
  );
};

export default DashboardPage;