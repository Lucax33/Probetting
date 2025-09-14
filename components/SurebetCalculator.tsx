import React, { useState, useMemo } from 'react';
import { Transaction, TransactionType, BookmakerStats } from '../types.ts';
import { PREDEFINED_BOOKMAKERS } from '../constants.ts';
import { PlusIcon, SparklesIcon, XMarkIcon, ExclamationTriangleIcon } from './IconComponents.tsx';
import { OddsConfirmationModal } from './OddsConfirmationModal.tsx';


interface SurebetCalculatorProps {
    onRegisterBet: (transactions: Omit<Transaction, 'id'>[]) => void;
    bookmakerStats: BookmakerStats[];
}

interface SurebetLeg {
    id: number;
    odd: string;
    bookmaker: string;
    description: string;
    desiredReturn: string;
}

export interface CalculatedLeg {
    id: number;
    bookmaker: string;
    description: string;
    odd: number;
    stake: number;
    payout: number;
    insufficientBalance?: boolean;
    availableBalance?: number;
}

const inputClasses = "w-full bg-surface border-2 border-border-color rounded-lg p-3 text-text-primary text-base focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition min-h-[48px] disabled:bg-surface/50 disabled:cursor-not-allowed";
const labelClasses = "block text-sm font-medium text-text-secondary mb-1.5 font-montserrat";

const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

