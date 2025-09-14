import React, { useState, useMemo } from 'react';
import { ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell } from 'recharts';
import { EmptyState } from './EmptyState.tsx';
import { ChartPieIcon, CalendarDaysIcon } from './IconComponents.tsx';

interface SimplePerformanceChartProps {
    dailyStats: Record<string, { profitLoss: number; totalBets: number }>;
}

type TimeRange = '7d' | '30d' | 'all';

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        const profit = payload.find((p: any) => p.dataKey === 'profit');
        const bets = payload.find((p: any) => p.dataKey === 'bets');

        return (
            <div className="bg-surface p-3 rounded-lg border border-border-color shadow-lg text-sm">
                <p className="font-semibold text-text-secondary">{new Date(label + 'T00:00:00').toLocaleDateString('pt-BR')}</p>
                {profit && <p className="font-bold" style={{ color: profit.color }}>
                    {`Lucro/Prejuízo: ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(profit.value)}`}
                </p>}
                {bets && <p className="font-semibold text-info">
                    {`Total de Apostas: ${bets.value}`}
                </p>}
            </div>
        );
    }
    return null;
};

const TimeRangeFilter: React.FC<{ selected: TimeRange; onSelect: (range: TimeRange) => void }> = ({ selected, onSelect }) => {
    const ranges: { value: TimeRange; label: string }[] = [
        { value: '7d', label: '7 Dias' },
        { value: '30d', label: '30 Dias' },
        { value: 'all', label: 'Tudo' },
    ];
    return (
        <div className="flex items-center gap-2 bg-surface p-1 rounded-lg border border-border-color">
            {ranges.map(range => (
                <button
                    key={range.value}
                    onClick={() => onSelect(range.value)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition ${selected === range.value ? 'bg-brand-primary text-probetting-dark' : 'text-text-secondary hover:bg-surface-accent'}`}
                >
                    {range.label}
                </button>
            ))}
        </div>
    );
};

export const SimplePerformanceChart: React.FC<SimplePerformanceChartProps> = ({ dailyStats }) => {
    const [timeRange, setTimeRange] = useState<TimeRange>('30d');

    const chartData = useMemo(() => {
        let dataPoints = Object.entries(dailyStats).map(([date, stats]) => ({
            date,
            profit: stats.profitLoss,
            bets: stats.totalBets,
        })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        if (timeRange === 'all') return dataPoints;
        
        const days = timeRange === '7d' ? 7 : 30;
        return dataPoints.slice(-days);

    }, [dailyStats, timeRange]);

    const hasData = chartData.some(d => d.profit !== 0 || d.bets > 0);

    if (!hasData) {
        return (
             <div className="bg-surface p-6 rounded-lg shadow-lg border border-border-color mt-6">
                <EmptyState
                    Icon={ChartPieIcon}
                    title="Gráfico de Performance Indisponível"
                    message="Adicione apostas para visualizar seu desempenho diário aqui."
                />
            </div>
        )
    }
  
    return (
        <div className="bg-surface p-4 sm:p-6 rounded-lg border border-border-color mt-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-brand-primary/10 rounded-xl">
                        <ChartPieIcon className="w-6 h-6 text-brand-primary" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-text-primary font-montserrat">Performance Diária</h2>
                        <p className="text-sm text-text-secondary">Lucro e volume de apostas ao longo do tempo.</p>
                    </div>
                </div>
                <TimeRangeFilter selected={timeRange} onSelect={setTimeRange} />
            </div>

            <div style={{ width: '100%', height: 350 }}>
                <ResponsiveContainer>
                    <ComposedChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#333333" />
                        <XAxis dataKey="date" tickFormatter={(tick) => new Date(tick + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} tick={{ fill: '#9E9E9E', fontSize: 12 }} />
                        <YAxis yAxisId="left" tickFormatter={(tick) => `R$${tick}`} tick={{ fill: '#9E9E9E', fontSize: 12 }} />
                        <YAxis yAxisId="right" orientation="right" tick={{ fill: '#9E9E9E', fontSize: 12 }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend wrapperStyle={{fontSize: "14px", paddingTop: '10px' }}/>
                        <Bar yAxisId="left" dataKey="profit" name="Lucro/Prejuízo">
                             {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.profit >= 0 ? 'rgba(0, 229, 95, 0.6)' : 'rgba(244, 67, 54, 0.6)'} />
                            ))}
                        </Bar>
                        <Line yAxisId="right" type="monotone" dataKey="bets" name="Nº de Apostas" stroke="#2196F3" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 7 }} />
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};