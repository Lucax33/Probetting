import React from 'react';
import { BanknotesIcon, CircleStackIcon, WalletIcon, ArrowTrendingUpIcon } from './IconComponents';

interface TotalBankrollSummaryProps {
    currentBankroll: number;
    totalInBookmakers: number;
    withdrawalBankBalance: number;
    mode?: 'arbitrage' | 'simple'; // New prop to control display logic
}

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

export const TotalBankrollSummary: React.FC<TotalBankrollSummaryProps> = ({ 
    currentBankroll, 
    totalInBookmakers, 
    withdrawalBankBalance, 
    mode = 'arbitrage' 
}) => {
    const isSimpleMode = mode === 'simple';
    const mainTitle = isSimpleMode ? "Lucro/Prejuízo Total" : "Banca Total";
    const MainIcon = isSimpleMode ? ArrowTrendingUpIcon : BanknotesIcon;
    const mainValueColor = isSimpleMode 
        ? (currentBankroll >= 0 ? 'text-success' : 'text-error') 
        : 'text-text-primary';

    return (
        <div className="bg-surface p-6 rounded-lg shadow-lg border border-border-color">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                {/* Main Metric Section */}
                <div className="text-center md:text-left">
                    <div className="flex items-center justify-center md:justify-start gap-2 text-text-secondary">
                        <MainIcon className="w-6 h-6" />
                        <h2 className="text-lg font-semibold font-montserrat">{mainTitle}</h2>
                    </div>
                    <p className={`text-4xl sm:text-5xl font-bold tracking-tight font-montserrat ${mainValueColor}`}>
                        {formatCurrency(currentBankroll)}
                    </p>
                </div>

                {/* Breakdown Section - Bookmakers */}
                <div className="text-center md:text-left border-t md:border-t-0 md:border-l border-border-color/50 pt-4 md:pt-0 md:pl-6">
                    <div className="flex items-center justify-center md:justify-start gap-2 text-sm text-text-secondary">
                        <CircleStackIcon className="w-5 h-5"/>
                        <span className="font-montserrat">Distribuído nas Casas</span>
                    </div>
                    <p className="text-2xl sm:text-3xl font-semibold text-info font-montserrat">
                        {formatCurrency(totalInBookmakers)}
                    </p>
                </div>
                
                 {/* Breakdown Section - Withdrawal Bank */}
                <div className="text-center md:text-left border-t md:border-t-0 md:border-l border-border-color/50 pt-4 md:pt-0 md:pl-6">
                    <div className="flex items-center justify-center md:justify-start gap-2 text-sm text-text-secondary">
                        <WalletIcon className="w-5 h-5"/>
                        <span className="font-montserrat">Banca de Saque</span>
                    </div>
                    <p className="text-2xl sm:text-3xl font-semibold text-brand-primary font-montserrat">
                        {formatCurrency(withdrawalBankBalance)}
                    </p>
                </div>
            </div>
        </div>
    );
};