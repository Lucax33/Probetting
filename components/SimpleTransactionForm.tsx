import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Transaction, TransactionType, BookmakerStats } from '../types.ts';
import { 
    XMarkIcon, BanknotesIcon, ArrowUpTrayIcon, ArrowDownTrayIcon, 
    BuildingLibraryIcon, ArrowUturnLeftIcon, PlusCircleIcon, ArrowPathIcon, ExclamationTriangleIcon 
} from './IconComponents.tsx';
import { PREDEFINED_BOOKMAKERS, PREDEFINED_SPORTS } from '../constants.ts';
import { useModalBehavior } from '../hooks/useModalBehavior.ts';

interface SimpleTransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  onAddMultipleTransactions: (transactions: Omit<Transaction, 'id'>[]) => void;
  withdrawalBankBalance: number;
  bookmakerStats: BookmakerStats[];
}

type FormMode = 'deposit' | 'to_withdrawal_bank' | 'bet' | 'cashout' | 'transfer';
type DepositSource = 'EXTERNAL' | 'WITHDRAWAL_BANK';

const OPERATION_MODES: { mode: FormMode; label: string; description: string; icon: React.ReactNode }[] = [
    { mode: 'deposit', label: 'Depósito', description: 'Adicionar fundos a uma casa.', icon: <ArrowUpTrayIcon className="w-8 h-8" /> },
    { mode: 'bet', label: 'Aposta', description: 'Registrar uma nova aposta simples.', icon: <PlusCircleIcon className="w-8 h-8" /> },
    { mode: 'to_withdrawal_bank', label: 'Mover p/ Saque', description: 'Da casa para a banca de saque.', icon: <ArrowDownTrayIcon className="w-8 h-8" /> },
    { mode: 'transfer', label: 'Transferência', description: 'Mover saldo entre duas casas.', icon: <ArrowPathIcon className="w-8 h-8" /> },
    { mode: 'cashout', label: 'Saque Final', description: 'Retirar fundos do sistema.', icon: <BuildingLibraryIcon className="w-8 h-8" /> },
];

const inputClasses = "w-full bg-surface border-2 border-border-color rounded-lg p-3 text-text-primary text-base focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition min-h-[48px] disabled:bg-surface/50 disabled:cursor-not-allowed";
const labelClasses = "block text-sm font-medium text-text-secondary mb-1.5 font-montserrat";

