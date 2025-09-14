
import React from 'react';
// FIX: Corrected import path for types.
import { BookmakerStats } from '../types';
import { CircleStackIcon, ScaleIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon, BanknotesIcon, BuildingLibraryIcon } from './IconComponents';
import { EmptyState } from './EmptyState';

interface BookmakerBalancesProps {
  stats: BookmakerStats[];
}

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

const StatRow: React.FC<{ icon: React.ReactNode; label: string; value: string; valueClass?: string }> = ({ icon, label, value, valueClass = '' }) => (
    <div className="flex items-center justify-between py-2">
        <div className="flex items-center gap-3 text-text-secondary">
            {icon}
            <span className="text-sm">{label}</span>
        </div>
        <span className={`font-mono font-semibold text-sm text-text-primary ${valueClass}`}>{value}</span>
    </div>
);

const BookmakerStatItem: React.FC<{ stat: BookmakerStats }> = React.memo(({ stat }) => {
    const { name, balance, initialDeposit, profitLoss } = stat;
    return (
        <li className="p-4 bg-surface-accent/40 rounded-lg border border-border-color/70 transition-all duration-300 hover:border-brand-primary/50 hover:bg-surface-accent group">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-1.5 bg-brand-primary/10 rounded-md transition-transform duration-300 group-hover:scale-110">
                    <CircleStackIcon className="w-6 h-6 text-brand-primary" />
                </div>
                <span className="font-bold text-lg text-text-primary">{name}</span>
            </div>
            <div className="divide-y divide-border-color/50">
                <StatRow 
                    icon={<BanknotesIcon className="w-4 h-4"/>}
                    label="Banca Ativa"
                    value={formatCurrency(balance)}
                />
                 <StatRow 
                    icon={profitLoss >= 0 ? <ArrowTrendingUpIcon className="w-4 h-4 text-success"/> : <ArrowTrendingDownIcon className="w-4 h-4 text-error"/>}
                    label="Lucro / Prejuízo"
                    value={formatCurrency(profitLoss)}
                    valueClass={profitLoss >= 0 ? 'text-success' : 'text-error'}
                />
            </div>
        </li>
    );
});

export const BookmakerBalances: React.FC<BookmakerBalancesProps> = ({ stats }) => {
    if (stats.length === 0) {
        return (
            <div className="bg-surface p-6 rounded-lg border border-border-color flex flex-col justify-center min-h-[300px]">
                <EmptyState
                    Icon={BuildingLibraryIcon}
                    title="Sem Dados de Casas de Apostas"
                    message="Adicione transações com casas de apostas para ver o desempenho aqui."
                />
            </div>
        );
    }

    return (
        <div className="bg-surface p-4 sm:p-6 rounded-lg border border-border-color">
            <h2 className="text-xl font-bold mb-4 text-text-primary font-montserrat px-2">Desempenho por Casa</h2>
            <ul className="space-y-3">
                {stats.map((stat) => (
                    <BookmakerStatItem key={stat.name} stat={stat} />
                ))}
            </ul>
        </div>
    );
};