import React, { useState, useMemo, useEffect } from 'react';
import { useModalBehavior } from '../hooks/useModalBehavior';
import { XMarkIcon, CheckCircleIcon, SparklesIcon, PencilSquareIcon } from './IconComponents';
import { ChangeIndicator } from './ChangeIndicator';
import { CalculatedLeg } from './SurebetCalculator';

interface SurebetSummary {
  totalStake: number;
  profit: number;
  margin: number;
}

interface OddsConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (finalLegs: CalculatedLeg[]) => void;
  originalLegs: CalculatedLeg[];
  originalSummary: SurebetSummary | null;
}

const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

export const OddsConfirmationModal: React.FC<OddsConfirmationModalProps> = ({ isOpen, onClose, onConfirm, originalLegs, originalSummary }) => {
  const modalRef = useModalBehavior<HTMLDivElement>(isOpen, onClose);
  const [editingLegId, setEditingLegId] = useState<number | null>(null);
  const [editingOddValue, setEditingOddValue] = useState('');
  const [localOddValue, setLocalOddValue] = useState('');


  useEffect(() => {
    if (isOpen) {
      setEditingLegId(null);
      setEditingOddValue('');
      setLocalOddValue('');
    }
  }, [isOpen]);

  const handleEditClick = (leg: CalculatedLeg) => {
    if (editingLegId === leg.id) {
      setEditingLegId(null);
      setEditingOddValue('');
      setLocalOddValue('');
    } else {
      setEditingLegId(leg.id);
      const oddString = String(leg.odd);
      setEditingOddValue(oddString);
      setLocalOddValue(oddString);
    }
  };

  const handleNumericChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '' || /^[0-9]*[.,]?[0-9]*$/.test(value)) {
        setLocalOddValue(value);
        setEditingOddValue(value);
    }
  };

  const liveCalculation = useMemo(() => {
    if (!originalSummary || !originalLegs.length) return { legs: originalLegs, summary: originalSummary, profitVariation: 0 };

    const newOdd = parseFloat(editingOddValue.replace(',', '.'));
    if (editingLegId === null || isNaN(newOdd) || newOdd <= 1) {
      return { legs: originalLegs, summary: originalSummary, profitVariation: 0 };
    }

    const updatedLegsInput = originalLegs.map(leg =>
      leg.id === editingLegId ? { ...leg, odd: newOdd } : leg
    );

    const totalImpliedProb = updatedLegsInput.reduce((sum, leg) => sum + (1 / leg.odd), 0);

    if (totalImpliedProb >= 1) {
      return { legs: originalLegs, summary: originalSummary, profitVariation: -Infinity };
    }

    const newStakes: CalculatedLeg[] = updatedLegsInput.map(leg => {
      const stake = (originalSummary.totalStake / (totalImpliedProb * leg.odd));
      return { ...leg, stake, payout: stake * leg.odd };
    });

    const newGuaranteedPayout = Math.min(...newStakes.map(l => l.payout));
    const newProfit = newGuaranteedPayout - originalSummary.totalStake;
    const newMargin = (newProfit / originalSummary.totalStake) * 100;

    const newSummary: SurebetSummary = {
      totalStake: originalSummary.totalStake,
      profit: newProfit,
      margin: newMargin,
    };

    const profitVariation = newProfit - originalSummary.profit;

    return { legs: newStakes, summary: newSummary, profitVariation };

  }, [editingLegId, editingOddValue, originalLegs, originalSummary]);

  const handleConfirm = () => {
    if (liveCalculation.profitVariation === -Infinity) {
      return;
    }
    onConfirm(liveCalculation.legs);
  };

  if (!isOpen || !originalSummary) return null;

  const { legs: finalLegs, summary: finalSummary, profitVariation } = liveCalculation;
  const legBeingEdited = originalLegs.find(l => l.id === editingLegId);

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        ref={modalRef}
        className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-2xl shadow-2xl w-full max-w-lg relative border border-glass-edge animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-text-secondary hover:text-text-primary transition-colors"
          aria-label="Fechar modal"
        >
          <XMarkIcon className="w-6 h-6" />
        </button>
        
        <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-primary/10">
                <SparklesIcon className="h-7 w-7 text-brand-primary" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-bold mt-4 text-text-primary">Verificação Final de Operação</h2>
            <p className="text-sm text-text-secondary mt-1">
                A odd mudou? Edite abaixo e veja o impacto antes de confirmar.
            </p>
        </div>
        
        <div className="mt-6 space-y-3">
            <div className="bg-white/5 p-3 rounded-xl border border-glass-edge space-y-2">
                {finalLegs.map((leg) => (
                    <div key={leg.id} className="p-2 bg-slate-900/50 rounded-lg space-y-2">
                        <div className="flex justify-between items-center text-sm">
                            <div>
                                <p className="font-bold text-text-primary">{leg.bookmaker}</p>
                                <p className="text-xs text-text-secondary">{leg.description || `Perna`}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="text-right">
                                    <p className="font-mono font-semibold text-brand-primary">{formatCurrency(leg.stake)}</p>
                                    <p className="text-xs text-text-secondary font-mono">@{leg.odd.toFixed(2)}</p>
                                </div>
                                <button
                                    onClick={() => handleEditClick(leg)}
                                    className={`p-2 rounded-md transition ${editingLegId === leg.id ? 'bg-brand-secondary/20 text-brand-secondary' : 'bg-white/10 hover:bg-white/20 text-text-primary'}`}
                                    title="Editar odd"
                                >
                                    <PencilSquareIcon className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                        {editingLegId === leg.id && legBeingEdited && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end pt-2 border-t border-glass-edge animate-fade-in-down">
                                <div>
                                    <label className="block text-xs font-medium text-text-secondary mb-1">Nova Odd</label>
                                    <input 
                                        type="text" 
                                        inputMode="decimal"
                                        value={localOddValue}
                                        onChange={handleNumericChange}
                                        className="w-full bg-slate-800/60 border border-glass-edge rounded-lg p-2 text-text-primary text-sm focus:ring-2 focus:ring-brand-primary"
                                        autoFocus
                                    />
                                </div>
                                <ChangeIndicator 
                                    currentOdd={editingOddValue}
                                    previousOdd={String(legBeingEdited.odd)}
                                    profitVariation={profitVariation}
                                />
                            </div>
                        )}
                    </div>
                ))}
            </div>
            
             <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-white/5 p-3 rounded-lg border border-glass-edge">
                    <p className="text-xs text-text-secondary">Investimento Total</p>
                    <p className="font-bold text-lg text-text-primary font-mono">{formatCurrency(finalSummary.totalStake)}</p>
                </div>
                 <div className={`${profitVariation === -Infinity ? 'bg-negative/10 border-negative/30' : 'bg-positive/10 border-positive/30'} p-3 rounded-lg border transition-colors`}>
                    <p className={`text-xs ${profitVariation === -Infinity ? 'text-negative/80' : 'text-positive/80'}`}>Lucro Garantido</p>
                    <p className={`font-bold text-lg font-mono transition-colors ${profitVariation === -Infinity ? 'text-negative' : 'text-positive'}`}>
                        {profitVariation === -Infinity ? 'NEGATIVO' : formatCurrency(finalSummary.profit)}
                    </p>
                </div>
            </div>
        </div>
        
        <div className="mt-6">
            <button
                type="button"
                onClick={handleConfirm}
                disabled={profitVariation === -Infinity}
                className="w-full inline-flex justify-center items-center gap-2 rounded-xl bg-brand-primary px-4 py-3 text-base font-bold text-black shadow-lg shadow-brand-primary/20 hover:bg-brand-primary-hover transition-transform transform hover:scale-105 disabled:bg-white/10 disabled:shadow-none disabled:text-text-secondary disabled:cursor-not-allowed"
            >
                <CheckCircleIcon className="w-6 h-6"/>
                Registrar Operação
            </button>
        </div>
      </div>
    </div>
  );
};
