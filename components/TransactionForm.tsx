import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Transaction, TransactionType, BookmakerStats } from '../types';
import { 
    XMarkIcon, BanknotesIcon, ArrowUpTrayIcon, ArrowDownTrayIcon, 
    BuildingLibraryIcon, ArrowUturnLeftIcon, SparklesIcon, ArrowPathIcon 
} from './IconComponents';
import { PREDEFINED_BOOKMAKERS } from '../constants';
import { useModalBehavior } from '../hooks/useModalBehavior';
import { SurebetCalculator } from './SurebetCalculator';

interface TransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  onAddMultipleTransactions: (transactions: Omit<Transaction, 'id'>[]) => void;
  withdrawalBankBalance: number;
  bookmakerStats: BookmakerStats[];
}

type FormMode = 'deposit' | 'to_withdrawal_bank' | 'surebet' | 'cashout' | 'transfer';
type DepositSource = 'EXTERNAL' | 'WITHDRAWAL_BANK';

const OPERATION_MODES: { mode: FormMode; label: string; description: string; icon: React.ReactNode }[] = [
    { mode: 'surebet', label: 'Surebet', description: 'Registrar uma operação de arbitragem.', icon: <SparklesIcon className="w-8 h-8" /> },
    { mode: 'deposit', label: 'Depósito', description: 'Adicionar fundos a uma casa.', icon: <ArrowUpTrayIcon className="w-8 h-8" /> },
    { mode: 'to_withdrawal_bank', label: 'Mover p/ Saque', description: 'Da casa para a banca de saque.', icon: <ArrowDownTrayIcon className="w-8 h-8" /> },
    { mode: 'transfer', label: 'Transferência', description: 'Mover saldo entre duas casas.', icon: <ArrowPathIcon className="w-8 h-8" /> },
    { mode: 'cashout', label: 'Saque Final', description: 'Retirar fundos do sistema.', icon: <BuildingLibraryIcon className="w-8 h-8" /> },
];

const inputClasses = "w-full bg-surface border-2 border-border-color rounded-lg p-3 text-text-primary text-base focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition min-h-[48px] disabled:bg-surface/50 disabled:cursor-not-allowed";
const labelClasses = "block text-sm font-medium text-text-secondary mb-1.5 font-montserrat";