export const SurebetCalculator: React.FC<SurebetCalculatorProps> = ({ onRegisterBet, bookmakerStats }) => {
    const initialLegsState: SurebetLeg[] = [
        { id: 1, odd: '', bookmaker: PREDEFINED_BOOKMAKERS[0], description: '', desiredReturn: '' },
        { id: 2, odd: '', bookmaker: PREDEFINED_BOOKMAKERS[1], description: '', desiredReturn: '' },
    ];
    
    const [legs, setLegs] = useState<SurebetLeg[]>(initialLegsState);
    const [totalStakeAuto, setTotalStakeAuto] = useState('');
    const [calculationMode, setCalculationMode] = useState<'auto' | 'manual'>('auto');
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [transactionDate, setTransactionDate] = useState(new Date().toISOString().slice(0, 16));
    const [eventTeams, setEventTeams] = useState('');


    const handleLegChange = (id: number, field: keyof SurebetLeg, value: string) => {
        setLegs(legs.map(leg => leg.id === id ? { ...leg, [field]: value } : leg));
    };

    const addLeg = () => {
        const nextBookmaker = PREDEFINED_BOOKMAKERS[legs.length % PREDEFINED_BOOKMAKERS.length];
        setLegs([...legs, { id: Date.now(), odd: '', bookmaker: nextBookmaker, description: '', desiredReturn: '' }]);
    };
    
    const removeLeg = (id: number) => {
        if (legs.length > 2) {
            setLegs(legs.filter(leg => leg.id !== id));
        }
    };
    
    const handleNumericChange = (setter: (value: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (value === '' || /^[0-9]*[.,]?[0-9]*$/.test(value)) {
            setter(value);
        }
    };

    const calculationResult = useMemo(() => {
        const parsedLegs = legs.map(l => ({
            ...l,
            odd: parseFloat(l.odd.replace(',', '.')),
            desiredReturn: parseFloat(l.desiredReturn.replace(',', '.'))
        }));

        if (parsedLegs.some(l => l.odd && l.odd <= 1)) {
            return { error: 'Odds devem ser maiores que 1.', margin: null, profit: null, stakes: null, totalStake: null };
        }
        
        let calculatedStakes: Omit<CalculatedLeg, 'insufficientBalance' | 'availableBalance'>[] = [];
        let totalStake = 0;

        if (calculationMode === 'auto') {
            const parsedTotalStake = parseFloat(totalStakeAuto.replace(',', '.'));
            if (isNaN(parsedTotalStake) || parsedTotalStake <= 0 || parsedLegs.some(l => isNaN(l.odd))) {
                return { error: null, margin: null, profit: null, stakes: null, totalStake: null };
            }

            const totalImpliedProb = parsedLegs.reduce((sum, leg) => sum + (1 / leg.odd), 0);
            if (totalImpliedProb >= 1) {
                 const margin = (1 - totalImpliedProb) * 100;
                 return { error: 'Não é uma surebet (margem negativa).', margin, profit: null, stakes: null, totalStake: null };
            }
            
            totalStake = parsedTotalStake;
            calculatedStakes = parsedLegs.map(leg => {
                const stake = (parsedTotalStake / (totalImpliedProb * leg.odd));
                return { id: leg.id, stake, payout: stake * leg.odd, bookmaker: leg.bookmaker, description: leg.description, odd: leg.odd };
            });
        } else { // Manual mode
            if (parsedLegs.some(l => isNaN(l.desiredReturn) || l.desiredReturn <= 0 || isNaN(l.odd))) {
                return { error: null, margin: null, profit: null, stakes: null, totalStake: null };
            }

            calculatedStakes = parsedLegs.map(leg => {
                const stake = leg.desiredReturn / leg.odd;
                return { id: leg.id, stake, payout: leg.desiredReturn, bookmaker: leg.bookmaker, description: leg.description, odd: leg.odd };
            });

            totalStake = calculatedStakes.reduce((sum, leg) => sum + leg.stake, 0);
            if (totalStake <= 0) return { error: null, margin: null, profit: null, stakes: null, totalStake: null };
        }
        
        const stakesWithValidation: CalculatedLeg[] = calculatedStakes.map(leg => {
            const bookieStats = bookmakerStats.find(b => b.name === leg.bookmaker);
            const availableBalance = bookieStats ? bookieStats.availableBalance : 0;
            return {
                ...leg,
                availableBalance,
                insufficientBalance: leg.stake > availableBalance
            };
        });
        
        const guaranteedPayout = Math.min(...stakesWithValidation.map(l => l.payout));
        const profit = guaranteedPayout - totalStake;
        
        if (profit <= 0 && calculationMode === 'manual') {
            return { error: 'O retorno é menor que o investimento.', margin: null, profit: null, stakes: stakesWithValidation, totalStake: totalStake };
        }
        
        const margin = totalStake > 0 ? (profit / totalStake) * 100 : 0;
        return { stakes: stakesWithValidation, profit, margin, totalStake: totalStake, error: null };

    }, [legs, totalStakeAuto, calculationMode, bookmakerStats]);

    const isValidForSubmission = useMemo(() => {
        return calculationResult.stakes && !calculationResult.error && (calculationResult.margin ?? -1) > 0 && !calculationResult.stakes.some(s => s.insufficientBalance);
    },[calculationResult]);


    const handleSubmit = () => {
        if (!isValidForSubmission) return;
        setIsConfirmModalOpen(true);
    };

    const handleConfirmRegistration = (finalLegs: CalculatedLeg[]) => {
        const transactions: Omit<Transaction, 'id'>[] = finalLegs.map(cs => {
            return {
                type: TransactionType.OPEN,
                amount: parseFloat(cs.stake.toFixed(2)),
                bookmaker: cs.bookmaker,
                description: cs.description || `Perna Surebet em ${cs.bookmaker}`,
                betType: 'Surebet',
                odds: cs.odd,
                date: new Date(transactionDate),
                eventTeams: eventTeams || undefined,
            };
        });

        onRegisterBet(transactions);
        
        // Reset form
        setLegs(initialLegsState);
        setTotalStakeAuto('');
        setIsConfirmModalOpen(false);
        setTransactionDate(new Date().toISOString().slice(0, 16));
        setEventTeams('');
    };

    return (
        <>
            <div className="space-y-6">
                <div>
                  <label className={labelClasses}>Modo de Cálculo</label>
                  <div className="grid grid-cols-2 gap-2 bg-surface p-1 rounded-lg border border-border-color">
                    <button type="button" onClick={() => setCalculationMode('auto')} className={`p-2 rounded-md text-sm font-semibold transition ${calculationMode === 'auto' ? 'bg-brand-primary text-probetting-dark' : 'text-text-secondary hover:bg-surface-accent'}`}>Automático</button>
                    <button type="button" onClick={() => setCalculationMode('manual')} className={`p-2 rounded-md text-sm font-semibold transition ${calculationMode === 'manual' ? 'bg-brand-primary text-probetting-dark' : 'text-text-secondary hover:bg-surface-accent'}`}>Manual</button>
                  </div>
                </div>
                
                 <div className="animate-fade-in-down">
                    <label htmlFor="surebet-transaction-date" className={labelClasses}>Data e Hora da Transação</label>
                    <input 
                        id="surebet-transaction-date" 
                        type="datetime-local" 
                        value={transactionDate} 
                        onChange={e => setTransactionDate(e.target.value)} 
                        className={`${inputClasses} text-text-secondary`} 
                        required 
                    />
                </div>
                
                <div className="animate-fade-in-down">
                    <label htmlFor="event-teams" className={labelClasses}>Evento / Times</label>
                    <input 
                        id="event-teams" 
                        type="text" 
                        placeholder="Ex: Flamengo vs. Vasco"
                        value={eventTeams} 
                        onChange={e => setEventTeams(e.target.value)} 
                        className={inputClasses}
                    />
                </div>

                {calculationMode === 'auto' ? (
                    <div className="animate-fade-in-down">
                        <label htmlFor="total-stake" className={labelClasses}>Investimento Total (R$)</label>
                        <input id="total-stake" type="text" inputMode="decimal" placeholder="Ex: 100,00" value={totalStakeAuto} onChange={handleNumericChange(setTotalStakeAuto)} className={inputClasses} />
                    </div>
                ) : (
                    <div className="animate-fade-in-down text-center p-2 rounded-lg bg-surface border border-border-color">
                        <span className="text-sm text-text-secondary">Investimento Total (Calculado): </span>
                        <span className="font-mono font-bold text-text-primary text-base">
                            {(calculationResult.totalStake ?? 0).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}
                        </span>
                    </div>
                )}
                
                <div className="space-y-3">
                    {legs.map((leg, index) => {
                         const calculatedData = calculationResult.stakes?.find(s => s.id === leg.id);
                         const bookieStats = bookmakerStats.find(b => b.name === leg.bookmaker);
                         return (
                             <div key={leg.id} className={`space-y-3 bg-surface p-4 rounded-xl border-2 relative animate-fade-in ${calculatedData?.insufficientBalance ? 'border-error' : 'border-border-color'}`}>
                                 {legs.length > 2 && (
                                    <button onClick={() => removeLeg(leg.id)} className="absolute top-2 right-2 p-1.5 bg-surface-accent/50 text-text-secondary rounded-full transition hover:bg-error hover:text-white" aria-label="Remover perna">
                                        <XMarkIcon className="w-4 h-4" />
                                    </button>
                                 )}
                                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <div className="flex justify-between items-baseline">
                                            <label className={labelClasses}>Casa {index + 1}</label>
                                            <span className="text-xs text-text-secondary font-mono">
                                                Saldo: {formatCurrency(bookieStats?.availableBalance ?? 0)}
                                            </span>
                                        </div>
                                        <select value={leg.bookmaker} onChange={(e) => handleLegChange(leg.id, 'bookmaker', e.target.value)} className={inputClasses}>
                                            {PREDEFINED_BOOKMAKERS.map(b => <option key={b} value={b}>{b}</option>)}
                                        </select>
                                    </div>
                                     <div>
                                        <label className={labelClasses}>Odd</label>
                                        <input type="text" inputMode="decimal" placeholder="Ex: 2,20" value={leg.odd} onChange={handleNumericChange(value => handleLegChange(leg.id, 'odd', value))} className={inputClasses} />
                                    </div>
                                </div>
                                <div>
                                    <label className={labelClasses}>Descrição (Opcional)</label>
                                    <input type="text" placeholder="Ex: Time A vence" value={leg.description} onChange={(e) => handleLegChange(leg.id, 'description', e.target.value)} className={inputClasses} />
                                </div>
                                <div className="grid grid-cols-2 gap-3 pt-2">
                                     <div>
                                        <label className={labelClasses}>
                                            {calculationMode === 'manual' ? "Retorno Desejado (R$)" : "Retorno (Calculado)"}
                                        </label>
                                        {calculationMode === 'manual' ? (
                                            <input type="text" inputMode="decimal" placeholder="Ex: 110,00" value={leg.desiredReturn} onChange={handleNumericChange(value => handleLegChange(leg.id, 'desiredReturn', value))} className={`${inputClasses} animate-fade-in-down`} />
                                        ) : (
                                            <div className="bg-probetting-dark/50 p-3 rounded-lg text-text-primary font-mono text-base text-center min-h-[48px] flex items-center justify-center">
                                               {(calculatedData?.payout ?? 0).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <label className={labelClasses}>Apostar (Calculado)</label>
                                        <div className={`p-3 rounded-lg font-mono font-bold text-base text-center min-h-[48px] flex items-center justify-center transition-colors ${calculatedData?.insufficientBalance ? 'bg-error/20 text-error' : 'bg-probetting-dark/50 text-brand-primary'}`}>
                                            {(calculatedData?.stake ?? 0).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}
                                        </div>
                                    </div>
                                </div>
                                {calculatedData?.insufficientBalance && (
                                    <div className="flex items-center gap-2 text-xs text-error font-semibold pt-1">
                                        <ExclamationTriangleIcon className="w-4 h-4" />
                                        <span>Saldo insuficiente. Disponível: {formatCurrency(calculatedData.availableBalance ?? 0)}</span>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>

                <button onClick={addLeg} className="w-full text-sm bg-surface-accent/60 hover:bg-surface-accent text-brand-primary border border-border-color font-semibold py-2.5 px-4 rounded-lg transition flex items-center justify-center gap-2">
                    <PlusIcon className="w-5 h-5" />
                    <span>Adicionar Perna</span>
                </button>

                <div className="pt-2">
                    <div className={`p-4 rounded-xl text-center transition-colors ${!calculationResult.error && isValidForSubmission ? 'bg-success/10 border border-success/30' : calculationResult.error ? 'bg-error/10 border border-error/30' : 'bg-surface border border-border-color'}`}>
                       {!calculationResult.error && calculationResult.profit !== null && calculationResult.margin !== null ? (
                            <>
                                <p className="text-sm text-success/80 font-semibold">Lucro Garantido (ROI)</p>
                                <p className="text-3xl font-bold text-success font-montserrat">
                                    {formatCurrency(calculationResult.profit)}
                                    <span className="text-xl ml-2 font-mono">({calculationResult.margin.toFixed(2)}%)</span>
                                </p>
                            </>
                       ) : (
                            <p className={`font-semibold text-base ${calculationResult.error ? 'text-error' : 'text-text-secondary'}`}>
                                {calculationResult.error || 'Aguardando dados para calcular o lucro...'}
                            </p>
                       )}
                    </div>
                </div>
                
                <div className="pt-2">
                    <button
                        onClick={handleSubmit}
                        disabled={!isValidForSubmission}
                        className="w-full flex items-center justify-center gap-2 bg-brand-primary text-probetting-dark font-bold py-3 px-4 rounded-lg shadow-lg transition-transform transform hover:scale-105 shadow-glow-green disabled:bg-surface disabled:text-text-disabled disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
                    >
                         <SparklesIcon className="w-5 h-5" />
                        Registrar Surebet
                    </button>
                </div>
            </div>
            
            <OddsConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={() => setIsConfirmModalOpen(false)}
                onConfirm={handleConfirmRegistration}
                originalLegs={calculationResult.stakes || []}
                originalSummary={calculationResult.profit !== null && calculationResult.totalStake !== null && calculationResult.margin !== null ? { profit: calculationResult.profit, totalStake: calculationResult.totalStake, margin: calculationResult.margin } : null}
            />
        </>
    );
};