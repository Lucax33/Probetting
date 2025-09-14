import React, { useState, useMemo, useEffect } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from './IconComponents';

interface CalendarViewProps {
  dailyStats: Record<string, { profitLoss: number }>;
  selectedDate: Date | null;
  onDateSelect: (date: Date | null) => void;
  onMonthSelect: (date: Date) => void;
  initialViewDate?: Date | null;
}

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { 
        style: 'currency', 
        currency: 'BRL',
    }).format(value);
};

const formatMonthlyProfit = (value: number) => {
    const formatted = formatCurrency(value);
    return `${value >= 0 ? '+' : ''}${formatted}`;
}

const formatCellProfit = (value: number): string => {
    const absValue = Math.abs(value);
    if (absValue >= 1000) {
        return `${(value / 1000).toFixed(1).replace('.',',').replace(/\.0$/, '')}k`;
    }
    return formatCurrency(value).replace(/\s/g, ''); // Compact format for small cells
};

const isSameDay = (d1: Date, d2: Date | null): boolean => {
    if (!d1 || !d2) return false;
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
};

export const CalendarView: React.FC<CalendarViewProps> = ({ dailyStats, selectedDate, onDateSelect, onMonthSelect, initialViewDate }) => {
    const [viewDate, setViewDate] = useState(initialViewDate || new Date());

    const handlePrevMonth = () => {
        setViewDate(current => new Date(current.getFullYear(), current.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setViewDate(current => new Date(current.getFullYear(), current.getMonth() + 1, 1));
    };

    const { calendarDays, startDayOffset, activeDays } = useMemo(() => {
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth();
        const firstDayOfMonth = new Date(year, month, 1);
        const lastDayOfMonth = new Date(year, month + 1, 0);
        const days = [];
        const active = [];
        const dayOffset = firstDayOfMonth.getDay(); // Sunday - 0

        for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
            const currentDate = new Date(year, month, i);
            const dateKey = currentDate.toISOString().split('T')[0];
            days.push(currentDate);
            if(dailyStats[dateKey] && dailyStats[dateKey].profitLoss !== 0){
                active.push(currentDate);
            }
        }
        
        return { calendarDays: days, startDayOffset: dayOffset, activeDays: active.sort((a,b) => b.getDate() - a.getDate()) };
    }, [viewDate, dailyStats]);
    
    const monthlyProfit = useMemo(() => {
        return Object.entries(dailyStats).reduce((total, [dateKey, stats]) => {
            const date = new Date(dateKey + 'T00:00:00');
            if (date.getFullYear() === viewDate.getFullYear() && date.getMonth() === viewDate.getMonth()) {
                return total + stats.profitLoss;
            }
            return total;
        }, 0);
    }, [dailyStats, viewDate]);

    const weekDays = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

    return (
        <div className="bg-surface p-4 rounded-lg border border-border-color">
            <header className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-text-primary font-montserrat capitalize">
                    {viewDate.toLocaleString('pt-BR', { month: 'long', year: 'numeric' })}
                </h2>
                <div className="flex items-center gap-1">
                    <button onClick={handlePrevMonth} aria-label="Mês anterior" className="p-2 rounded-full hover:bg-surface-accent text-text-secondary hover:text-text-primary transition">
                        <ChevronLeftIcon className="w-5 h-5" />
                    </button>
                    <button onClick={handleNextMonth} aria-label="Próximo mês" className="p-2 rounded-full hover:bg-surface-accent text-text-secondary hover:text-text-primary transition">
                        <ChevronRightIcon className="w-5 h-5" />
                    </button>
                </div>
            </header>
            
            <div className="text-right mb-4">
                <button 
                    onClick={() => onMonthSelect(viewDate)}
                    className="p-2 -m-2 rounded-lg hover:bg-surface-accent transition-colors"
                    title="Ver resumo do mês"
                >
                    <p className="text-xs text-text-secondary">Lucro do mês</p>
                    <p className={`font-bold text-lg ${monthlyProfit >= 0 ? 'text-success' : 'text-error'}`}>
                        {formatMonthlyProfit(monthlyProfit)}
                    </p>
                </button>
            </div>

            {/* Desktop Grid View */}
            <div className="hidden md:grid grid-cols-7 gap-1">
                {weekDays.map((day, i) => (
                    <div key={`${day}-${i}`} className="text-center text-xs font-semibold text-text-secondary pb-2">{day}</div>
                ))}

                {Array.from({ length: startDayOffset }).map((_, i) => <div key={`empty-${i}`} />)}

                {calendarDays.map((date) => {
                    const dateKey = date.toISOString().split('T')[0];
                    const profit = dailyStats[dateKey]?.profitLoss;
                    const isSelected = isSameDay(date, selectedDate);
                    const hasActivity = typeof profit === 'number';
                    const isPositive = hasActivity && profit > 0;
                    const isNegative = hasActivity && profit < 0;

                    let cellClasses = 'p-1 rounded-md flex flex-col justify-start items-center aspect-square transition-all duration-200 focus:outline-none focus-visible:ring-2 ring-brand-primary w-full disabled:cursor-not-allowed text-xs';
                    
                    if (hasActivity) {
                        cellClasses += ' cursor-pointer';
                        if (isPositive) cellClasses += ' bg-success/10 hover:bg-success/20';
                        else if (isNegative) cellClasses += ' bg-error/10 hover:bg-error/20';
                        else cellClasses += ' bg-surface-accent/30 hover:bg-surface-accent/50';
                    } else {
                        cellClasses += ' text-text-disabled';
                    }
                    
                    if (isSelected) {
                        cellClasses += ' ring-2 ring-brand-primary';
                    }

                    return (
                        <button
                            key={dateKey}
                            onClick={() => onDateSelect(isSelected ? null : date)}
                            className={cellClasses}
                            aria-label={`Data ${date.getDate()}, Lucro: ${hasActivity ? formatCurrency(profit) : 'Sem dados'}`}
                            aria-pressed={isSelected}
                            disabled={!hasActivity}
                        >
                            <span className={`font-medium ${hasActivity ? 'text-text-secondary' : 'text-text-disabled'}`}>{date.getDate()}</span>
                            {hasActivity && (
                                <span className={`mt-1 font-bold ${isPositive ? 'text-success' : (isNegative ? 'text-error' : 'text-text-secondary')}`}>
                                    {formatCellProfit(profit!)}
                                </span>
                             )}
                        </button>
                    );
                })}
            </div>

             {/* Mobile List View */}
             <div className="md:hidden space-y-2">
                {activeDays.length > 0 ? (
                    activeDays.map(date => {
                        const dateKey = date.toISOString().split('T')[0];
                        const profit = dailyStats[dateKey]?.profitLoss;
                        const isSelected = isSameDay(date, selectedDate);
                        const isPositive = profit! > 0;
                        const isNegative = profit! < 0;

                        return (
                            <button 
                                key={dateKey} 
                                onClick={() => onDateSelect(isSelected ? null : date)}
                                className={`w-full flex justify-between items-center p-3 rounded-lg transition-colors ${isSelected ? 'ring-2 ring-brand-primary bg-surface-accent' : (isPositive ? 'bg-success/10' : (isNegative ? 'bg-error/10' : 'bg-surface-accent/30'))}`}
                            >
                                <div>
                                    <p className="font-bold text-text-primary capitalize">{date.toLocaleDateString('pt-BR', { weekday: 'long' })}</p>
                                    <p className="text-sm text-text-secondary">{date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}</p>
                                </div>
                                <p className={`font-bold text-lg ${isPositive ? 'text-success' : (isNegative ? 'text-error' : 'text-text-secondary')}`}>{formatCurrency(profit!)}</p>
                            </button>
                        );
                    })
                ) : (
                    <p className="text-center text-sm text-text-secondary py-8">
                        Nenhuma atividade registrada neste mês.
                    </p>
                )}
            </div>
        </div>
    );
};