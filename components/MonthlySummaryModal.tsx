import React from 'react';
import { MonthlySummaryStats } from '../hooks/useBankroll';
import {
  XMarkIcon,
  BanknotesIcon,
  SparklesIcon,
  ArrowTrendingUpIcon,
  ScaleIcon,
  ChartPieIcon,
  TrophyIcon,
} from './IconComponents';
import { useModalBehavior } from '../hooks/useModalBehavior';

interface MonthlySummaryModalProps {
  stats: MonthlySummaryStats;
  onClose: () => void;
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

const HighlightStat: React.FC<{ title: string; value: string; icon: React.ReactNode; colorClass?: string }> = ({ title, value, icon, colorClass = 'text-brand-primary' }) => (
    <div className="bg-white/5 p-4 rounded-lg border border-glass-edge flex items-start gap-4">
        <div className={`mt-1 flex-shrink-0 p-2 bg-white/5 rounded-md ${colorClass}`}>
            {icon}
        </div>
        <div>
            <p className="text-sm text-text-secondary">{title}</p>
            <p className="text-2xl font-bold text-text-primary">{value}</p>
        </div>
    </div>
);

export const MonthlySummaryModal: React.FC<MonthlySummaryModalProps> = ({ stats, onClose }) => {
  const modalRef = useModalBehavior<HTMLDivElement>(!!stats, onClose);

  if (!stats) {
    onClose();
    return null;
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 flex justify-center items-start p-4 animate-fade-in overflow-y-auto"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        ref={modalRef}
        className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-2xl shadow-2xl w-full max-w-2xl relative border border-glass-edge my-8 flex flex-col animate-fade-in-up"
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
            <h2 className="text-2xl font-bold mb-1 text-text-primary">Resumo Mensal</h2>
            <p className="text-brand-secondary font-semibold mb-6 capitalize">
                {stats.date.toLocaleDateString('pt-BR', { year: 'numeric', month: 'long' })}
            </p>
        </div>

        <div className="overflow-y-auto pr-2 -mr-2 flex-grow custom-scrollbar">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <HighlightStat title="Lucro do Mês" value={formatCurrency(stats.lucroDoMes)} icon={<ArrowTrendingUpIcon className="w-6 h-6" />} colorClass={stats.lucroDoMes >= 0 ? "text-positive" : "text-negative"}/>
                <HighlightStat title="ROI do Mês" value={`${stats.roiDoMes.toFixed(2)}%`} icon={<ChartPieIcon className="w-6 h-6" />} colorClass={stats.roiDoMes >= 0 ? "text-positive" : "text-negative"}/>
                <HighlightStat title="Operações" value={String(stats.totalOperacoes)} icon={<SparklesIcon className="w-6 h-6" />} />
                <HighlightStat title="Total Apostado" value={formatCurrency(stats.totalApostado)} icon={<BanknotesIcon className="w-6 h-6" />} colorClass="text-text-secondary"/>
                <HighlightStat title="Taxa de Vitória" value={`${stats.winRate.toFixed(1)}%`} icon={<TrophyIcon className="w-6 h-6" />} colorClass="text-yellow-400" />
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 p-3 rounded-lg border border-glass-edge text-center">
                        <p className="text-xs text-text-secondary">Vitórias</p>
                        <p className="font-bold text-lg text-positive">{stats.totalWins}</p>
                    </div>
                     <div className="bg-white/5 p-3 rounded-lg border border-glass-edge text-center">
                        <p className="text-xs text-text-secondary">Derrotas</p>
                        <p className="font-bold text-lg text-negative">{stats.totalLosses}</p>
                    </div>
                </div>
                <HighlightStat title="Saldo Inicial do Mês" value={formatCurrency(stats.stakeInicialDoMes)} icon={<BanknotesIcon className="w-6 h-6" />} colorClass="text-text-secondary" />
                <HighlightStat title="Saldo Final do Mês" value={formatCurrency(stats.saldoFinalDoMes)} icon={<ScaleIcon className="w-6 h-6" />} colorClass="text-text-primary" />
            </div>
        </div>
      </div>
    </div>
  );
};