
import React from 'react';
import { Transaction, TransactionType } from '../types';
import { EmptyState } from './EmptyState';
import { ArchiveBoxIcon, TrashIcon, PencilSquareIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon } from './IconComponents';

interface RecentSurebetsProps {
  surebets: Transaction[][];
  onEdit: (legs: Transaction[]) => void;
  onDelete: (legs: Transaction[]) => void;
}

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

const SurebetCard: React.FC<{ legs: Transaction[]; onEdit: () => void; onDelete: () => void; }> = ({ legs, onEdit, onDelete }) => {
    const totalStake = legs.reduce((sum, leg) => sum + leg.amount, 0);
    const winLeg = legs.find(leg => leg.type === TransactionType.WIN);
    const profit = winLeg ? (winLeg.amount * (winLeg.odds || 1)) - totalStake : -totalStake;
    const roi = totalStake > 0 ? (profit / totalStake) * 100 : 0;
    const isWin = profit >= 0;
    const bookmakers = legs.map(l => l.bookmaker).filter(Boolean);
    const title = legs[0].description?.replace(/\s\(Leg \d+\)/, '') || `Surebet: ${[...new Set(bookmakers)].join(' vs ')}`;

    return (
        <div className="bg-surface p-3 rounded-lg border border-border-color/70 space-y-2 group">
            <div className="flex justify-between items-start">
                <div>
                    <p className="font-semibold text-text-primary text-sm">{title}</p>
                    <p className="text-xs text-text-secondary">{new Date(legs[0].date).toLocaleDateString('pt-BR')}</p>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={onEdit} className="p-1.5 bg-info/10 text-info rounded-md transition hover:bg-info/20" title="Editar Aposta"><PencilSquareIcon className="w-5 h-5" /></button>
                    <button onClick={onDelete} className="p-1.5 bg-error/10 text-error rounded-md transition hover:bg-error/20" title="Excluir Surebet"><TrashIcon className="w-5 h-5" /></button>
                </div>
            </div>
            <div className="flex justify-between items-center text-sm pt-2 border-t border-border-color/50">
                <div className="flex items-center gap-2">
                    {isWin ? <ArrowTrendingUpIcon className="w-4 h-4 text-success" /> : <ArrowTrendingDownIcon className="w-4 h-4 text-error" />}
                    <span className="text-text-secondary">ROI: <span className={`font-bold ${isWin ? 'text-success' : 'text-error'}`}>{roi.toFixed(2)}%</span></span>
                </div>
                <span className={`font-mono font-bold ${isWin ? 'text-success' : 'text-error'}`}>{formatCurrency(profit)}</span>
            </div>
        </div>
    );
};


export const RecentSurebets: React.FC<RecentSurebetsProps> = ({ surebets, onEdit, onDelete }) => {
    return (
        <div className="bg-surface p-4 sm:p-6 rounded-lg border border-border-color">
             <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-brand-primary/10 rounded-xl">
                    <ArchiveBoxIcon className="w-6 h-6 text-brand-primary" />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-text-primary font-montserrat">Surebets Resolvidas Recentes</h2>
                    <p className="text-sm text-text-secondary">Histórico das últimas operações de arbitragem concluídas.</p>
                </div>
            </div>

            {surebets.length === 0 ? (
                <EmptyState
                    Icon={ArchiveBoxIcon}
                    title="Nenhuma Surebet Resolvida"
                    message="Quando você resolver uma aposta em aberto do tipo surebet, ela aparecerá aqui."
                />
            ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar pr-2">
                    {surebets.map(legs => (
                        <SurebetCard key={legs[0].surebetId} legs={legs} onEdit={() => onEdit(legs)} onDelete={() => onDelete(legs)} />
                    ))}
                </div>
            )}
        </div>
    );
}
