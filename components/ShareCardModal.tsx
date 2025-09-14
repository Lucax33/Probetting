import React, { useRef, useState } from 'react';
import { ShareCard } from './ShareCard.tsx';
import { XMarkIcon, ArrowDownTrayIcon, ShareIcon } from './IconComponents.tsx';
import { DailySummaryStats } from '../hooks/useBankroll.ts';
import { useModalBehavior } from '../hooks/useModalBehavior.ts';

interface ShareCardModalProps {
  stats: DailySummaryStats;
  onClose: () => void;
}

export const ShareCardModal: React.FC<ShareCardModalProps> = ({ stats, onClose }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const modalRef = useModalBehavior<HTMLDivElement>(true, onClose);


  const getCardAsBlob = (scaleFactor = 2): Promise<Blob | null> => {
    return new Promise((resolve) => {
      if (!svgRef.current) {
        resolve(null);
        return;
      }

      const svgNode = svgRef.current;
      const svgString = new XMLSerializer().serializeToString(svgNode);
      const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(svgBlob);

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = (svgNode.width.baseVal.value || 540) * scaleFactor;
        canvas.height = (svgNode.height.baseVal.value || 540) * scaleFactor;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }
        URL.revokeObjectURL(url);
        
        canvas.toBlob((pngBlob) => {
            resolve(pngBlob);
        }, 'image/png');
      };
      img.onerror = () => {
        console.error("Failed to load SVG image for canvas conversion");
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    });
  };

  const handleDownload = async () => {
    setIsProcessing(true);
    const blob = await getCardAsBlob();
    setIsProcessing(false);
    if (!blob) return;

    const pngUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = pngUrl;
    const dateStr = stats.date.toISOString().split('T')[0];
    a.download = `resumo_diario_${dateStr}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(pngUrl);
  };

  const handleShare = async () => {
    setIsProcessing(true);
    const blob = await getCardAsBlob();
    setIsProcessing(false);
    if (!blob) return;

    const dateStr = stats.date.toISOString().split('T')[0];
    const file = new File([blob], `resumo_diario_${dateStr}.png`, { type: 'image/png' });

    if (navigator.share && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: 'Resumo Diário de Apostas',
          text: `Confira meu resultado de hoje!`,
          files: [file],
        });
      } catch (error) {
        console.error('Erro ao compartilhar:', error);
        // Fallback to download if user cancels share dialog
        handleDownload();
      }
    } else {
      // Fallback for browsers that don't support Web Share API
      handleDownload();
    }
  };
  
  const canShare = typeof navigator.share === 'function';

  if (!stats) return null;

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        ref={modalRef}
        className="bg-slate-900/50 backdrop-blur-xl p-4 sm:p-6 rounded-2xl shadow-2xl w-full max-w-xl relative border border-glass-edge animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-text-secondary hover:text-text-primary transition-colors"
          aria-label="Fechar modal"
        >
          <XMarkIcon className="w-6 h-6" />
        </button>
        <h3 className="text-xl font-bold mb-4 text-text-primary text-center">Prévia do Card de Resumo</h3>
        
        <div className="flex justify-center items-center p-4 bg-black/20 rounded-lg">
            <ShareCard ref={svgRef} stats={stats} />
        </div>

        <div className="mt-4 flex flex-col sm:flex-row gap-3">
            {canShare && (
                <button
                    onClick={handleShare}
                    disabled={isProcessing}
                    className="w-full flex items-center justify-center gap-3 bg-brand-primary hover:bg-brand-primary-hover text-black font-bold py-3 px-4 rounded-md transition duration-300 shadow-lg disabled:bg-white/10"
                >
                    <ShareIcon className="w-5 h-5" />
                    <span>{isProcessing ? 'Processando...' : 'Compartilhar'}</span>
                </button>
            )}
             <button
                onClick={handleDownload}
                disabled={isProcessing}
                className={`w-full flex items-center justify-center gap-3 font-bold py-3 px-4 rounded-md transition duration-300 shadow-lg ${canShare ? 'bg-white/10 hover:bg-white/20 text-text-primary' : 'bg-brand-primary hover:bg-brand-primary-hover text-black'} disabled:bg-white/5`}
            >
                <ArrowDownTrayIcon className="w-5 h-5" />
                <span>{isProcessing ? 'Processando...' : 'Baixar PNG'}</span>
            </button>
        </div>
      </div>
    </div>
  );
};