import React from 'react';
import { XMarkIcon, ExclamationTriangleIcon, TrashIcon } from './IconComponents';
import { useModalBehavior } from '../hooks/useModalBehavior';

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}

export const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({ isOpen, onClose, onConfirm, title, message }) => {
  const modalRef = useModalBehavior<HTMLDivElement>(isOpen, onClose);

  if (!isOpen) return null;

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
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error/10">
          <ExclamationTriangleIcon className="h-7 w-7 text-error" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-bold mt-4 text-text-primary font-montserrat">{title}</h2>
        <p className="text-sm text-text-secondary mt-2">
          {message}
        </p>
        
        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:gap-3 gap-2">
           <button
              type="button"
              onClick={onClose}
              title="Cancelar"
              className="w-full inline-flex justify-center rounded-md bg-surface px-3 py-2.5 text-sm font-semibold text-text-primary shadow-sm hover:bg-surface-accent transition-colors"
          >
              Cancelar
          </button>
          <button
              type="button"
              onClick={onConfirm}
              title="Confirmar exclusão"
              className="w-full inline-flex justify-center items-center gap-2 rounded-md bg-error px-3 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-500 transition-colors"
          >
              <TrashIcon className="w-5 h-5"/>
              Confirmar Exclusão
          </button>
        </div>
      </div>
    </div>
  );
};
