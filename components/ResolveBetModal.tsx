
import React, { useState, useMemo, useEffect } from 'react';
import { useModalBehavior } from '../hooks/useModalBehavior';
// FIX: Corrected import path for types.
import { Transaction } from '../types';
import { XMarkIcon, CheckCircleIcon, CheckIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon } from './IconComponents';

interface ResolveBetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (status: 'WIN' | 'LOSS', winningId?: string, finalOdd?: number) => void;
  transactions: Transaction[];
}

const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

const ChangeIndicator: React.FC<{ currentOdd: number; previousOdd: number; stake: number }> = ({ currentOdd, previousOdd, stake }) => {
    const variation = stake * (currentOdd - previousOdd);
    if (Math.abs(variation) < 0.01) return null;

    const isPositive = variation > 0;
    const colorClass = isPositive ? 'text-success' : 'text-error';

    return (
        <div className={`flex items-center gap-1 text-xs font-semibold ${colorClass}`}>
            {isPositive ? <ArrowTrendingUpIcon className="w-3.5 h-3.5" /> : <ArrowTrendingDownIcon className="w-3.5 h-3.5" />}
            <span>{formatCurrency(variation)}</span>
        </div>
    );
};


export const ResolveBetModal: React.FC<ResolveBetModalProps> = ({ isOpen, onClose, onConfirm, transactions }) => {
  const modalRef = useModalBehavior<HTMLDivElement>(isOpen, onClose);
  
  const isSurebet = transactions.length > 1;
  const initialBet = transactions[0];

  const [finalOdd, setFinalOdd] = useState(String(initialBet.odds || ''));
  const [winningLegId, setWinningLegId] = useState<string | null>(isSurebet ? null : initialBet.id);

  useEffect(() => {
    if (isOpen) {
      setFinalOdd(String(initialBet.odds || ''));
      setWinningLegId(isSurebet ? null : initialBet.id);
    }
  }, [isOpen, transactions, isSurebet, initialBet]);

  const parsedFinalOdd = useMemo(() => parseFloat(finalOdd.replace(',', '.')), [finalOdd]);
  const isFormValid = isSurebet ? !!winningLegId : true;

  const handleNumericChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      if (value === '' || /^[0-9]*[.,]?[0-9]*$/.test(value)) {
          setFinalOdd(value);
      }
  };

  const handleSingleBetConfirm = (status: 'WIN' | 'LOSS') => {
      onConfirm(status, winningLegId || undefined, isNaN(parsedFinalOdd) ? undefined : parsedFinalOdd);
  };
  
  const handleSurebetConfirm = () => {
      if (!winningLegId) return;
      onConfirm('WIN', winningLegId, isNaN(parsedFinalOdd) ? undefined : parsedFinalOdd);
  }
  
  const handleSelectWinner = (legId: string) => {
    setWinningLegId(legId);
    const selectedLeg = transactions.find(t => t.id === legId);
    if(selectedLeg) setFinalOdd(String(selectedLeg.odds || ''));
  };

  if (!isOpen) return null;

  const title = isSurebet ? "Resolver Operação de Surebet" : "Resolver Aposta";
  const winningLegForOddEdit = transactions.find(t => t.id === winningLegId);
  
  return (
    <div className="fixed inset-0 bg-probetting-dark/60 backdrop-blur-sm z-50 flex justify-center items-start p-4 animate-fade-in overflow-y-auto" onClick={onClose} aria-modal="true" role="dialog">
      <div ref={modalRef} className="bg-probetting-dark/80 backdrop-blur-xl p-6 rounded-xl shadow-2xl w-full max-w-lg relative border border-border-color my-8 flex flex-col animate-fade-in-up" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-text-secondary hover:text-text-primary transition-colors" aria-label="Fechar modal"><XMarkIcon className="w-6 h-6" /></button>
        
        <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-info/10">
                <CheckCircleIcon className="h-7 w-7 text-info" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-bold mt-4 text-text-primary font-montserrat">{title}</h2>
            <p className="text-sm text-text-secondary mt-1">
                {isSurebet ? "Selecione a perna vencedora e confirme." : "Confirme o resultado da aposta."}
            </p>
        </div>
        
        <div className="mt-6 space-y-4">
            {isSurebet ? (
                <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">Selecione a Perna Vencedora:</label>
                    <div className="space-y-2">
                        {transactions.map(leg => (
                             <button 
                                key={leg.id}
                                onClick={() => handleSelectWinner(leg.id)}
                                className={`w-full p-3 text-left rounded-lg border-2 transition flex items-center justify-between ${winningLegId === leg.id ? 'border-brand-primary bg-surface-accent' : 'border-border-color bg-surface hover:bg-surface-accent/50'}`}
                             >
                                <div>
                                    <p className="font-semibold text-text-primary">{leg.bookmaker}</p>
                                    <p className="text-xs text-text-secondary">{leg.description}</p>
                                </div>
                                <div className="text-right font-mono text-sm">
                                    <p className="text-text-primary">@{leg.odds?.toFixed(2)}</p>
                                    <p className="text-text-secondary">{formatCurrency(leg.amount)}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="bg-surface p-3 rounded-lg border border-border-color">
                    <p className="font-semibold text-text-primary">{initialBet.bookmaker}</p>
                    <p className="text-sm text-text-secondary">{initialBet.description}</p>
                    <div className="mt-2 pt-2 border-t border-border-color/50 flex justify-between items-center font-mono">
                        <span className="text-text-secondary">Aposta: {formatCurrency(initialBet.amount)}</span>
                        <span className="text-text-primary font-bold">Odd: @{initialBet.odds?.toFixed(2)}</span>
                    </div>
                </div>
            )}

            {winningLegForOddEdit && (
                <div className="animate-fade-in">
                    <label htmlFor="finalOdd" className="block text-sm font-medium text-text-secondary mb-1.5">Odd Final (se mudou)</label>
                    <div className="relative">
                         <input 
                            id="finalOdd"
                            type="text"
                            inputMode="decimal"
                            value={finalOdd}
                            onChange={handleNumericChange}
                            className="w-full bg-surface border-2 border-border-color rounded-lg p-3 text-text-primary text-base focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition"
                        />
                        <div className="absolute inset-y-0 right-3 flex items-center">
                             <ChangeIndicator 
                                currentOdd={isNaN(parsedFinalOdd) ? 0 : parsedFinalOdd}
                                previousOdd={winningLegForOddEdit.odds || 0}
                                stake={winningLegForOddEdit.amount}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
        
        <div className="mt-6">
            {isSurebet ? (
                <button onClick={handleSurebetConfirm} disabled={!isFormValid} className="w-full inline-flex justify-center items-center gap-2 rounded-md bg-brand-primary px-3 py-2.5 text-sm font-semibold text-probetting-dark shadow-sm hover:bg-brand-primary/80 transition-colors disabled:bg-surface disabled:text-text-disabled disabled:cursor-not-allowed">
                    <CheckIcon className="w-5 h-5"/>
                    Resolver Surebet
                </button>
            ) : (
                <div className="flex flex-col-reverse sm:flex-row gap-3">
                    <button onClick={() => handleSingleBetConfirm('LOSS')} className="w-full inline-flex justify-center items-center gap-2 rounded-md bg-error/80 px-3 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-error transition-colors">
                        <XMarkIcon className="w-5 h-5"/>
                        Derrota
                    </button>
                    <button onClick={() => handleSingleBetConfirm('WIN')} className="w-full inline-flex justify-center items-center gap-2 rounded-md bg-success/80 px-3 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-success transition-colors">
                        <CheckIcon className="w-5 h-5"/>
                        Vitória
                    </button>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};