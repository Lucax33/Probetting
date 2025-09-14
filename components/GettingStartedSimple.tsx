import React from 'react';
import { PlusCircleIcon, BanknotesIcon } from './IconComponents.tsx';

interface GettingStartedSimpleProps {
  onDeposit: () => void;
}

export const GettingStartedSimple: React.FC<GettingStartedSimpleProps> = ({ onDeposit }) => {
    return (
        <div className="w-full flex flex-col items-center justify-center text-center mt-8 animate-fade-in-up">
            <div className="bg-surface p-8 rounded-xl border border-border-color max-w-md">
                <div className="p-3 bg-brand-primary/10 rounded-full inline-block mb-4">
                    <BanknotesIcon className="w-10 h-10 text-brand-primary" />
                </div>
                <h1 className="text-2xl font-bold text-text-primary font-montserrat">Banca de Apostas Simples</h1>
                <p className="text-text-secondary mt-2 mb-6">Sua banca para apostas simples ainda não foi iniciada. Faça um depósito para começar a registrar e analisar suas operações.</p>
                
                <button
                    onClick={onDeposit}
                    className="w-full flex items-center justify-center gap-3 font-bold text-base py-3 px-6 rounded-md shadow-lg transition-all duration-300 ease-in-out bg-brand-primary hover:opacity-90 text-probetting-dark transform hover:-translate-y-1 shadow-glow-green"
                >
                    <PlusCircleIcon className="w-6 h-6" />
                    <span>Fazer Primeiro Depósito</span>
                </button>
            </div>
        </div>
    );
};