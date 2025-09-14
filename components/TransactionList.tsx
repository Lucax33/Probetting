
import React from 'react';
// FIX: Corrected import path for types.
import { TransactionType, TransactionWithBalance } from '../types.ts';
import { ArrowDownCircleIcon, ArrowUpCircleIcon, MinusCircleIcon, PlusCircleIcon, ClockIcon, BuildingLibraryIcon, TrashIcon } from './IconComponents.tsx';

interface TransactionListProps {
  transactions: TransactionWithBalance[];
  isFiltered: boolean;
  onDelete: (transactionId: string) => void;
}

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

const typeConfig = {
    [TransactionType.DEPOSIT]: { label: 'Depósito', color: 'text-info', icon: <PlusCircleIcon className="w-5 h-5"/> },
    [TransactionType.WITHDRAWAL]: { label: 'Mover p/ Saque', color: 'text-warning', icon: <MinusCircleIcon className="w-5 h-5"/> },
    [TransactionType.WIN]: { label: 'Vitória', color: 'text-success', icon: <ArrowUpCircleIcon className="w-5 h-5"/> },
    [TransactionType.LOSS]: { label: 'Derrota', color: 'text-error', icon: <ArrowDownCircleIcon className="w-5 h-5"/> },
    [TransactionType.OPEN]: { label: 'Aberta', color: 'text-warning', icon: <ClockIcon className="w-5 h-5"/> },
    [TransactionType.CASHOUT]: { label: 'Saque Final', color: 'text-info', icon: <BuildingLibraryIcon className="w-5 h-5"/> },
};

const getAmountDisplay = (transaction: TransactionWithBalance) => {
    switch(transaction.type) {
        case TransactionType.WIN:
            const profit = transaction.amount * ((transaction.odds || 1) - 1);
            return { text: `+ ${formatCurrency(profit)}`, color: 'text-success'};
        case TransactionType.LOSS:
        case TransactionType.OPEN:
            return { text: `- ${formatCurrency(transaction.amount)}`, color: 'text-error' };
        case TransactionType.DEPOSIT:
            return { text: `+ ${formatCurrency(transaction.amount)}`, color: 'text-info'};
        case TransactionType.WITHDRAWAL:
            return { text: `( ${formatCurrency(transaction.amount)} )`, color: 'text-warning' };
        case TransactionType.CASHOUT:
            return { text: `- ${formatCurrency(transaction.amount)}`, color: 'text-info' };
        default:
            return { text: formatCurrency(transaction.amount), color: 'text-text-primary' };
    }
};

const TransactionRow: React.FC<{ transaction: TransactionWithBalance; onDelete: (transactionId: string) => void; }> = ({ transaction, onDelete }) => {
    const {label, color, icon} = typeConfig[transaction.type];
    const amountDisplay = getAmountDisplay(transaction);
    
    return (
        <tr className="border-b border-border-color/50 hover:bg-surface-accent transition-colors group">
            <td className="p-3 text-sm text-text-secondary whitespace-nowrap">{transaction.date.toLocaleDateString('pt-BR')}</td>
            <td className="p-3">
                <div className={`flex items-center gap-2 font-semibold ${color}`}>
                    {icon}
                    <span>{label}</span>
                </div>
            </td>
            <td className="p-3 text-text-primary">{transaction.description || '-'}</td>
            <td className="p-3 text-text-primary">{transaction.bookmaker || '-'}</td>
            <td className={`p-3 font-mono text-right whitespace-nowrap ${amountDisplay.color}`}>
                {amountDisplay.text}
            </td>
            <td className="p-3 text-right">
                <span className="font-mono text-right whitespace-nowrap text-text-primary">
                    {transaction.runningBalance.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}
                </span>
            </td>
            <td className="p-3 text-right">
                 <button 
                    onClick={() => onDelete(transaction.id)}
                    className="text-text-secondary/50 hover:text-error transition-colors opacity-0 group-hover:opacity-100 p-1"
                    aria-label="Remover transação"
                    title="Remover transação"
                 >
                    <TrashIcon className="w-5 h-5" />
                </button>
            </td>
        </tr>
    );
}

