
import React, { useMemo, useState } from 'react';
import { DailySummaryStats } from '../hooks/useBankroll.ts';
// FIX: Corrected import path for types.
import { Transaction, TransactionType } from '../types.ts';
import {
  XMarkIcon,
  BanknotesIcon,
  SparklesIcon,
  ArrowTrendingUpIcon,
  ScaleIcon,
  ShareIcon,
  ChartPieIcon,
} from './IconComponents.tsx';
import { useModalBehavior } from '../hooks/useModalBehavior.ts';

interface DailySummaryModalProps {
  stats: DailySummaryStats;
  onClose: () => void;
  onGenerateCard: (stats: DailySummaryStats) => void;
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

const HighlightStat: React.FC<{ title: string; value: string; icon: React.ReactNode; colorClass?: string }> = ({ title, value, icon, colorClass = 'text-brand-primary' }) => (
    <div className="bg-surface p-4 rounded-lg border border-border-color flex items-start gap-4 overflow-hidden">
        <div className={`mt-1 flex-shrink-0 p-2 bg-surface-accent rounded-md ${colorClass}`}>
            {icon}
        </div>
        <div className="min-w-0">
            <p className="text-sm text-text-secondary truncate">{title}</p>
            <p className="text-xl sm:text-2xl font-bold text-text-primary break-words">{value}</p>
        </div>
    </div>
);


interface SurebetOperation {
  type: 'surebet';
  id: string;
  description: string;
  profit: number;
  totalStake: number;
  isResolved: boolean;
}

interface SingleOperation {
  type: 'single';
  id: string;
  description: string;
  profit: number;
  stake: number;
  transaction: Transaction;
}

type Operation = SurebetOperation | SingleOperation;


export const DailySummaryModal: React.FC<DailySummaryModalProps> = ({ stats, onClose, onGenerateCard }) => {
  const [balanceView, setBalanceView] = useState<'final' | 'initial'>('final');
  const modalRef = useModalBehavior<HTMLDivElement>(true, onClose);


  if (!stats) {
    console.error("DailySummaryModal rendered with null stats.");
    onClose(); 
    return null;
  }

  const operacoesDoDia = useMemo(() => {
    try {
        const operations: Operation[] = [];
        const groupedBySurebetId: Record<string, Transaction[]> = {};
        const singleBets: Transaction[] = [];

        stats.transactionsOnDay.forEach(t => {
            if ([TransactionType.WIN, TransactionType.LOSS, TransactionType.OPEN].includes(t.type)) {
                if (t.surebetId) {
                if (!groupedBySurebetId[t.surebetId]) {
                    groupedBySurebetId[t.surebetId] = [];
                }
                groupedBySurebetId[t.surebetId].push(t);
                } else {
                singleBets.push(t);
                }
            }
        });

        Object.values(groupedBySurebetId).forEach(legs => {
            if (legs.length > 1) {
                const totalStake = legs.reduce((sum, leg) => sum + leg.amount, 0);
                let profit = 0;
                const isResolved = legs.every(leg => leg.type === TransactionType.WIN || leg.type === TransactionType.LOSS);

                if (isResolved) {
                    legs.forEach(leg => {
                        if (leg.type === TransactionType.WIN) {
                            profit += leg.amount * ((leg.odds || 1) - 1);
                        } else if (leg.type === TransactionType.LOSS) {
                            profit -= leg.amount;
                        }
                    });
                }
                
                operations.push({
                type: 'surebet',
                id: legs[0].surebetId!,
                description: legs[0].description?.replace(/\s\(Leg \d+\)/, '') || 'Surebet',
                profit,
                totalStake,
                isResolved,
                });
            } else {
                singleBets.push(...legs);
            }
        });

        singleBets.forEach(t => {
            let profit = 0;
            if (t.type === TransactionType.WIN) {
                profit = t.amount * ((t.odds || 1) - 1);
            } else if (t.type === TransactionType.LOSS) {
                profit = -t.amount;
            }

            operations.push({
                type: 'single',
                id: t.id,
                description: t.description || t.betType || 'Aposta Simples',
                profit,
                stake: t.amount,
                transaction: t,
            });
        });

        return operations;
    } catch (error) {
        console.error("Erro ao calcular as operações do dia:", error);
        return []; // Return empty array on error to prevent UI crash
    }
  }, [stats.transactionsOnDay]);

  const roiDoDia = stats.totalApostado > 0 ? (stats.lucroDoDia / stats.totalApostado) * 100 : 0;
  const balancesToDisplay = balanceView === 'final' ? stats.distribuicaoFinalPorCasas : stats.distribuicaoInicialPorCasas;

  return (
    <div
      className="fixed inset-0 bg-probetting-dark/60 backdrop-blur-sm z-40 flex justify-center items-start p-4 animate-fade-in overflow-y-auto custom-scrollbar"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        ref={modalRef}
        className="bg-probetting-dark/80 backdrop-blur-xl p-6 rounded-xl shadow-2xl w-full max-w-3xl relative border border-border-color my-8 flex flex-col animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex-shrink-0">
            <button
            onClick={onClose}
            className="absolute top-4 right-4 text-text-secondary hover:text-text-primary transition-colors"
            aria-label="Fechar modal"
            >
            <XMarkIcon className="w-6 h-6" />
            </button>
            <h2 className="text-2xl font-bold mb-1 text-text-primary font-montserrat">Resumo Diário</h2>
            <p className="text-brand-primary font-semibold mb-6">
                {stats.date.toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
        </div>

        <div className="overflow-y-auto pr-2 -mr-2 flex-grow custom-scrollbar">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <HighlightStat title="Lucro do Dia" value={formatCurrency(stats.lucroDoDia)} icon={<ArrowTrendingUpIcon className="w-6 h-6" />} colorClass={stats.lucroDoDia >= 0 ? "text-success" : "text-error"}/>
                <HighlightStat title="ROI do Dia" value={`${roiDoDia.toFixed(2)}%`} icon={<ChartPieIcon className="w-6 h-6" />} colorClass={roiDoDia >= 0 ? "text-success" : "text-error"}/>
                <HighlightStat title="Operações" value={String(stats.totalOperacoes)} icon={<SparklesIcon className="w-6 h-6" />} />
                <HighlightStat title="Saldo Inicial" value={formatCurrency(stats.stakeInicialDoDia)} icon={<BanknotesIcon className="w-6 h-6" />} colorClass="text-text-secondary" />
                <HighlightStat title="Saldo Final" value={formatCurrency(stats.saldoFinalDoDia)} icon={<ScaleIcon className="w-6 h-6" />} colorClass="text-text-primary" />
                 <HighlightStat title="Total Apostado" value={formatCurrency(stats.totalApostado)} icon={<BanknotesIcon className="w-6 h-6" />} colorClass="text-text-secondary"/>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <div className="flex justify-between items-center mb-3">
                         <h3 className="text-lg font-bold text-text-primary font-montserrat">Saldos por Casa</h3>
                         <div className="bg-surface p-1 rounded-lg flex gap-1 border border-border-color text-xs">
                            <button 
                                onClick={() => setBalanceView('initial')} 
                                className={`px-3 py-1 rounded-md transition ${balanceView === 'initial' ? 'bg-brand-primary text-probetting-dark font-semibold' : 'text-text-secondary hover:bg-surface-accent'}`}
                            >
                                Início
                            </button>
                            <button 
                                onClick={() => setBalanceView('final')} 
                                className={`px-3 py-1 rounded-md transition ${balanceView === 'final' ? 'bg-brand-primary text-probetting-dark font-semibold' : 'text-text-secondary hover:bg-surface-accent'}`}
                            >
                                Fim
                            </button>
                        </div>
                    </div>
                    <div className="bg-surface p-3 rounded-lg border border-border-color space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                        {balancesToDisplay.length > 0 ? balancesToDisplay.map(bookie => (
                            <div key={bookie.name} className="flex justify-between items-center text-sm p-2 bg-surface-accent/50 rounded">
                                <span className="text-text-primary truncate">{bookie.name}</span>
                                <span className="font-mono font-semibold text-text-primary whitespace-nowrap">{formatCurrency(bookie.balance)}</span>
                            </div>
                        )) : <p className="text-text-secondary text-sm text-center py-4">Nenhum saldo em casas neste período.</p>}
                    </div>
                </div>
                 <div>
                    <h3 className="text-lg font-bold text-text-primary font-montserrat mb-3">Operações do Dia</h3>
                    <div className="bg-surface p-3 rounded-lg border border-border-color space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                        {operacoesDoDia.length > 0 ? operacoesDoDia.map(op => (
                            <div key={op.id} className="flex justify-between items-center text-sm p-2 bg-surface-accent/50 rounded-md">
                                {op.type === 'surebet' ? (
                                    <>
                                        <div className="min-w-0">
                                            <p className="text-text-primary font-semibold truncate">{op.description}</p>
                                            <p className="text-xs text-brand-primary">Surebet</p>
                                        </div>
                                        <p className={`font-mono font-semibold text-right whitespace-nowrap ${!op.isResolved ? 'text-warning' : op.profit >= 0 ? "text-success" : "text-error"}`}>
                                            {!op.isResolved ? `-${formatCurrency(op.totalStake)}` : formatCurrency(op.profit)}
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <div className="min-w-0">
                                            <p className="text-text-primary font-semibold truncate">{op.description}</p>
                                            <p className="text-xs text-text-secondary">{op.transaction.bookmaker} @{op.transaction.odds?.toFixed(2)}</p>
                                        </div>
                                        <p className={`font-mono font-semibold text-right whitespace-nowrap ${op.transaction.type === TransactionType.OPEN ? 'text-warning' : (op.profit >= 0 ? "text-success" : "text-error")}`}>
                                            {op.transaction.type === TransactionType.OPEN ? `-${formatCurrency(op.stake)}` : formatCurrency(op.profit)}
                                        </p>
                                    </>
                                )}
                            </div>
                        )) : <p className="text-text-secondary text-sm text-center py-4">Nenhuma operação de aposta neste dia.</p>}
                    </div>
                </div>
            </div>
        </div>
        
        <div className="mt-6 pt-4 border-t border-border-color flex-shrink-0">
            <button
                onClick={() => onGenerateCard(stats)}
                className="w-full flex items-center justify-center gap-2 bg-brand-primary text-probetting-dark font-bold py-3 px-4 rounded-lg shadow-lg transition-transform transform hover:scale-105 shadow-glow-green"
            >
                <ShareIcon className="w-5 h-5" />
                <span>Gerar Card de Compartilhamento</span>
            </button>
        </div>
      </div>
    </div>
  );
};