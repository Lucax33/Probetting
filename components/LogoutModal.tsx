import React from 'react';
import { XMarkIcon, ExclamationTriangleIcon, ArrowDownTrayIcon, ArrowRightOnRectangleIcon } from './IconComponents';
import { useModalBehavior } from '../hooks/useModalBehavior';

interface LogoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDownloadAndLogout: () => void;
  onLogoutWithoutSaving: () => void;
}

export const LogoutModal: React.FC<LogoutModalProps> = ({ isOpen, onClose, onDownloadAndLogout, onLogoutWithoutSaving }) => {
  const modalRef = useModalBehavior<HTMLDivElement>(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        ref={modalRef}
        className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-2xl shadow-2xl w-full max-w-md relative border border-glass-edge text-center animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10">
            <ExclamationTriangleIcon className="h-7 w-7 text-red-500" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-bold mt-4 text-text-primary">Sair da Sessão</h2>
        <p className="text-sm text-text-secondary mt-2">
            Tem certeza que deseja sair? Todos os dados da sessão atual serão perdidos.
            Para garantir seu progresso, baixe um backup em CSV.
        </p>
        
        <div className="mt-6 flex flex-col gap-3">
             <button
                type="button"
                onClick={onDownloadAndLogout}
                title="Salvar dados em um arquivo CSV e sair"
                className="w-full inline-flex justify-center items-center gap-2 rounded-md bg-brand-primary px-3 py-2.5 text-sm font-semibold text-black shadow-sm hover:bg-brand-primary-hover transition-colors"
            >
                <ArrowDownTrayIcon className="w-5 h-5"/>
                Baixar CSV e Sair
            </button>
            <button
                type="button"
                onClick={onLogoutWithoutSaving}
                title="Sair da sessão e limpar todos os dados"
                className="w-full inline-flex justify-center items-center gap-2 rounded-md bg-negative px-3 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-500 transition-colors"
            >
                <ArrowRightOnRectangleIcon className="w-5 h-5"/>
                Sair sem Salvar
            </button>
             <button
                type="button"
                onClick={onClose}
                title="Permanecer na sessão"
                className="w-full inline-flex justify-center rounded-md bg-transparent px-3 py-2 text-sm font-semibold text-text-secondary hover:bg-white/5"
            >
                Cancelar
            </button>
        </div>
      </div>
    </div>
  );
};