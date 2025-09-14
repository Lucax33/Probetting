
import React from 'react';
// FIX: Corrected import path for types.
import { Transaction, TransactionType } from '../types';
import { ChevronLeftIcon, ChevronRightIcon } from './IconComponents';

interface DataTableProps {
    data: Transaction[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalItems: number;
    };
    onPageChange: (page: number) => void;
}

const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

const typeLabel: Record<TransactionType, string> = {
    [TransactionType.DEPOSIT]: 'Depósito',
    [TransactionType.WITHDRAWAL]: 'Mover p/ Saque',
    [TransactionType.WIN]: 'Vitória',
    [TransactionType.LOSS]: 'Derrota',
    [TransactionType.OPEN]: 'Aberta',
    [TransactionType.CASHOUT]: 'Saque Final',
};

const TransactionCard: React.FC<{ transaction: Transaction }> = ({ transaction: t }) => {
    return (
        <div className="bg-surface-accent/40 border border-border-color rounded-lg p-3 space-y-2">
            <div className="flex justify-between items-start">
                <div>
                    <p className="font-semibold text-sm text-text-primary">{typeLabel[t.type]}</p>
                    <p className="text-xs text-text-secondary mt-0.5">{new Date(t.date).toLocaleString('pt-BR')}</p>
                </div>
                <p className="font-mono font-bold text-base text-text-primary">{formatCurrency(t.amount)}</p>
            </div>
            
            <p className="text-text-primary text-sm pt-2">{t.description || 'Transação sem descrição'}</p>

            {(t.sport || t.eventTeams || t.strategy) && (
                <div className="text-xs text-text-secondary pt-2 border-t border-border-color/50 space-y-1">
                    {t.sport && t.eventTeams && <p><span className="font-semibold">{t.sport}</span> &bull; {t.eventTeams}</p>}
                    {t.strategy && <p><span className="font-semibold">Estratégia:</span> {t.strategy}</p>}
                </div>
            )}
            
            {t.bookmaker && (
                <div className="text-xs text-text-secondary pt-2 border-t border-border-color/50">
                    Casa: <span className="font-semibold text-text-primary">{t.bookmaker}</span>
                </div>
            )}
        </div>
    );
};

export const DataTable: React.FC<DataTableProps> = ({ data, pagination, onPageChange }) => {
    const { currentPage, totalPages, totalItems } = pagination;
    
    const canGoPrevious = currentPage > 1;
    const canGoNext = currentPage < totalPages;

    return (
        <div className="bg-surface rounded-lg border border-border-color overflow-hidden">
            {/* Desktop View */}
            <div className="overflow-x-auto custom-scrollbar hidden md:block">
                <table className="w-full text-left text-sm">
                    <thead className="border-b-2 border-border-color text-xs text-text-secondary uppercase tracking-wider font-montserrat">
                        <tr>
                            <th className="p-3 font-semibold">Data</th>
                            <th className="p-3 font-semibold">Tipo</th>
                            <th className="p-3 font-semibold">Descrição</th>
                            <th className="p-3 font-semibold">Casa</th>
                            <th className="p-3 font-semibold text-right">Valor (R$)</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border-color/50">
                        {data.map(t => (
                            <tr key={t.id} className="hover:bg-surface-accent transition-colors">
                                <td className="p-3 whitespace-nowrap text-text-secondary">{new Date(t.date).toLocaleString('pt-BR')}</td>
                                <td className="p-3 whitespace-nowrap"><span className="font-semibold text-text-primary">{typeLabel[t.type]}</span></td>
                                <td className="p-3 align-top">
                                    <p className="text-text-primary font-medium">{t.description || '-'}</p>
                                    {(t.sport || t.eventTeams || t.strategy) && (
                                        <div className="text-xs text-text-secondary mt-1 flex flex-wrap items-center gap-x-2">
                                            {t.sport && <span className="font-semibold">{t.sport}</span>}
                                            {t.eventTeams && <span>&bull; {t.eventTeams}</span>}
                                            {t.strategy && <span className="block w-full mt-1"><span className="font-semibold">Estratégia:</span> {t.strategy}</span>}
                                        </div>
                                    )}
                                </td>
                                <td className="p-3 whitespace-nowrap text-text-primary">{t.bookmaker || '-'}</td>
                                <td className="p-3 whitespace-nowrap text-right font-mono">{formatCurrency(t.amount)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            {/* Mobile View */}
            <div className="block md:hidden space-y-3 p-3">
                {data.map(t => (
                    <TransactionCard key={t.id} transaction={t} />
                ))}
            </div>
            
            {/* Pagination Controls */}
            <div className="flex items-center justify-between p-3 border-t border-border-color text-xs text-text-secondary">
                <p>
                    Mostrando <span className="font-semibold text-text-primary">{data.length}</span> de <span className="font-semibold text-text-primary">{totalItems}</span> resultados
                </p>
                <div className="flex items-center gap-2">
                    <button onClick={() => onPageChange(currentPage - 1)} disabled={!canGoPrevious} className="p-2 rounded-md hover:bg-surface-accent disabled:opacity-50 disabled:cursor-not-allowed transition">
                        <ChevronLeftIcon className="w-4 h-4" />
                    </button>
                    <span>Página <span className="font-semibold text-text-primary">{currentPage}</span> de <span className="font-semibold text-text-primary">{totalPages}</span></span>
                    <button onClick={() => onPageChange(currentPage + 1)} disabled={!canGoNext} className="p-2 rounded-md hover:bg-surface-accent disabled:opacity-50 disabled:cursor-not-allowed transition">
                        <ChevronRightIcon className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};