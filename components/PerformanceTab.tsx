import React, { useState, useMemo } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar, Cell } from 'recharts';
import { EmptyState } from './EmptyState';
import { ChartPieIcon, FunnelIcon, CalendarDaysIcon } from './IconComponents';

interface PerformanceTabProps {
    profitAndLossData: { date: Date; profitLoss: number }[];
    profitLossByBookmaker: { 
        data: ({ date: Date } & Record<string, number>)[]; 
        bookmakers: string[]; 
    };
    dailyStats: Record<string, { profitLoss: number }>;
    dailyPlByBookmaker: Record<string, Record<string, number>>;
}

type TimeRange = '7d' | '30d' | '90d' | 'all';

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-surface p-3 rounded-lg border border-border-color shadow-lg">
                <p className="text-sm text-text-secondary font-semibold">{new Date(label).toLocaleDateString('pt-BR')}</p>
                <p className="text-base font-bold text-brand-primary">
                    {`Lucro/Prejuízo: ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(payload[0].value)}`}
                </p>
            </div>
        );
    }
    return null;
};

const TimeRangeFilter: React.FC<{ selected: TimeRange; onSelect: (range: TimeRange) => void }> = ({ selected, onSelect }) => {
    const ranges: { value: TimeRange; label: string }[] = [
        { value: '7d', label: '7D' },
        { value: '30d', label: '30D' },
        { value: '90d', label: '90D' },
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

export const PerformanceTab: React.FC<PerformanceTabProps> = ({ profitAndLossData, profitLossByBookmaker, dailyStats, dailyPlByBookmaker }) => {
    const [timeRange, setTimeRange] = useState<TimeRange>('all');

    const filteredData = useMemo(() => {
        if (timeRange === 'all') return { pnl: profitAndLossData, daily: dailyStats };
        
        const now = new Date();
        const days = { '7d': 7, '30d': 30, '90d': 90 }[timeRange];
        const startDate = new Date(now.setDate(now.getDate() - days));

        const filteredPnl = profitAndLossData.filter(d => d.date >= startDate);
        const filteredDaily: Record<string, { profitLoss: number }> = {};
        Object.entries(dailyStats).forEach(([dateStr, data]) => {
            if (new Date(dateStr) >= startDate) {
                filteredDaily[dateStr] = data;
            }
        });
        
        return { pnl: filteredPnl, daily: filteredDaily };
    }, [timeRange, profitAndLossData, dailyStats]);

    const monthlyPnlData = useMemo(() => {
        const months: Record<string, { month: string; profit: number }> = {};
        Object.entries(filteredData.daily).forEach(([dateStr, data]) => {
            const date = new Date(dateStr + 'T00:00:00');
            const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
            if (!months[monthKey]) {
                months[monthKey] = {
                    month: date.toLocaleString('pt-BR', { month: 'short', year: '2-digit' }),
                    profit: 0,
                };
            }
            months[monthKey].profit += data.profitLoss;
        });
        return Object.values(months);
    }, [filteredData.daily]);

    const bookmakerPnlData = useMemo(() => {
        const totals: Record<string, number> = {};
        profitLossByBookmaker.bookmakers.forEach(b => totals[b] = 0);

        Object.entries(dailyPlByBookmaker).forEach(([dateStr, bookmakerPls]) => {
            const date = new Date(dateStr + 'T00:00:00');
            if (timeRange !== 'all') {
                const now = new Date();
                const days = { '7d': 7, '30d': 30, '90d': 90 }[timeRange];
                const startDate = new Date(new Date().setDate(now.getDate() - days));
                if (date < startDate) return;
            }

            Object.entries(bookmakerPls).forEach(([bookmaker, profit]) => {
                if (totals[bookmaker] !== undefined) {
                    totals[bookmaker] += profit;
                }
            });
        });
        
        return Object.entries(totals)
            .map(([name, profit]) => ({ name, profit }))
            .sort((a, b) => a.profit - b.profit);

    }, [profitLossByBookmaker, dailyPlByBookmaker, timeRange]);


    const hasData = profitAndLossData.length > 0;

    if (!hasData) {
        return (
            <div className="bg-surface p-6 rounded-lg shadow-lg border border-border-color">
                <EmptyState
                    Icon={ChartPieIcon}
                    title="Análise de Performance Indisponível"
                    message="Adicione transações de vitória ou derrota para ativar esta análise detalhada."
                />
            </div>
        );
    }
  
    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 p-4 bg-surface rounded-lg border border-border-color">
                <div className="flex items-center gap-3">
                    <CalendarDaysIcon className="w-5 h-5 text-text-secondary"/>
                    <h3 className="font-semibold text-text-primary">Período da Análise</h3>
                </div>
                <TimeRangeFilter selected={timeRange} onSelect={setTimeRange} />
            </div>

            <div className="bg-surface p-4 sm:p-6 rounded-lg border border-border-color">
                <h3 className="text-lg font-bold text-text-primary mb-4 font-montserrat">Evolução da Banca (Lucro/Prejuízo)</h3>
                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                        <LineChart data={filteredData.pnl} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#333333" />
                            <XAxis dataKey="date" tickFormatter={(tick) => new Date(tick).toLocaleDateString('pt-BR')} tick={{ fill: '#9E9E9E', fontSize: 12 }} />
                            <YAxis tickFormatter={(tick) => `R$${tick}`} tick={{ fill: '#9E9E9E', fontSize: 12 }} />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend wrapperStyle={{fontSize: "14px"}}/>
                            <Line type="monotone" dataKey="profitLoss" name="Lucro Acumulado" stroke="#00E55F" strokeWidth={2} dot={{ r: 2 }} activeDot={{ r: 6 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-surface p-4 sm:p-6 rounded-lg border border-border-color">
                    <h3 className="text-lg font-bold text-text-primary mb-4 font-montserrat">Lucro Mensal</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                           <BarChart data={monthlyPnlData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333333" />
                                <XAxis dataKey="month" tick={{ fill: '#9E9E9E', fontSize: 12 }} />
                                <YAxis tickFormatter={(tick) => `R$${tick}`} tick={{ fill: '#9E9E9E', fontSize: 12 }} />
                                <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{backgroundColor: '#1A1A1A', border: '1px solid #333333', borderRadius: '8px'}}/>
                                <Bar dataKey="profit" name="Lucro">
                                    {monthlyPnlData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.profit >= 0 ? '#00E55F' : '#F44336'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div className="bg-surface p-4 sm:p-6 rounded-lg border border-border-color">
                    <h3 className="text-lg font-bold text-text-primary mb-4 font-montserrat">Desempenho por Casa</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <BarChart data={bookmakerPnlData} layout="vertical" margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333333" />
                                <XAxis type="number" tickFormatter={(tick) => `R$${tick}`} tick={{ fill: '#9E9E9E', fontSize: 12 }} />
                                <YAxis type="category" dataKey="name" width={80} tick={{ fill: '#9E9E9E', fontSize: 12 }} />
                                <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{backgroundColor: '#1A1A1A', border: '1px solid #333333', borderRadius: '8px'}}/>
                                <Bar dataKey="profit" name="Lucro">
                                    {bookmakerPnlData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.profit >= 0 ? '#00E55F' : '#F44336'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};