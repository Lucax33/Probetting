
import React, { useState, useMemo, useEffect } from 'react';
import { useModalBehavior } from '../hooks/useModalBehavior';
// FIX: Corrected import path for types.
import { Transaction, TransactionType } from '../types';
import { XMarkIcon, WrenchScrewdriverIcon, CheckIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon } from './IconComponents';

interface EditResolvedSurebetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (newWinningLegId: string, finalOdd?: number) => void;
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


export const EditResolvedSurebetModal: React.FC<EditResolvedSurebetModalProps> = ({ isOpen, onClose, onConfirm, transactions }) => {
  const modalRef = useModalBehavior<HTMLDivElement>(isOpen, onClose);
  
  const originalWinner = useMemo(() => transactions.find(t => t.type === TransactionType.WIN) || transactions[0], [transactions]);

  const [finalOdd, setFinalOdd] = useState(String(originalWinner.odds || ''));
  const [winningLegId, setWinningLegId] = useState<string | null>(originalWinner.id);

  useEffect(() => {
    if (isOpen) {
      const winner = transactions.find(t => t.type === TransactionType.WIN) || transactions[0];
      setWinningLegId(winner.id);
      setFinalOdd(String(winner.odds || ''));
    }
  }, [isOpen, transactions]);

  const parsedFinalOdd = useMemo(() => parseFloat(finalOdd.replace(',', '.')), [finalOdd]);
  const isFormValid = !!winningLegId && !isNaN(parsedFinalOdd) && parsedFinalOdd > 1;

  const handleNumericChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      if (value === '' || /^[0-9]*[.,]?[0-9]*$/.test(value)) {
          setFinalOdd(value);
      }
  };

  const handleConfirm = () => {
      if (!isFormValid || !winningLegId) return;
      onConfirm(winningLegId, parsedFinalOdd);
  }
  
  const handleSelectWinner = (legId: string) => {
    setWinningLegId(legId);
    const selectedLeg = transactions.find(t => t.id === legId);
    if(selectedLeg) setFinalOdd(String(selectedLeg.odds || ''));
  };

  const { newProfit, newRoi } = useMemo(() => {
    if (!winningLegId) return { newProfit: 0, newRoi: 0 };
    
    const totalStake = transactions.reduce((sum, leg) => sum + leg.amount, 0);
    const winner = transactions.find(t => t.id === winningLegId);
    if (!winner) return { newProfit: 0, newRoi: 0 };
    
    const odd = isNaN(parsedFinalOdd) ? (winner.odds || 1) : parsedFinalOdd;

    const profit = transactions.reduce((sum, leg) => {
        if (leg.id === winningLegId) {
            return sum + (leg.amount * (odd - 1));
        }
        return sum - leg.amount;
    }, 0);
    
    const roi = totalStake > 0 ? (profit / totalStake) * 100 : 0;
    
    return { newProfit: profit, newRoi: roi };

  }, [winningLegId, parsedFinalOdd, transactions]);
  
  if (!isOpen) return null;

  const winningLegForOddEdit = transactions.find(t => t.id === winningLegId);
  
  return (
    <div className="fixed inset-0 bg-probetting-dark/60 backdrop-blur-sm z-50 flex justify-center items-start p-4 animate-fade-in overflow-y-auto" onClick={onClose} aria-modal="true" role="dialog">
      <div ref={modalRef} className="bg-probetting-dark/80 backdrop-blur-xl p-6 rounded-xl shadow-2xl w-full max-w-lg relative border border-border-color my-8 flex flex-col animate-fade-in-up" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-text-secondary hover:text-text-primary transition-colors" aria-label="Fechar modal"><XMarkIcon className="w-6 h-6" /></button>
        
        <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-info/10">
                <WrenchScrewdriverIcon className="h-7 w-7 text-info" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-bold mt-4 text-text-primary font-montserrat">Editar Surebet Resolvida</h2>
            <p className="text-sm text-text-secondary mt-1">
                Altere a perna vencedora ou a odd final para corrigir o resultado.
            </p>
        </div>
        
        <div className="mt-6 space-y-4">
            <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">Selecione a Perna Vencedora Correta:</label>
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

            {winningLegForOddEdit && (
                <div className="animate-fade-in">
                    <label htmlFor="finalOdd" className="block text-sm font-medium text-text-secondary mb-1.5">Odd Final da Perna Vencedora</label>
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
            
            <div className="grid grid-cols-2 gap-3 text-center pt-2">
                 <div className={`p-2 rounded-md ${newProfit >= 0 ? 'bg-success/10' : 'bg-error/10'}`}>
                    <p className={`text-xs font-semibold ${newProfit >= 0 ? 'text-success' : 'text-error'}`}>Novo Lucro</p>
                    <p className={`font-mono font-bold text-base ${newProfit >= 0 ? 'text-success' : 'text-error'}`}>{formatCurrency(newProfit)}</p>
                </div>
                 <div className={`p-2 rounded-md ${newRoi >= 0 ? 'bg-success/10' : 'bg-error/10'}`}>
                    <p className={`text-xs font-semibold ${newRoi >= 0 ? 'text-success' : 'text-error'}`}>Novo ROI</p>
                    <p className={`font-mono font-bold text-base ${newRoi >= 0 ? 'text-success' : 'text-error'}`}>{newRoi.toFixed(2)}%</p>
                </div>
            </div>
        </div>
        
        <div className="mt-6">
            <button onClick={handleConfirm} disabled={!isFormValid} className="w-full inline-flex justify-center items-center gap-2 rounded-md bg-brand-primary px-3 py-2.5 text-sm font-semibold text-probetting-dark shadow-sm hover:bg-brand-primary/80 transition-colors disabled:bg-surface disabled:text-text-disabled disabled:cursor-not-allowed">
                <CheckIcon className="w-5 h-5"/>
                Confirmar Alterações
            </button>
        </div>
      </div>
    </div>
  );
};

export default EditResolvedSurebetModal;