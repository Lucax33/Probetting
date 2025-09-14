
import React, { useState } from 'react';
// FIX: Corrected import path for types.
import { Transaction } from '../types.ts';
import { EmptyState } from './EmptyState.tsx';
import { ClockIcon, CheckCircleIcon, TrashIcon } from './IconComponents.tsx';
import { ResolveBetModal } from './ResolveBetModal.tsx';
import { CancelConfirmationModal } from './CancelConfirmationModal.tsx';

interface OpenBetsSummaryProps {
  stats: {
    totalAmountOpen: number;
    openAmountByBookmaker: { name: string; amount: number }[];
    openSingleBets: Transaction[];
    openSurebets: Record<string, Transaction[]>;
  };
  onResolveSingleBet: (transactionId: string, newStatus: 'WIN' | 'LOSS', finalOdd?: number) => void;
  onResolveSurebet: (surebetId: string, winningTransactionId: string, finalOdd?: number) => void;
  onCancel: (transactionId: string) => void;
}

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

const OpenSingleBetCard: React.FC<{ bet: Transaction; onResolve: () => void; onCancel: () => void; }> = ({ bet, onResolve, onCancel }) => (
    <div className="bg-surface p-3 rounded-lg border border-border-color/70 space-y-2">
        <div className="flex justify-between items-start">
            <div>
                <p className="font-semibold text-text-primary text-sm">{bet.description || 'Aposta Simples'}</p>
                {bet.eventTeams && <p className="text-xs text-text-secondary font-medium">{bet.eventTeams}</p>}
                <p className="text-xs text-text-secondary">{bet.bookmaker} @{bet.odds?.toFixed(2)}{bet.sport ? ` • ${bet.sport}` : ''}</p>
            </div>
            <div className="flex items-center gap-2">
                <button onClick={onResolve} className="p-1.5 bg-success/10 text-success rounded-md transition hover:bg-success/20" title="Resolver Aposta"><CheckCircleIcon className="w-5 h-5" /></button>
                <button onClick={onCancel} className="p-1.5 bg-error/10 text-error rounded-md transition hover:bg-error/20" title="Anular Aposta"><TrashIcon className="w-5 h-5" /></button>
            </div>
        </div>
        <div className="flex justify-between items-center text-xs pt-2 border-t border-border-color/50">
            <span className="text-text-secondary">{new Date(bet.date).toLocaleDateString('pt-BR')}</span>
            <span className="font-mono font-bold text-warning">{formatCurrency(bet.amount)}</span>
        </div>
    </div>
);

const OpenSurebetCard: React.FC<{ legs: Transaction[]; onResolve: () => void; onCancel: () => void; }> = ({ legs, onResolve, onCancel }) => {
    const totalStake = legs.reduce((sum, leg) => sum + leg.amount, 0);
    const bookmakers = legs.map(l => l.bookmaker).filter(Boolean);
    const title = `Surebet: ${[...new Set(bookmakers)].join(' vs ')}`;

    return (
        <div className="bg-surface p-3 rounded-lg border border-border-color/70 space-y-2">
            <div className="flex justify-between items-start">
                <div>
                    <p className="font-semibold text-text-primary text-sm">{title}</p>
                    <p className="text-xs text-brand-primary">{legs.length} pernas em aberto</p>
                </div>
                 <div className="flex items-center gap-2">
                    <button onClick={onResolve} className="p-1.5 bg-success/10 text-success rounded-md transition hover:bg-success/20" title="Resolver Surebet"><CheckCircleIcon className="w-5 h-5" /></button>
                    <button onClick={onCancel} className="p-1.5 bg-error/10 text-error rounded-md transition hover:bg-error/20" title="Anular Surebet"><TrashIcon className="w-5 h-5" /></button>
                </div>
            </div>
            <div className="flex justify-between items-center text-xs pt-2 border-t border-border-color/50">
                <span className="text-text-secondary">{new Date(legs[0].date).toLocaleDateString('pt-BR')}</span>
                <span className="font-mono font-bold text-warning">{formatCurrency(totalStake)}</span>
            </div>
        </div>
    );
};

export const OpenBetsSummary: React.FC<OpenBetsSummaryProps> = ({ stats, onResolveSingleBet, onResolveSurebet, onCancel }) => {
    const [betToResolve, setBetToResolve] = useState<Transaction[] | null>(null);
    const [betToCancel, setBetToCancel] = useState<Transaction[] | null>(null);

    const handleResolveConfirm = (status: 'WIN' | 'LOSS', winningId?: string, finalOdd?: number) => {
        if (!betToResolve) return;
        if (betToResolve.length > 1) { // Surebet
            if(winningId) onResolveSurebet(betToResolve[0].surebetId!, winningId, finalOdd);
        } else { // Single bet
            onResolveSingleBet(betToResolve[0].id, status, finalOdd);
        }
        setBetToResolve(null);
    };
    
    const handleCancelConfirm = () => {
        if(!betToCancel) return;
        betToCancel.forEach(bet => onCancel(bet.id));
        setBetToCancel(null);
    };

    const hasOpenBets = stats.openSingleBets.length > 0 || Object.keys(stats.openSurebets).length > 0;

    return (
        <>
            <div className="bg-surface p-4 sm:p-6 rounded-lg border border-border-color">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-brand-primary/10 rounded-xl">
                        <ClockIcon className="w-6 h-6 text-brand-primary" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-text-primary font-montserrat">Apostas em Aberto</h2>
                        <p className="text-sm text-text-secondary">Total de <span className="font-bold text-warning">{formatCurrency(stats.totalAmountOpen)}</span> aguardando resultado.</p>
                    </div>
                </div>

                {!hasOpenBets ? (
                    <EmptyState
                        Icon={ClockIcon}
                        title="Nenhuma Aposta em Aberto"
                        message="Quando você registrar uma aposta do tipo 'Aberta', ela aparecerá aqui para ser resolvida."
                    />
                ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar pr-2">
                        {Object.values(stats.openSurebets).map(legs => (
                            <OpenSurebetCard key={legs[0].surebetId} legs={legs} onResolve={() => setBetToResolve(legs)} onCancel={() => setBetToCancel(legs)}/>
                        ))}
                        {stats.openSingleBets.map(bet => (
                            <OpenSingleBetCard key={bet.id} bet={bet} onResolve={() => setBetToResolve([bet])} onCancel={() => setBetToCancel([bet])}/>
                        ))}
                    </div>
                )}
            </div>
            
            {betToResolve && (
              <ResolveBetModal
                isOpen={!!betToResolve}
                onClose={() => setBetToResolve(null)}
                onConfirm={handleResolveConfirm}
                transactions={betToResolve}
              />
            )}

            {betToCancel && (
                <CancelConfirmationModal
                    isOpen={!!betToCancel}
                    onClose={() => setBetToCancel(null)}
                    onConfirm={handleCancelConfirm}
                    transactions={betToCancel}
                />
            )}
        </>
    );
};