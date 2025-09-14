import React from 'react';
import { PlusCircleIcon, ArrowUpTrayIcon, CheckCircleIcon } from './IconComponents';

type UploadState = 'idle' | 'loading' | 'success';

interface GettingStartedProps {
  onStartFresh: () => void;
  onLoadCSV: () => void;
  uploadState: UploadState;
}

const OptionCard: React.FC<{ 
    icon: React.ReactNode; 
    title: string; 
    description: string; 
    onClick: () => void; 
    disabled?: boolean;
    uploadState?: UploadState;
}> = ({ icon, title, description, onClick, disabled = false, uploadState = 'idle' }) => {

    const renderContent = () => {
        if (uploadState === 'loading') {
            return (
                <div className="flex items-center justify-center text-text-secondary">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    <span>Processando...</span>
                </div>
            );
        }
        if (uploadState === 'success') {
            return (
                <div className="flex items-center justify-center text-success">
                    <CheckCircleIcon className="w-6 h-6 mr-2" />
                    <span>Sucesso! Carregando...</span>
                </div>
            );
        }
        return (
            <>
                <div className="text-brand-primary">{icon}</div>
                <div>
                    <p className="font-bold text-text-primary text-base font-montserrat">{title}</p>
                    <p className="text-xs text-text-secondary">{description}</p>
                </div>
            </>
        );
    };

    let cardClasses = "text-left p-4 bg-surface-accent/30 rounded-lg border-2 transition-all duration-200 space-y-2 flex flex-col justify-center items-center text-center h-40";

    if (disabled) {
        cardClasses += " opacity-50 cursor-not-allowed border-border-color bg-surface";
    } else {
        cardClasses += " border-border-color hover:border-brand-primary hover:bg-surface-accent cursor-pointer";
    }

    if(uploadState === 'loading') {
        cardClasses += " !bg-surface-accent/50 !border-border-color";
    }
    if (uploadState === 'success') {
        cardClasses += " !bg-success/20 !border-success/30";
    }


    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={cardClasses}
        >
            {renderContent()}
        </button>
    );
};

export const GettingStarted: React.FC<GettingStartedProps> = ({ onStartFresh, onLoadCSV, uploadState }) => {
    const isInteractionDisabled = uploadState === 'loading' || uploadState === 'success';

    return (
        <div className="w-full space-y-4">
            <h2 className="text-lg font-semibold text-text-primary font-montserrat">Como você quer começar?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <OptionCard 
                    icon={<PlusCircleIcon className="w-8 h-8 mb-2" />}
                    title="Começar do Zero"
                    description="Inicie com uma banca vazia e adicione suas transações."
                    onClick={onStartFresh}
                    disabled={isInteractionDisabled}
                />
                <OptionCard 
                    icon={<ArrowUpTrayIcon className="w-8 h-8 mb-2" />}
                    title="Carregar Histórico (CSV)"
                    description="Continue de onde parou carregando um backup."
                    onClick={onLoadCSV}
                    disabled={isInteractionDisabled}
                    uploadState={uploadState}
                />
            </div>
        </div>
    );
};
