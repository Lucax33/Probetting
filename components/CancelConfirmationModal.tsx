
import React from 'react';
// FIX: Corrected import path for types.
import { Transaction, TransactionType } from '../types';
import { useModalBehavior } from '../hooks/useModalBehavior';
import { InformationCircleIcon, XMarkIcon, TrashIcon } from './IconComponents';

interface CancelConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  transactions: Transaction[] | null;
}

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

export const CancelConfirmationModal: React.FC<CancelConfirmationModalProps> = ({ isOpen, onClose, onConfirm, transactions }) => {
  const modalRef = useModalBehavior<HTMLDivElement>(isOpen, onClose);

  if (!isOpen || !transactions || transactions.length === 0) return null;

  const isSurebet = transactions.length > 1;
  const title = isSurebet ? "Anular Operação de Surebet" : "Anular Aposta Aberta";
  const primaryText = isSurebet
    ? "Tem certeza que deseja anular esta operação? Os valores de TODAS as apostas serão estornados aos saldos de suas respectivas casas."
    : "Tem certeza que deseja anular esta aposta? O valor investido será retornado ao saldo da casa de apostas.";

  return (
    <div
      className="fixed inset-0 bg-probetting-dark/60 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        ref={modalRef}
        className="bg-probetting-dark/80 backdrop-blur-xl p-6 rounded-xl shadow-2xl w-full max-w-md relative border border-border-color text-center animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-warning/10">
            <InformationCircleIcon className="h-7 w-7 text-warning" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-bold mt-4 text-text-primary">{title}</h2>
        <p className="text-sm text-text-secondary mt-2">
            {primaryText}
        </p>
        
        <div className="text-sm text-text-primary bg-surface p-3 my-4 rounded-md border border-border-color text-left space-y-2">
          {transactions.map(t => (
            <div key={t.id} className="flex justify-between items-center text-xs sm:text-sm">
              <span className="truncate pr-2">
                  <span className="font-semibold">{t.bookmaker}:</span> {t.description || 'Aposta'}
              </span>
              <span className="font-mono whitespace-nowrap">{formatCurrency(t.amount)}</span>
            </div>
          ))}
        </div>

        <p className="text-xs text-text-secondary/80">Esta ação irá remover a(s) transação(ões) do seu histórico.</p>
        
        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:gap-3 gap-2">
             <button
                type="button"
                onClick={onClose}
                title="Voltar"
                className="w-full inline-flex justify-center rounded-md bg-surface px-3 py-2.5 text-sm font-semibold text-text-primary shadow-sm hover:bg-surface-accent transition-colors"
            >
                Voltar
            </button>
            <button
                type="button"
                onClick={onConfirm}
                title="Confirmar o cancelamento da aposta"
                className="w-full inline-flex justify-center items-center gap-2 rounded-md bg-error px-3 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-500 transition-colors"
            >
                <TrashIcon className="w-5 h-5"/>
                Confirmar Anulação
            </button>
        </div>
      </div>
    </div>
  );
};