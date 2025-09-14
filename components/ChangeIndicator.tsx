import React from 'react';
import { ArrowTrendingUpIcon, ArrowTrendingDownIcon } from './IconComponents';

interface ChangeIndicatorProps {
  currentOdd: string;
  previousOdd: string;
  profitVariation?: number;
  stake?: number;
}

const formatCurrency = (value: number) => {
    const sign = value >= 0 ? '+' : '-';
    return `${sign} ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Math.abs(value))}`;
};

export const ChangeIndicator: React.FC<ChangeIndicatorProps> = ({ currentOdd, previousOdd, profitVariation, stake }) => {
    const current = parseFloat(currentOdd.replace(',', '.'));
    const previous = parseFloat(previousOdd.replace(',', '.'));

    // Mode 1: No change or invalid data
    if (isNaN(current) || isNaN(previous) || current === previous || (profitVariation === undefined && stake === undefined)) {
        return (
            <div className="text-center p-3 rounded-lg bg-slate-800/50 border border-transparent">
                <span className="text-sm text-text-secondary">Preencha as odds para ver o impacto no lucro.</span>
            </div>
        );
    }
    
    let variation: number;
    let label: string;
    
    // Mode 2: Calculating potential profit variation for a single open bet
    if (stake !== undefined) {
        variation = stake * (current - previous);
        label = "Variação de Lucro Potencial";
    } 
    // Mode 3: Displaying total profit impact for a new surebet operation
    else if (profitVariation !== undefined) {
        variation = profitVariation;
        label = "Impacto no Lucro Total";
    } 
    // Fallback if props are misused
    else {
        return null;
    }

    const isPositive = variation > 0;
    const isNegative = variation < 0;

    return (
        <div className={`p-3 rounded-lg border text-center transition-colors ${isPositive ? 'bg-positive/10 border-positive/30' : (isNegative ? 'bg-negative/10 border-negative/30' : 'bg-slate-800/50 border-transparent')}`}>
            <div className="flex flex-col items-center justify-center">
                <div className={`flex items-center gap-1.5 ${isPositive ? 'text-positive' : 'text-negative'}`}>
                    {isPositive ? <ArrowTrendingUpIcon className="w-6 h-6" /> : <ArrowTrendingDownIcon className="w-6 h-6" />}
                    <span className="font-bold text-2xl font-mono">
                        {formatCurrency(variation)}
                    </span>
                </div>
                <span className="text-xs font-semibold text-text-secondary mt-1">{label}</span>
            </div>
        </div>
    );
};