export const SimpleTransactionForm: React.FC<SimpleTransactionFormProps> = ({ isOpen, onClose, onAddTransaction, onAddMultipleTransactions, withdrawalBankBalance, bookmakerStats }) => {
  const [view, setView] = useState<'selection' | 'form'>('selection');
  const [formMode, setFormMode] = useState<FormMode>('bet');
  // Common fields
  const [amount, setAmount] = useState('');
  const [bookmaker, setBookmaker] = useState(PREDEFINED_BOOKMAKERS[0]);
  const [description, setDescription] = useState('');
  const [transactionDate, setTransactionDate] = useState(new Date().toISOString().slice(0, 16));
  // Bet specific fields
  const [odds, setOdds] = useState('');
  const [sport, setSport] = useState(PREDEFINED_SPORTS[0]); // Default to Futebol
  const [eventTeams, setEventTeams] = useState('');
  const [strategy, setStrategy] = useState('');
  // Deposit specific fields
  const [depositSource, setDepositSource] = useState<DepositSource>('EXTERNAL');
  // Transfer specific fields
  const [fromBookmaker, setFromBookmaker] = useState(bookmakerStats[0]?.name || PREDEFINED_BOOKMAKERS[0]);
  const [toBookmaker, setToBookmaker] = useState(PREDEFINED_BOOKMAKERS[1]);
  
  const modalRef = useModalBehavior<HTMLDivElement>(isOpen, onClose);
  
  const resetForm = useCallback(() => {
      setAmount('');
      setOdds('');
      setDescription('');
      setBookmaker(PREDEFINED_BOOKMAKERS[0]);
      setFromBookmaker(bookmakerStats[0]?.name || PREDEFINED_BOOKMAKERS[0]);
      setToBookmaker(PREDEFINED_BOOKMAKERS[1]);
      setDepositSource('EXTERNAL');
      setTransactionDate(new Date().toISOString().slice(0, 16));
      setSport(PREDEFINED_SPORTS[0]);
      setEventTeams('');
      setStrategy('');
  }, [bookmakerStats]);
  
  useEffect(() => {
    if (isOpen) {
      resetForm();
      setView('selection');
    }
  }, [isOpen, resetForm]);

  const handleNumericChange = (setter: (value: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.value === '' || /^[0-9]*[.,]?[0-9]*$/.test(e.target.value)) setter(e.target.value); };
  const parsedAmount = useMemo(() => parseFloat(amount.replace(',', '.')), [amount]);
  const parsedOdds = useMemo(() => parseFloat(odds.replace(',', '.')), [odds]);
  
  const isFormValid = useMemo(() => {
      if (isNaN(parsedAmount) || parsedAmount <= 0) return false;
      if (formMode === 'bet') {
          if (isNaN(parsedOdds) || parsedOdds <= 1) return false;
          const sourceBookie = bookmakerStats.find(b => b.name === bookmaker);
          if (!sourceBookie || parsedAmount > sourceBookie.availableBalance) return false;
      }
      if (formMode === 'deposit' && depositSource === 'WITHDRAWAL_BANK' && parsedAmount > withdrawalBankBalance) return false;
      if (formMode === 'to_withdrawal_bank' || formMode === 'transfer') {
         const sourceBookie = bookmakerStats.find(b => b.name === (formMode === 'transfer' ? fromBookmaker : bookmaker));
         if (!sourceBookie || parsedAmount > sourceBookie.availableBalance) return false;
      }
      if (formMode === 'cashout' && parsedAmount > withdrawalBankBalance) return false;
      return true;
  }, [formMode, parsedAmount, parsedOdds, depositSource, withdrawalBankBalance, bookmaker, fromBookmaker, bookmakerStats]);

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!isFormValid) return;

      let transaction: Omit<Transaction, 'id'> | null = null;
      const date = new Date(transactionDate);

      switch(formMode) {
          case 'deposit':
              transaction = { date, type: TransactionType.DEPOSIT, amount: parsedAmount, bookmaker, description: description || 'Depósito', source: depositSource };
              break;
          case 'bet':
              transaction = { date, type: TransactionType.OPEN, amount: parsedAmount, bookmaker, odds: parsedOdds, description: description || 'Aposta Simples', sport, eventTeams, strategy };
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
      }
      if (transaction) onAddTransaction(transaction);
      
      onClose();
  };

  if (!isOpen) return null;

  const getFormTitle = (mode: FormMode) => OPERATION_MODES.find(op => op.mode === mode)?.label || 'Nova Operação';
  const getButtonText = (mode: FormMode) => `Confirmar ${getFormTitle(mode)}`;
  
  const selectedBookmakerForBet = bookmakerStats.find(b => b.name === bookmaker);
  const isBetAmountInvalid = formMode === 'bet' && selectedBookmakerForBet && parsedAmount > selectedBookmakerForBet.availableBalance;
    
  const renderFormContent = () => {
        switch(formMode) {
            case 'deposit': return (
                <div className="space-y-4">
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
                </div>
            );
            case 'bet': return (
                <div className="space-y-4">
                     <div><label htmlFor="sport-bet" className={labelClasses}>Esporte</label><select id="sport-bet" value={sport} onChange={e => setSport(e.target.value)} className={inputClasses}>{PREDEFINED_SPORTS.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
                     <div><label htmlFor="event-teams-bet" className={labelClasses}>Evento / Times</label><input id="event-teams-bet" type="text" value={eventTeams} onChange={e => setEventTeams(e.target.value)} className={inputClasses} placeholder="Ex: Flamengo vs Vasco" /></div>
                     <div><label htmlFor="strategy-bet" className={labelClasses}>Estratégia de Entrada</label><input id="strategy-bet" type="text" value={strategy} onChange={e => setStrategy(e.target.value)} className={inputClasses} placeholder="Ex: Handicap Asiático -1.5, Ambos Marcam" /></div>
                     <div><label htmlFor="bookmaker-bet" className={labelClasses}>Casa de Apostas</label><select id="bookmaker-bet" value={bookmaker} onChange={e => setBookmaker(e.target.value)} className={inputClasses}>{bookmakerStats.length > 0 ? bookmakerStats.map(b => <option key={b.name} value={b.name}>{b.name} ({b.availableBalance.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})})</option>) : PREDEFINED_BOOKMAKERS.map(b=><option key={b} value={b}>{b}</option>)}</select></div>
                     <div className="grid grid-cols-2 gap-3">
                         <div>
                            <label htmlFor="amount-bet" className={labelClasses}>Valor (R$)</label>
                            <input id="amount-bet" type="text" inputMode="decimal" value={amount} onChange={handleNumericChange(setAmount)} className={`${inputClasses} ${isBetAmountInvalid ? 'border-error focus:ring-error' : ''}`} required />
                         </div>
                         <div><label htmlFor="odds-bet" className={labelClasses}>Odd</label><input id="odds-bet" type="text" inputMode="decimal" value={odds} onChange={handleNumericChange(setOdds)} className={inputClasses} required /></div>
                     </div>
                     {isBetAmountInvalid && (
                        <div className="flex items-center gap-2 text-xs text-error font-semibold pt-1">
                            <ExclamationTriangleIcon className="w-4 h-4" />
                            <span>Saldo insuficiente. Disponível: {selectedBookmakerForBet?.availableBalance.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</span>
                        </div>
                      )}
                </div>
            );
            case 'to_withdrawal_bank': return (
                <div className="space-y-4">
                    <div><label htmlFor="bookmaker-from" className={labelClasses}>Casa de Origem</label><select id="bookmaker-from" value={bookmaker} onChange={e => setBookmaker(e.target.value)} className={inputClasses}>{bookmakerStats.map(b => <option key={b.name} value={b.name}>{b.name} ({b.availableBalance.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})})</option>)}</select></div>
                    <div><label htmlFor="amount-withdraw" className={labelClasses}>Valor (R$)</label><input id="amount-withdraw" type="text" inputMode="decimal" value={amount} onChange={handleNumericChange(setAmount)} className={inputClasses} required /></div>
                </div>
            );
            case 'transfer': return (
                <div className="space-y-4">
                    <div><label htmlFor="bookmaker-transfer-from" className={labelClasses}>De</label><select id="bookmaker-transfer-from" value={fromBookmaker} onChange={e => setFromBookmaker(e.target.value)} className={inputClasses}>{bookmakerStats.map(b => <option key={b.name} value={b.name}>{b.name} ({b.availableBalance.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})})</option>)}</select></div>
                    <div><label htmlFor="bookmaker-transfer-to" className={labelClasses}>Para</label><select id="bookmaker-transfer-to" value={toBookmaker} onChange={e => setToBookmaker(e.target.value)} className={inputClasses}>{PREDEFINED_BOOKMAKERS.map(b => <option key={b} value={b}>{b}</option>)}</select></div>
                    <div><label htmlFor="amount-transfer" className={labelClasses}>Valor (R$)</label><input id="amount-transfer" type="text" inputMode="decimal" value={amount} onChange={handleNumericChange(setAmount)} className={inputClasses} required /></div>
                </div>
            );
            case 'cashout': return (
                <div className="space-y-4">
                    <p className="text-xs text-center text-text-secondary">Banca de Saque Disponível: {withdrawalBankBalance.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</p>
                    <div><label htmlFor="amount-cashout" className={labelClasses}>Valor (R$)</label><input id="amount-cashout" type="text" inputMode="decimal" value={amount} onChange={handleNumericChange(setAmount)} className={inputClasses} required /></div>
                </div>
            );
            default: return null;
        }
  }

  return (
    <div className="fixed inset-0 bg-probetting-dark/60 backdrop-blur-sm z-50 flex justify-center items-start p-4 animate-fade-in overflow-y-auto custom-scrollbar" onClick={onClose} aria-modal="true" role="dialog">
        <div ref={modalRef} className="bg-probetting-dark/80 backdrop-blur-xl p-6 rounded-xl shadow-2xl w-full max-w-lg relative border border-border-color my-8 flex flex-col animate-fade-in-up" onClick={e => e.stopPropagation()}>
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
                        { formMode !== 'bet' &&
                            <div>
                                <label htmlFor="description" className={labelClasses}>Descrição (Opcional)</label>
                                <input id="description" type="text" value={description} onChange={e => setDescription(e.target.value)} className={inputClasses} placeholder="Ex: Bônus de boas-vindas" />
                            </div>
                        }
                        <div>
                            <label htmlFor="transaction-date" className={labelClasses}>Data e Hora da Transação</label>
                            <input id="transaction-date" type="datetime-local" value={transactionDate} onChange={e => setTransactionDate(e.target.value)} className={`${inputClasses} text-text-secondary`} required />
                        </div>
                        {renderFormContent()}
                    </div>

                    <button type="submit" disabled={!isFormValid} className="w-full flex items-center justify-center gap-2 bg-brand-primary text-probetting-dark font-bold py-3 px-4 rounded-lg shadow-lg transition-transform transform hover:scale-105 shadow-glow-green disabled:bg-surface disabled:text-text-disabled disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none">
                        <BanknotesIcon className="w-5 h-5" />
                        <span>{getButtonText(formMode)}</span>
                    </button>
                </form>
            )}
        </div>
    </div>
  );
};