const TransactionCard: React.FC<{ transaction: TransactionWithBalance; onDelete: (transactionId: string) => void; }> = ({ transaction, onDelete }) => {
    const {label, color, icon} = typeConfig[transaction.type];
    const amountDisplay = getAmountDisplay(transaction);

    return (
        <div className="bg-surface/50 border border-border-color rounded-lg p-4 space-y-3">
            <div className="flex justify-between items-start">
                <div>
                    <div className={`flex items-center gap-2 font-bold ${color}`}>
                        {icon}
                        <span>{label}</span>
                    </div>
                    <p className="text-xs text-text-secondary mt-1">{transaction.date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                </div>
                 <button 
                    onClick={() => onDelete(transaction.id)}
                    className="text-text-secondary/60 hover:text-error transition-colors p-1 -m-1"
                    aria-label="Remover transação"
                    title="Remover transação"
                 >
                    <TrashIcon className="w-5 h-5" />
                </button>
            </div>
            
            <p className="text-text-primary text-base">{transaction.description || 'Transação sem descrição'}</p>

            <div className="flex flex-wrap text-sm gap-x-4 gap-y-1">
                {transaction.bookmaker && <p><span className="text-text-secondary">Casa:</span> <span className="font-semibold text-text-primary">{transaction.bookmaker}</span></p>}
                {transaction.betType && <p><span className="text-text-secondary">Aposta:</span> <span className="font-semibold text-text-primary">{transaction.betType}</span></p>}
                {transaction.odds && <p><span className="text-text-secondary">Odd:</span> <span className="font-semibold text-text-primary">@{transaction.odds.toFixed(2)}</span></p>}
            </div>

            <div className="pt-3 mt-3 border-t border-border-color flex justify-between items-center">
                <span className="text-sm text-text-secondary">Saldo: {formatCurrency(transaction.runningBalance)}</span>
                <span className={`text-lg font-mono font-bold ${amountDisplay.color}`}>
                    {amountDisplay.text}
                </span>
            </div>
        </div>
    );
}

const MemoizedTransactionRow = React.memo(TransactionRow);
const MemoizedTransactionCard = React.memo(TransactionCard);

export const TransactionList: React.FC<TransactionListProps> = ({ transactions, isFiltered, onDelete }) => {
  return (
      <div>
        <div className="overflow-x-auto custom-scrollbar hidden md:block">
            <table className="w-full text-left">
            <thead className="border-b-2 border-border-color text-xs text-text-secondary uppercase tracking-wider font-montserrat">
                <tr>
                <th className="p-3 font-semibold">Data</th>
                <th className="p-3 font-semibold">Tipo</th>
                <th className="p-3 font-semibold">Descrição</th>
                <th className="p-3 font-semibold">Casa</th>
                <th className="p-3 font-semibold text-right">Valor (R$)</th>
                <th className="p-3 font-semibold text-right">Saldo</th>
                <th className="p-3 font-semibold text-right">Ações</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-border-color/50">
                {transactions.map((t) => (
                    <MemoizedTransactionRow key={t.id} transaction={t} onDelete={onDelete} />
                ))}
            </tbody>
            </table>
        </div>

        <div className="block md:hidden space-y-3">
             {transactions.map((t) => (
                <MemoizedTransactionCard key={t.id} transaction={t} onDelete={onDelete} />
            ))}
        </div>

        {transactions.length === 0 && (
            <div className="text-center py-12 text-text-secondary">
                <p className="font-semibold text-lg text-text-primary mb-1">
                    {isFiltered ? 'Nenhuma transação encontrada' : 'Sem Transações'}
                </p>
                <p>
                    {isFiltered ? 'Não há transações para os filtros selecionados.' : 'Seu histórico de transações aparecerá aqui.'}
                </p>
            </div>
        )}
      </div>
  );
};