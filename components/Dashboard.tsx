
import React from 'react';
// FIX: Corrected import path for types.
import { GlobalBankrollStats } from '../types';
import { ArrowTrendingUpIcon, ChartPieIcon, TrophyIcon, SparklesIcon } from './IconComponents';

interface DashboardProps {
  stats: GlobalBankrollStats;
}

const StatCard: React.FC<{ title: string; value: string; change: string; icon: React.ReactNode; positive: boolean }> = ({ title, value, change, icon, positive }) => (
    <div className="bg-surface p-5 rounded-lg border border-border-color flex-1">
        <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-text-secondary font-semibold font-montserrat">{title}</p>
            <div className={`flex items-center text-xs font-bold ${positive ? 'text-success' : 'text-error'}`}>
                <ArrowTrendingUpIcon className={`w-4 h-4 mr-1 ${!positive && 'transform rotate-180'}`} />
                <span>{change}</span>
            </div>
        </div>
        <div className="flex items-center gap-4">
            <div className="p-2 bg-surface-accent rounded-md text-success">
                {icon}
            </div>
            <p className="text-3xl font-bold text-text-primary font-montserrat">{value}</p>
        </div>
    </div>
);

export const Dashboard: React.FC<DashboardProps> = ({ stats }) => {
  const { totalProfitLoss, roi, winRate, totalWins, totalLosses } = stats;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  }
  
  const totalOperations = totalWins + totalLosses;

  return (
    <div className="flex flex-col md:flex-row gap-6">
      <StatCard 
        title="Lucro Total R$" 
        value={formatCurrency(totalProfitLoss)} 
        change={`+18,5%`} // Mock change data as it's not in stats
        icon={<ArrowTrendingUpIcon className="w-6 h-6"/>}
        positive={totalProfitLoss >= 0}
      />
      <StatCard 
        title="ROI Médio" 
        value={`${roi.toFixed(1)}%`}
        change={`+2,3%`} // Mock change data
        icon={<ChartPieIcon className="w-6 h-6"/>}
        positive={roi >= 0}
      />
      <StatCard 
        title="Taxa de Sucesso" 
        value={`${winRate.toFixed(1)}%`}
        change={`+1,5%`} // Mock change data
        icon={<TrophyIcon className="w-6 h-6"/>}
        positive={true}
      />
      <StatCard 
        title="Total de Operações" 
        value={String(totalOperations)}
        change={`+12%`} // Mock change data
        icon={<SparklesIcon className="w-6 h-6"/>}
        positive={true}
      />
    </div>
  );
};