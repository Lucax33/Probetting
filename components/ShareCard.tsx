import React, { forwardRef, useMemo } from 'react';
import { DailySummaryStats } from '../hooks/useBankroll.ts';

interface ShareCardProps {
  stats: DailySummaryStats;
}

const formatCurrency = (value: number) => {
    const isNegative = value < 0;
    const formatted = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Math.abs(value));
    return isNegative ? `-${formatted}` : `+${formatted}`;
};

const formatNumber = (value: number) => new Intl.NumberFormat('pt-BR').format(value);

const formatPercent = (value: number) => {
    const isNegative = value < 0;
    const formatted = `${Math.abs(value).toFixed(2).replace('.', ',')}%`;
    return isNegative ? `-${formatted}` : `+${formatted}`;
}

export const ShareCard = forwardRef<SVGSVGElement, ShareCardProps>(({ stats }, ref) => {
  const { date, lucroDoDia, totalOperacoes, totalApostado } = stats;

  const roiDoDia = useMemo(() => totalApostado > 0 ? (lucroDoDia / totalApostado) * 100 : 0, [lucroDoDia, totalApostado]);
  
  const formattedDate = date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  const isProfitPositive = lucroDoDia >= 0;

  return (
    <svg ref={ref} width="540" height="540" viewBox="0 0 540 540" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="cardBackground" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1a1a1a" />
                <stop offset="100%" stopColor="#0d0d0d" />
            </linearGradient>
            <style>
                {`
                    .title { font-family: 'Montserrat', sans-serif; font-weight: 700; fill: white; }
                    .subtitle { font-family: 'Roboto', sans-serif; font-weight: 400; fill: #a0a0a0; }
                    .label { font-family: 'Roboto', sans-serif; font-weight: 500; fill: #b0b0b0; font-size: 16px; }
                    .value { font-family: 'Montserrat', sans-serif; font-weight: 600; fill: white; font-size: 24px; }
                    .profit { font-size: 52px; font-weight: 800; }
                    .profit-positive { fill: #00E676; }
                    .profit-negative { fill: #FF4D4D; }
                `}
            </style>
        </defs>

        <rect width="540" height="540" rx="20" fill="url(#cardBackground)" />
        <rect width="536" height="536" x="2" y="2" rx="18" fill="none" stroke="#2c2c2c" strokeWidth="2" />

        {/* Header */}
        <text x="270" y="70" textAnchor="middle" className="title" fontSize="36">PROBETTING BRASIL</text>
        <text x="270" y="105" textAnchor="middle" className="subtitle" fontSize="20">Resumo do Dia</text>
        <text x="270" y="130" textAnchor="middle" className="subtitle" fontSize="16">{formattedDate}</text>

        {/* Main Profit */}
        <text x="270" y="240" textAnchor="middle" className="label" fontSize="20">LUCRO DO DIA</text>
        <text x="270" y="295" textAnchor="middle" className={`title profit ${isProfitPositive ? 'profit-positive' : 'profit-negative'}`}>{formatCurrency(lucroDoDia)}</text>
        
        <line x1="120" y1="360" x2="420" y2="360" stroke="#2c2c2c" strokeWidth="2" />

        {/* Stats Grid */}
        <g transform="translate(40, 400)">
            {/* ROI */}
            <text x="125" y="0" textAnchor="middle" className="label">ROI do Dia</text>
            <text x="125" y="35" textAnchor="middle" className={`value ${roiDoDia >= 0 ? 'profit-positive' : 'profit-negative'}`}>{formatPercent(roiDoDia)}</text>
            
            {/* Operações */}
            <text x="335" y="0" textAnchor="middle" className="label">Operações</text>
            <text x="335" y="35" textAnchor="middle" className="value">{formatNumber(totalOperacoes)}</text>
        </g>
        
        {/* Footer */}
        <text x="270" y="510" textAnchor="middle" className="subtitle" fontSize="14">Gerado por PROBETTING BRASIL</text>
    </svg>
  );
});