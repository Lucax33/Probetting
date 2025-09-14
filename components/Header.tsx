import React from 'react';
import { ProBettingIcon, ArrowRightOnRectangleIcon } from './IconComponents.tsx';
import { AppMode } from '../App.tsx';

interface HeaderProps {
  onLogout: () => void;
  appMode: AppMode;
  setAppMode: (mode: AppMode) => void;
}

const ModeButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors duration-300 ${
            isActive
            ? 'bg-brand-primary text-probetting-dark shadow-glow-green-sm'
            : 'text-text-secondary hover:bg-surface hover:text-text-primary'
        }`}
    >
        {label}
    </button>
);

export const Header: React.FC<HeaderProps> = ({ onLogout, appMode, setAppMode }) => {
  return (
    <header className="sticky top-0 z-30 bg-probetting-dark/80 backdrop-blur-md border-b border-border-color">
      <div className="container mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[72px]">
          <div className="flex items-center gap-3">
            <ProBettingIcon className="w-12 h-12" />
            <div>
                <h1 className="text-xl md:text-2xl font-bold text-brand-primary tracking-tight font-montserrat">
                PROBETTING
                </h1>
                <p className="text-sm font-semibold text-text-primary -mt-1 tracking-wider">BRASIL</p>
            </div>
          </div>
          
          <div data-tour-id="mode-switcher" className="absolute left-1/2 -translate-x-1/2 bg-surface/50 p-1 rounded-xl border border-border-color hidden md:flex items-center gap-1">
            <ModeButton label="Arbitragem" isActive={appMode === 'arbitrage'} onClick={() => setAppMode('arbitrage')} />
            <ModeButton label="Apostas Simples" isActive={appMode === 'simple'} onClick={() => setAppMode('simple')} />
          </div>

          <button 
            onClick={onLogout}
            data-tour-id="logout-button"
            className="flex items-center gap-2 px-4 py-2 border-2 border-border-color text-text-secondary font-semibold rounded-lg text-sm hover:border-brand-primary hover:text-brand-primary transition-all duration-300" 
            title="Sair da sessão" 
            aria-label="Sair da sessão"
          >
            <ArrowRightOnRectangleIcon className="w-5 h-5" />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
        
        {/* Mobile Mode Switcher */}
        <div data-tour-id="mode-switcher-mobile" className="md:hidden flex items-center justify-center pb-2">
           <div className="bg-surface/50 p-1 rounded-xl border border-border-color flex items-center gap-1 w-full max-w-sm">
             <ModeButton label="Arbitragem" isActive={appMode === 'arbitrage'} onClick={() => setAppMode('arbitrage')} />
             <ModeButton label="Apostas Simples" isActive={appMode === 'simple'} onClick={() => setAppMode('simple')} />
           </div>
        </div>
      </div>
    </header>
  );
};