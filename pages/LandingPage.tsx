
import React, { useState, useRef } from 'react';
// FIX: Corrected import path for types.
import { Transaction } from '../types.ts';
import { ProBettingIcon, ExclamationTriangleIcon, InformationCircleIcon } from '../components/IconComponents.tsx';
// FIX: Corrected import path for csvParser.
import { parseCSV, ParsedCsvData } from '../utils/csvParser.ts';
import { GettingStarted } from '../components/GettingStarted.tsx';

interface LandingPageProps {
  onDataLoadSuccess: (data: ParsedCsvData) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onDataLoadSuccess }) => {
  const [uploadState, setUploadState] = useState<'idle' | 'loading' | 'success'>('idle');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadState('loading');
    setError(null);
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const csvText = e.target?.result as string;
        if (!csvText) {
          throw new Error("O arquivo está vazio ou não pôde ser lido.");
        }
        const data = parseCSV(csvText);
        setUploadState('success');
        setTimeout(() => { onDataLoadSuccess(data); }, 1500);
      } catch (err: any) {
        const errorMessage = err.message || 'Falha ao processar o arquivo CSV.';
        setError(`Erro: ${errorMessage}`);
        setUploadState('idle');
        console.error(err);
      }
    };
    
    reader.onerror = () => { 
        setError('Não foi possível ler o arquivo.'); 
        setUploadState('idle'); 
    }
    
    reader.readAsText(file);
    if(event.target) event.target.value = '';
  };

  const triggerFileUpload = () => {
      fileInputRef.current?.click();
  };

  const isInteractionDisabled = uploadState === 'loading' || uploadState === 'success';

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4">
        <main className="z-10 flex flex-col items-center justify-center w-full max-w-lg">
            <div className="w-full bg-surface/80 backdrop-blur-xl p-6 sm:p-8 rounded-xl shadow-2xl border border-border-color text-center">
                <div className="inline-flex items-center justify-center mb-6">
                    <ProBettingIcon className="w-24 h-24" />
                </div>
                <h1 className="text-4xl sm:text-5xl font-extrabold text-text-primary tracking-tight font-montserrat">Bem-vindo à</h1>
                <h2 className="text-3xl sm:text-4xl font-bold text-brand-primary tracking-tight font-montserrat mt-1">PROBETTING BRASIL</h2>
                <p className="text-text-secondary mt-4 mb-8">Sua plataforma de gestão e análise para apostas esportivas.</p>

                <input 
                    type="file" 
                    id="csv-upload-input" 
                    accept=".csv,text/csv" 
                    onChange={handleFileChange} 
                    className="hidden" 
                    aria-hidden="true" 
                    disabled={isInteractionDisabled}
                    ref={fileInputRef}
                />
                
                <GettingStarted 
                    onStartFresh={() => onDataLoadSuccess({ arbitrage: [], simple: [] })}
                    onLoadCSV={triggerFileUpload}
                    uploadState={uploadState}
                />
                
                {error && (
                    <div className="bg-error/10 border border-error/30 text-error text-sm rounded-lg p-4 mt-6 flex items-start gap-3 text-left animate-fade-in">
                        <ExclamationTriangleIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="font-semibold">Erro ao Carregar Arquivo</p>
                            <p className="text-error/80">{error}</p>
                        </div>
                    </div>
                )}
            </div>
            
            <div className="mt-8 w-full max-w-lg bg-surface/80 p-4 rounded-xl border border-border-color flex items-center gap-3 text-sm">
                <InformationCircleIcon className="w-8 h-8 text-info flex-shrink-0" />
                <p className="text-text-secondary">
                    <span className="font-bold text-text-primary">Dica Importante:</span> Lembre-se sempre de <span className="font-semibold text-brand-primary">baixar um backup (CSV)</span> no painel principal antes de sair para salvar seu progresso!
                </p>
            </div>
        </main>
    </div>
  );
};

export default LandingPage;