export const TransactionForm: React.FC<TransactionFormProps> = ({ isOpen, onClose, onAddTransaction, onAddMultipleTransactions, withdrawalBankBalance, bookmakerStats }) => {
  const [view, setView] = useState<'selection' | 'form'>('selection');
  const [formMode, setFormMode] = useState<FormMode>('surebet');
  const [amount, setAmount] = useState('');
  const [bookmaker, setBookmaker] = useState(PREDEFINED_BOOKMAKERS[0]);
  const [description, setDescription] = useState('');
  const [transactionDate, setTransactionDate] = useState(new Date().toISOString().slice(0, 16));
  const [depositSource, setDepositSource] = useState<DepositSource>('EXTERNAL');
  const [fromBookmaker, setFromBookmaker] = useState(PREDEFINED_BOOKMAKERS[0]);
  const [toBookmaker, setToBookmaker] = useState(PREDEFINED_BOOKMAKERS[1]);
  
  const modalRef = useModalBehavior<HTMLDivElement>(isOpen, onClose);
  
  const resetForm = useCallback(() => {
      setAmount('');
      setDescription('');
      setBookmaker(PREDEFINED_BOOKMAKERS[0]);
      setFromBookmaker(PREDEFINED_BOOKMAKERS[0]);
      setToBookmaker(PREDEFINED_BOOKMAKERS[1]);
      setDepositSource('EXTERNAL');
      setTransactionDate(new Date().toISOString().slice(0, 16));
  }, []);
  
  useEffect(() => {
    if (isOpen) {
      resetForm();
      setView('selection');
    }
  }, [isOpen, resetForm]);

  const handleNumericChange = (setter: (value: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.value === '' || /^[0-9]*[.,]?[0-9]*$/.test(e.target.value)) setter(e.target.value); };
  const parsedAmount = useMemo(() => parseFloat(amount.replace(',', '.')), [amount]);
  
  const isFormValid = useMemo(() => {
      if (formMode === 'surebet') return true; // Surebet calculator has its own validation
      if (isNaN(parsedAmount) || parsedAmount <= 0) return false;
      if (formMode === 'deposit' && depositSource === 'WITHDRAWAL_BANK' && parsedAmount > withdrawalBankBalance) return false;
      if (formMode === 'to_withdrawal_bank' || formMode === 'transfer') {
         const sourceBookie = bookmakerStats.find(b => b.name === (formMode === 'transfer' ? fromBookmaker : bookmaker));
         if (!sourceBookie || parsedAmount > sourceBookie.availableBalance) return false;
      }
      if (formMode === 'cashout' && parsedAmount > withdrawalBankBalance) return false;
      return true;
  }, [formMode, parsedAmount, depositSource, withdrawalBankBalance, bookmaker, fromBookmaker, toBookmaker, bookmakerStats]);

    const handleRegisterSurebet = (transactions: Omit<Transaction, 'id'>[]) => {
        const surebetId = crypto.randomUUID();
        const transactionsWithId = transactions.map(t => ({...t, surebetId}));
        onAddMultipleTransactions(transactionsWithId);
        onClose();
    };

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!isFormValid || formMode === 'surebet') return;

      let transaction: Omit<Transaction, 'id'> | null = null;
      const date = new Date(transactionDate);

      switch(formMode) {
          case 'deposit':
              transaction = { date, type: TransactionType.DEPOSIT, amount: parsedAmount, bookmaker, description: description || 'Depósito', source: depositSource };
              break;
          case 'to_withdrawal_bank':
              transaction = { date, type: TransactionType.WITHDRAWAL, amount: parsedAmount, bookmaker, description: description || `Saque de ${bookmaker}` };
              break;
          case 'cashout':
              transaction = { date, type: TransactionType.CASHOUT, amount: parsedAmount, description: description || 'Saque final da banca' };
              break;
          case 'transfer':
              const transactions: Omit<Transaction, 'id'>[] = [
                  { date, type: TransactionType.WITHDRAWAL, amount: parsedAmount, bookmaker: fromBookmaker, description: `Transferência para ${toBookmaker}` },
                  { date, type: TransactionType.DEPOSIT, amount: parsedAmount, bookmaker: toBookmaker, description: `Transferência de ${fromBookmaker}`, source: 'WITHDRAWAL_BANK' }
              ];
              onAddMultipleTransactions(transactions);
              break;
          default:
              break;
      }
      if (transaction) onAddTransaction(transaction);
      
      onClose();
  };
  
    if (!isOpen) return null;

    const getFormTitle = (mode: FormMode) => OPERATION_MODES.find(op => op.mode === mode)?.label || 'Nova Operação';
    const getButtonText = (mode: FormMode) => `Confirmar ${getFormTitle(mode)}`;
      
    const renderFormContent = () => {
        if (formMode === 'surebet') {
            return <SurebetCalculator onRegisterBet={handleRegisterSurebet} bookmakerStats={bookmakerStats} />;
        }
        return (
             <div className="space-y-4">
                 <div><label htmlFor="description" className={labelClasses}>Descrição (Opcional)</label><input id="description" type="text" value={description} onChange={e => setDescription(e.target.value)} className={inputClasses}/></div>
                 <div><label htmlFor="transaction-date" className={labelClasses}>Data e Hora</label><input id="transaction-date" type="datetime-local" value={transactionDate} onChange={e => setTransactionDate(e.target.value)} className={`${inputClasses} text-text-secondary`} required /></div>
                {formMode === 'deposit' && (
                    <>
                        <div>
                            <label className={labelClasses}>Fonte do Depósito</label>
                            <div className="grid grid-cols-2 gap-2 bg-surface p-1 rounded-lg border border-border-color">
                                <button type="button" onClick={() => setDepositSource('EXTERNAL')} className={`p-2 rounded-md text-sm font-semibold transition ${depositSource === 'EXTERNAL' ? 'bg-brand-primary text-probetting-dark' : 'text-text-secondary hover:bg-surface-accent'}`}>Externa</button>
                                <button type="button" onClick={() => setDepositSource('WITHDRAWAL_BANK')} className={`p-2 rounded-md text-sm font-semibold transition ${depositSource === 'WITHDRAWAL_BANK' ? 'bg-brand-primary text-probetting-dark' : 'text-text-secondary hover:bg-surface-accent'}`}>Banca de Saque</button>
                            </div>
                        </div>
                        {depositSource === 'WITHDRAWAL_BANK' && <p className="text-xs text-center text-text-secondary">Banca de Saque: {withdrawalBankBalance.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</p>}
                        <div><label htmlFor="amount" className={labelClasses}>Valor (R$)</label><input id="amount" type="text" inputMode="decimal" value={amount} onChange={handleNumericChange(setAmount)} className={inputClasses} required /></div>
                        <div><label htmlFor="bookmaker" className={labelClasses}>Casa de Apostas</label><select id="bookmaker" value={bookmaker} onChange={e => setBookmaker(e.target.value)} className={inputClasses}>{PREDEFINED_BOOKMAKERS.map(b => <option key={b} value={b}>{b}</option>)}</select></div>
                    </>
                )}
                {formMode === 'to_withdrawal_bank' && (
                     <>
                        <div><label htmlFor="bookmaker-from" className={labelClasses}>Casa de Origem</label><select id="bookmaker-from" value={bookmaker} onChange={e => setBookmaker(e.target.value)} className={inputClasses}>{bookmakerStats.map(b => <option key={b.name} value={b.name}>{b.name} ({b.availableBalance.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})})</option>)}</select></div>
                        <div><label htmlFor="amount-withdraw" className={labelClasses}>Valor (R$)</label><input id="amount-withdraw" type="text" inputMode="decimal" value={amount} onChange={handleNumericChange(setAmount)} className={inputClasses} required /></div>
                    </>
                )}
                 {formMode === 'transfer' && (
                     <>
                        <div><label htmlFor="bookmaker-transfer-from" className={labelClasses}>De</label><select id="bookmaker-transfer-from" value={fromBookmaker} onChange={e => setFromBookmaker(e.target.value)} className={inputClasses}>{bookmakerStats.map(b => <option key={b.name} value={b.name}>{b.name} ({b.availableBalance.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})})</option>)}</select></div>
                        <div><label htmlFor="bookmaker-transfer-to" className={labelClasses}>Para</label><select id="bookmaker-transfer-to" value={toBookmaker} onChange={e => setToBookmaker(e.target.value)} className={inputClasses}>{PREDEFINED_BOOKMAKERS.map(b => <option key={b} value={b}>{b}</option>)}</select></div>
                        <div><label htmlFor="amount-transfer" className={labelClasses}>Valor (R$)</label><input id="amount-transfer" type="text" inputMode="decimal" value={amount} onChange={handleNumericChange(setAmount)} className={inputClasses} required /></div>
                    </>
                )}
                 {formMode === 'cashout' && (
                    <>
                        <p className="text-xs text-center text-text-secondary">Banca de Saque Disponível: {withdrawalBankBalance.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</p>
                        <div><label htmlFor="amount-cashout" className={labelClasses}>Valor (R$)</label><input id="amount-cashout" type="text" inputMode="decimal" value={amount} onChange={handleNumericChange(setAmount)} className={inputClasses} required /></div>
                    </>
                 )}
            </div>
        );
    }
    
  return (
    <div className="fixed inset-0 bg-probetting-dark/60 backdrop-blur-sm z-50 flex justify-center items-start p-4 animate-fade-in overflow-y-auto custom-scrollbar" onClick={onClose} aria-modal="true" role="dialog">
        <div ref={modalRef} className="bg-probetting-dark/80 backdrop-blur-xl p-6 rounded-xl shadow-2xl w-full max-w-2xl relative border border-border-color my-8 flex flex-col animate-fade-in-up" onClick={e => e.stopPropagation()}>
            <button onClick={onClose} className="absolute top-4 right-4 text-text-secondary hover:text-text-primary transition-colors" aria-label="Fechar modal"><XMarkIcon className="w-6 h-6" /></button>
            
            {view === 'selection' ? (
                 <div className="text-center">
                    <h2 className="text-2xl font-bold font-montserrat text-text-primary mb-2">Nova Operação</h2>
                    <p className="text-text-secondary mb-6">Selecione o tipo de transação que deseja adicionar.</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {OPERATION_MODES.map(op => (
                            <button key={op.mode} onClick={() => { setFormMode(op.mode); setView('form'); }} className="p-4 bg-surface-accent/30 rounded-lg border-2 border-border-color text-center hover:border-brand-primary hover:bg-surface-accent transition-all h-36 flex flex-col justify-center items-center">
                                <div className="text-brand-primary mb-2">{op.icon}</div>
                                <span className="font-semibold text-text-primary text-sm">{op.label}</span>
                                <span className="text-xs text-text-secondary">{op.description}</span>
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <form onSubmit={handleSubmit}>
                    <div className="flex items-center gap-3 mb-6">
                        <button type="button" onClick={() => setView('selection')} className="p-2 -ml-2 text-text-secondary hover:text-text-primary transition rounded-full"><ArrowUturnLeftIcon className="w-5 h-5" /></button>
                        <div>
                            <h2 className="text-2xl font-bold font-montserrat text-text-primary">{getFormTitle(formMode)}</h2>
                            <p className="text-sm text-text-secondary -mt-1">{OPERATION_MODES.find(op => op.mode === formMode)?.description}</p>
                        </div>
                    </div>
                    
                    <div className="space-y-4 mb-6">
                        {renderFormContent()}
                    </div>

                    {formMode !== 'surebet' &&
                        <button type="submit" disabled={!isFormValid} className="w-full flex items-center justify-center gap-2 bg-brand-primary text-probetting-dark font-bold py-3 px-4 rounded-lg shadow-lg transition-transform transform hover:scale-105 shadow-glow-green disabled:bg-surface disabled:text-text-disabled disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none">
                            <BanknotesIcon className="w-5 h-5" />
                            <span>{getButtonText(formMode)}</span>
                        </button>
                    }
                </form>
            )}
        </div>
    </div>
  );
};