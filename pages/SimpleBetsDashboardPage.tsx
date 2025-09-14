import React, { useState, useCallback } from 'react';
import { useSimpleBetsContext } from '../context/SimpleBetsContext.tsx';
import { useBankrollContext } from '../context/BankrollContext.tsx';
import useSimpleBankroll from '../hooks/useSimpleBankroll.ts';
import { DailySummaryStats } from '../hooks/useBankroll.ts';

import { Header } from '../components/Header.tsx';
import { Dashboard } from '../components/Dashboard.tsx';
import { TotalBankrollSummary } from '../components/TotalBankrollSummary.tsx';
import { BookmakerBalances } from '../components/BookmakerBalances.tsx';
import { CalendarView } from '../components/CalendarView.tsx';
import { OpenBetsSummary } from '../components/OpenBetsSummary.tsx';
import { HistoricalDataTab } from '../components/HistoricalDataTab.tsx';
import { SimpleTransactionForm } from '../components/SimpleTransactionForm.tsx';
import { DailySummaryModal } from '../components/DailySummaryModal.tsx';
import { ShareCardModal } from '../components/ShareCardModal.tsx';
import { LogoutModal } from '../components/LogoutModal.tsx';
import { Squares2X2Icon, ArchiveBoxIcon, PlusIcon } from '../components/IconComponents.tsx';
import { SimplePerformanceChart } from '../components/SimplePerformanceChart.tsx';

import { Transaction, TransactionType } from '../types.ts';
import { generateCSV } from '../utils/csvGenerator.ts';
import { AppMode } from '../App.tsx';
import { GettingStartedSimple } from '../components/GettingStartedSimple.tsx';


interface SimpleBetsDashboardPageProps {
  onLogout: () => void;
  appMode: AppMode;
  setAppMode: (mode: AppMode) => void;
}

type ActiveTab = 'overview' | 'historico';

const TabButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; icon: React.ReactNode; }> = ({ label, isActive, onClick, icon }) => (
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

const SimpleBetsDashboardPage: React.FC<SimpleBetsDashboardPageProps> = ({ onLogout, appMode, setAppMode }) => {
    const { 
        simpleTransactions,
        addSimpleTransaction,
        addMultipleSimpleTransactions,
        deleteMultipleSimpleTransactions,
        updateSimpleTransaction
    } = useSimpleBetsContext();
    const { transactions: arbitrageTransactions } = useBankrollContext();
    
    const { 
        stats, 
        bookmakerStats,
        dailyStats,
        totalInBookmakers,
        openBetsStats,
        withdrawalBankBalance,
        getStatsForDay,
    } = useSimpleBankroll(simpleTransactions);

    const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
    const [isTxFormOpen, setIsTxFormOpen] = useState(false);
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [dailySummary, setDailySummary] = useState<DailySummaryStats | null>(null);
    const [shareableCardStats, setShareableCardStats] = useState<DailySummaryStats | null>(null);

    const handleDateSelect = useCallback((date: Date | null) => {
        setSelectedDate(date);
        if (date) {
            const summary = getStatsForDay(date);
            if (summary) setDailySummary(summary);
        }
    }, [getStatsForDay]);

    const handleGenerateShareCard = useCallback((stats: DailySummaryStats) => {
        setDailySummary(null);
        setShareableCardStats(stats);
    }, []);
    
    const handleDownloadCSV = () => {
        const csvString = generateCSV(arbitrageTransactions, simpleTransactions);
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

    const handleResolveSingleBet = (transactionId: string, newStatus: 'WIN' | 'LOSS', finalOdd?: number) => {
        const bet = simpleTransactions.find(t => t.id === transactionId);
        if (!bet) return;
        
        updateSimpleTransaction(transactionId, {
            type: newStatus === 'WIN' ? TransactionType.WIN : TransactionType.LOSS,
            odds: finalOdd || bet.odds,
        });
    };
    
    const handleCancelBet = (transactionId: string) => {
        deleteMultipleSimpleTransactions([transactionId]);
    };
    
    const hasTransactions = simpleTransactions.length > 0;

    if (!hasTransactions) {
        return (
            <div className="min-h-screen w-full bg-probetting-dark text-text-primary font-roboto">
                <Header onLogout={() => setIsLogoutModalOpen(true)} appMode={appMode} setAppMode={setAppMode} />
                <main className="container mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8 py-8">
                    <GettingStartedSimple onDeposit={() => setIsTxFormOpen(true)} />
                </main>
                {isTxFormOpen && <SimpleTransactionForm isOpen={isTxFormOpen} onClose={() => setIsTxFormOpen(false)} onAddTransaction={addSimpleTransaction} onAddMultipleTransactions={addMultipleSimpleTransactions} withdrawalBankBalance={withdrawalBankBalance} bookmakerStats={bookmakerStats}/> }
                {isLogoutModalOpen && <LogoutModal isOpen={isLogoutModalOpen} onClose={() => setIsLogoutModalOpen(false)} onDownloadAndLogout={handleDownloadAndLogout} onLogoutWithoutSaving={onLogout}/>}
            </div>
        );
    }

    return (
        <div className="min-h-screen w-full bg-probetting-dark text-text-primary font-roboto">
            <Header onLogout={() => setIsLogoutModalOpen(true)} appMode={appMode} setAppMode={setAppMode} />
            
            <main className="container mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8 py-8">
                <div className="space-y-6">
                    <TotalBankrollSummary currentBankroll={stats.currentBankroll} totalInBookmakers={totalInBookmakers} withdrawalBankBalance={withdrawalBankBalance} mode="simple" />
                    <Dashboard stats={stats} />

                    <div className="bg-surface p-1.5 rounded-xl border border-border-color flex items-center justify-center gap-1 sm:gap-2 sticky top-[80px] md:top-[124px] z-20 backdrop-blur-md bg-surface/80">
                        <TabButton label="Visão Geral" isActive={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon={<Squares2X2Icon className="w-5 h-5"/>} />
                        <TabButton label="Histórico" isActive={activeTab === 'historico'} onClick={() => setActiveTab('historico')} icon={<ArchiveBoxIcon className="w-5 h-5"/>} />
                    </div>
                    
                    <div key={activeTab} className="animate-fade-in">
                        {activeTab === 'overview' && (
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                                <div className="lg:col-span-2 space-y-6">
                                    <OpenBetsSummary 
                                        stats={openBetsStats} 
                                        onResolveSingleBet={handleResolveSingleBet} 
                                        onResolveSurebet={() => {}} // Not used in simple mode
                                        onCancel={handleCancelBet} 
                                    />
                                    <SimplePerformanceChart dailyStats={dailyStats} />
                                </div>
                                <div className="lg:col-span-1 space-y-6">
                                    <CalendarView dailyStats={dailyStats} selectedDate={selectedDate} onDateSelect={handleDateSelect} onMonthSelect={() => {}} />
                                    <BookmakerBalances stats={bookmakerStats} />
                                </div>
                            </div>
                        )}

                        {activeTab === 'historico' && (
                            <HistoricalDataTab transactions={simpleTransactions} />
                        )}
                    </div>
                </div>
            </main>
            
            <button
                onClick={() => setIsTxFormOpen(true)}
                className="fixed bottom-6 right-6 bg-brand-primary text-probetting-dark p-4 rounded-full shadow-lg shadow-glow-green-sm hover:scale-110 transition-transform"
                title="Adicionar Nova Operação"
            >
                <PlusIcon className="h-7 w-7" />
            </button>

            {isTxFormOpen && <SimpleTransactionForm isOpen={isTxFormOpen} onClose={() => setIsTxFormOpen(false)} onAddTransaction={addSimpleTransaction} onAddMultipleTransactions={addMultipleSimpleTransactions} withdrawalBankBalance={withdrawalBankBalance} bookmakerStats={bookmakerStats}/> }
            {dailySummary && <DailySummaryModal stats={dailySummary} onClose={() => setDailySummary(null)} onGenerateCard={handleGenerateShareCard} /> }
            {shareableCardStats && <ShareCardModal stats={shareableCardStats} onClose={() => setShareableCardStats(null)} />}
            {isLogoutModalOpen && <LogoutModal isOpen={isLogoutModalOpen} onClose={() => setIsLogoutModalOpen(false)} onDownloadAndLogout={handleDownloadAndLogout} onLogoutWithoutSaving={onLogout}/>}
        </div>
    );
};

export default SimpleBetsDashboardPage;