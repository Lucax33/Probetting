
import React, { useState } from 'react';
// FIX: Corrected import path for types.
import { Transaction, TransactionType } from '../types';
import { useDataFilter } from '../hooks/useDataFilter';
import { DataTable } from './DataTable';
import { EmptyState } from './EmptyState';
import { FunnelIcon, ArchiveBoxIcon } from './IconComponents';

interface HistoricalDataTabProps {
    transactions: Transaction[];
}

const FilterSection: React.FC<{
    filters: ReturnType<typeof useDataFilter>['filters'];
    setters: Omit<ReturnType<typeof useDataFilter>, 'filteredTransactions' | 'summary' | 'filters' | 'pagination'>;
}> = ({ filters, setters }) => {

    const handleTypeChange = (type: TransactionType) => {
        const newTypes = filters.types.includes(type)
            ? filters.types.filter(t => t !== type)
            : [...filters.types, type];
        setters.setTypes(newTypes);
    };

    const handleBookmakerChange = (bookmaker: string) => {
        const newBookmakers = filters.bookmakers.includes(bookmaker)
            ? filters.bookmakers.filter(b => b !== bookmaker)
            : [...filters.bookmakers, bookmaker];
        setters.setBookmakers(newBookmakers);
    };
    
    const DatePresetButton: React.FC<{ label: string, onClick: () => void, isActive: boolean }> = ({ label, onClick, isActive }) => (
        <button 
            onClick={onClick}
            className={`px-3 py-1 text-xs rounded-md font-semibold transition ${isActive ? 'bg-brand-primary text-probetting-dark' : 'bg-surface-accent/60 hover:bg-surface-accent'}`}
        >
            {label}
        </button>
    );

    return (
        <div className="p-4 bg-surface rounded-lg border border-border-color space-y-4">
            <h3 className="font-bold text-lg text-text-primary font-montserrat flex items-center gap-2"><FunnelIcon className="w-5 h-5"/>Filtros</h3>

            {/* Date Range */}
            <div>
                <label className="text-sm font-semibold text-text-secondary">Período</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                    <input type="date" value={filters.dateRange.start} onChange={e => setters.setDateRange({ ...filters.dateRange, start: e.target.value })} className="bg-surface-accent border border-border-color rounded-md p-2 text-sm w-full"/>
                    <input type="date" value={filters.dateRange.end} onChange={e => setters.setDateRange({ ...filters.dateRange, end: e.target.value })} className="bg-surface-accent border border-border-color rounded-md p-2 text-sm w-full"/>
                </div>
            </div>

            {/* Transaction Types */}
            <div>
                <label className="text-sm font-semibold text-text-secondary">Tipo de Operação</label>
                <div className="flex flex-wrap gap-2 mt-1">
                    {Object.values(TransactionType).map(type => (
                        <button key={type} onClick={() => handleTypeChange(type)} className={`px-2.5 py-1 text-xs rounded-full font-semibold transition border ${filters.types.includes(type) ? 'bg-brand-primary/20 border-brand-primary text-brand-primary' : 'bg-surface-accent border-border-color hover:border-text-secondary'}`}>{type}</button>
                    ))}
                </div>
            </div>

            {/* Bookmakers */}
             <div>
                <label className="text-sm font-semibold text-text-secondary">Casas de Aposta</label>
                <div className="flex flex-wrap gap-2 mt-1 max-h-24 overflow-y-auto custom-scrollbar pr-1">
                    {filters.availableBookmakers.map(bookmaker => (
                        <button key={bookmaker} onClick={() => handleBookmakerChange(bookmaker)} className={`px-2.5 py-1 text-xs rounded-full font-semibold transition border ${filters.bookmakers.includes(bookmaker) ? 'bg-brand-primary/20 border-brand-primary text-brand-primary' : 'bg-surface-accent border-border-color hover:border-text-secondary'}`}>{bookmaker}</button>
                    ))}
                </div>
            </div>

            {/* Search */}
            <div>
                <label className="text-sm font-semibold text-text-secondary">Busca por Descrição</label>
                <input type="text" value={filters.searchTerm} onChange={e => setters.setSearchTerm(e.target.value)} placeholder="Ex: Aposta em futebol..." className="bg-surface-accent border border-border-color rounded-md p-2 text-sm w-full mt-1"/>
            </div>
            
            <button onClick={setters.resetFilters} className="w-full text-center text-sm text-text-secondary hover:text-brand-primary underline transition">Limpar todos os filtros</button>
        </div>
    );
};

const SummaryBar: React.FC<{ summary: ReturnType<typeof useDataFilter>['summary'] }> = ({ summary }) => (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
        <div className="bg-surface p-3 rounded-lg border border-border-color">
            <p className="text-xs text-text-secondary font-semibold">TRANSAÇÕES</p>
            <p className="font-bold text-xl text-text-primary">{summary.count}</p>
        </div>
        <div className="bg-surface p-3 rounded-lg border border-border-color">
            <p className="text-xs text-text-secondary font-semibold">LUCRO/PREJUÍZO</p>
            <p className={`font-bold text-xl font-mono ${summary.netProfitLoss >= 0 ? 'text-success' : 'text-error'}`}>
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.netProfitLoss)}
            </p>
        </div>
         <div className="bg-surface p-3 rounded-lg border border-border-color">
            <p className="text-xs text-text-secondary font-semibold">DEPÓSITOS</p>
            <p className="font-bold text-xl font-mono text-info">
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.totalDeposits)}
            </p>
        </div>
        <div className="bg-surface p-3 rounded-lg border border-border-color">
            <p className="text-xs text-text-secondary font-semibold">SAQUES</p>
            <p className="font-bold text-xl font-mono text-warning">
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.totalWithdrawals)}
            </p>
        </div>
    </div>
);


export const HistoricalDataTab: React.FC<HistoricalDataTabProps> = ({ transactions }) => {
    const { 
        filteredTransactions, 
        summary, 
        filters,
        pagination,
        ...setters 
    } = useDataFilter(transactions);

    const hasTransactions = transactions.length > 0;
    const hasFilteredResults = filteredTransactions.length > 0;

    if (!hasTransactions) {
        return (
            <div className="bg-surface p-6 rounded-lg shadow-lg border border-border-color">
                <EmptyState
                    Icon={ArchiveBoxIcon}
                    title="Histórico de Dados Vazio"
                    message="Seu histórico de transações aparecerá aqui. Adicione uma transação para começar a análise."
                />
            </div>
        );
    }
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
            <div className="lg:col-span-1 sticky top-[140px]">
                 <FilterSection filters={filters} setters={setters} />
            </div>
            <div className="lg:col-span-3 space-y-4">
                <SummaryBar summary={summary} />
                {hasFilteredResults ? (
                    <DataTable 
                        data={filteredTransactions}
                        pagination={pagination}
                        onPageChange={setters.setCurrentPage}
                    />
                ) : (
                    <div className="bg-surface p-6 rounded-lg border border-border-color">
                        <EmptyState
                            Icon={FunnelIcon}
                            title="Nenhum Resultado Encontrado"
                            message="Ajuste os filtros para encontrar os dados que você está procurando ou limpe todos os filtros."
                        />
                    </div>
                )}
            </div>
        </div>
    );
};