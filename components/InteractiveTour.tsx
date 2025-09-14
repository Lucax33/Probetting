import React, { useState, useEffect, useLayoutEffect } from 'react';
import { ProBettingIcon, SparklesIcon, XMarkIcon } from './IconComponents';

type Persona = 'beginner' | 'professional';
type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

interface TourStep {
  elementId: string;
  mobileElementId?: string;
  content: {
    beginner: string;
    professional: string;
  };
  position: TooltipPosition;
  mobilePosition?: TooltipPosition;
}

const TOUR_STEPS: TourStep[] = [
  {
    elementId: 'bankroll-summary',
    content: {
      beginner: 'Este é o seu saldo total, a soma de todo o dinheiro que você tem nas casas de apostas e na sua banca de saque.',
      professional: 'Aqui está sua Banca Total. Acompanhe a liquidez distribuída entre as bookies e sua reserva de saque.',
    },
    position: 'bottom',
  },
  {
    elementId: 'kpi-dashboard',
    content: {
      beginner: 'Esses cards mostram seus resultados de forma rápida: quanto você lucrou, seu retorno sobre o investimento (ROI) e sua taxa de acerto.',
      professional: 'Monitore seus KPIs principais: Lucro/Prejuízo, ROI, Win Rate e volume de operações para uma análise de performance instantânea.',
    },
    position: 'bottom',
  },
  {
    elementId: 'mode-switcher',
    mobileElementId: 'mode-switcher-mobile',
    content: {
      beginner: 'Use estes botões para alternar entre a gestão de \'Arbitragem\' (surebets) e \'Apostas Simples\' (apostas de valor).',
      professional: 'Alterne a visualização do dashboard entre o módulo de Arbitragem e o de Apostas Simples para uma gestão segmentada.',
    },
    position: 'bottom',
  },
  {
    elementId: 'add-transaction-btn',
    content: {
      beginner: 'Clique aqui sempre que fizer uma nova aposta, depósito ou saque para manter tudo organizado.',
      professional: 'Este é o seu ponto de entrada para registrar novas operações, depósitos, saques e transferências entre casas.',
    },
    position: 'left',
  },
  {
    elementId: 'calendar-view',
    content: {
      beginner: 'O calendário mostra o seu lucro ou prejuízo de cada dia. Os dias verdes foram bons, os vermelhos, ruins.',
      professional: 'Use o calendário para uma análise visual da sua performance diária. Clique em um dia para ver o resumo detalhado daquela data.',
    },
    position: 'left',
  },
  {
    elementId: 'open-bets',
    content: {
      beginner: 'Aqui ficam suas apostas que ainda não foram finalizadas. Quando o jogo acabar, venha aqui para registrar o resultado (vitória ou derrota).',
      professional: 'Gerencie suas posições em aberto. Resolva apostas e surebets para atualizar seu P/L e balanço das casas.',
    },
    position: 'bottom',
  },
  {
    elementId: 'main-tabs',
    content: {
      beginner: 'Navegue por estas abas para ver gráficos de performance, analisar o risco de ser limitado pelas casas e ver todo o seu histórico de apostas.',
      professional: 'Utilize as abas para aprofundar sua análise: performance gráfica, gestão de risco de limitação e consulta detalhada do seu histórico de transações.',
    },
    position: 'bottom',
  },
  {
    elementId: 'logout-button',
    content: {
      beginner: 'MUITO IMPORTANTE! Antes de sair, clique aqui e escolha \'Baixar CSV e Sair\' para salvar todo o seu progresso. Seus dados não são salvos automaticamente.',
      professional: 'Lembrete Crucial: Use sempre a opção \'Baixar CSV e Sair\' ao fazer logout para garantir um backup completo dos seus dados. A sessão atual não é persistida.',
    },
    position: 'left',
    mobilePosition: 'bottom',
  },
];

interface TooltipProps {
  step: TourStep;
  persona: Persona;
  current: number;
  total: number;
  onNext: () => void;
  onPrev: () => void;
  onFinish: () => void;
}

const Tooltip: React.FC<TooltipProps> = ({ step, persona, current, total, onNext, onPrev, onFinish }) => {
  const [style, setStyle] = useState<React.CSSProperties>({ opacity: 0 });
  const [arrowClass, setArrowClass] = useState('');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useLayoutEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    
    const elementId = isMobile && step.mobileElementId ? step.mobileElementId : step.elementId;
    const element = document.querySelector(`[data-tour-id="${elementId}"]`);
    if (!element) return;
    
    element.classList.add('tour-highlight');
    element.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });

    const position = isMobile && step.mobilePosition ? step.mobilePosition : step.position;

    const updatePosition = () => {
        const rect = element.getBoundingClientRect();
        const tooltipStyle: React.CSSProperties = { opacity: 1, transform: 'scale(1)' };
        let newArrowClass = '';

        const tooltipWidth = 320;
        const tooltipHeight = 150; // Approximate height

        let topPos: number = 0;
        let leftPos: number = 0;

        switch (position) {
            case 'bottom':
                topPos = rect.bottom + 16;
                leftPos = rect.left + rect.width / 2 - tooltipWidth / 2;
                newArrowClass = 'bottom';
                break;
            case 'top':
                topPos = rect.top - tooltipHeight - 16;
                leftPos = rect.left + rect.width / 2 - tooltipWidth / 2;
                newArrowClass = 'top';
                break;
            case 'left':
                topPos = rect.top + rect.height / 2 - tooltipHeight / 2;
                leftPos = rect.left - tooltipWidth - 16;
                newArrowClass = 'left';
                break;
            case 'right':
                topPos = rect.top + rect.height / 2 - tooltipHeight / 2;
                leftPos = rect.right + 16;
                newArrowClass = 'right';
                break;
        }

        // Adjust for viewport edges
        if (leftPos < 8) {
            leftPos = 8;
        }
        if (leftPos + tooltipWidth > window.innerWidth - 8) {
             leftPos = window.innerWidth - tooltipWidth - 8;
        }
        
        tooltipStyle.top = `${topPos}px`;
        tooltipStyle.left = `${leftPos}px`;
        
        setStyle(tooltipStyle);
        setArrowClass(newArrowClass);
    }
    
    // Initial position calculation and then on resize
    updatePosition();
    window.addEventListener('resize', updatePosition);

    return () => {
      element.classList.remove('tour-highlight');
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('resize', handleResize);
    };
  }, [step, isMobile]);

  return (
    <div className="tour-tooltip animate-fade-in-up" style={style}>
      <div className={`tour-tooltip-arrow ${arrowClass}`}></div>
      <p className="text-sm mb-4 text-text-primary">{step.content[persona]}</p>
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-text-secondary">{current + 1} / {total}</span>
            <button onClick={onFinish} className="text-xs text-text-secondary hover:text-text-primary transition underline">Pular Tour</button>
        </div>
        <div className="flex items-center gap-2">
          {current > 0 && <button onClick={onPrev} className="text-sm font-semibold text-text-secondary hover:text-text-primary transition">Anterior</button>}
          {current < total - 1 ? (
            <button onClick={onNext} className="px-4 py-1.5 bg-brand-primary text-probetting-dark text-sm font-bold rounded-md hover:opacity-90 transition">Próximo</button>
          ) : (
            <button onClick={onFinish} className="px-4 py-1.5 bg-brand-primary text-probetting-dark text-sm font-bold rounded-md hover:opacity-90 transition">Concluir</button>
          )}
        </div>
      </div>
    </div>
  );
};


const PersonaSelector: React.FC<{ onSelect: (persona: Persona) => void; onSkip: () => void; }> = ({ onSelect, onSkip }) => (
    <div className="fixed inset-0 bg-probetting-dark/90 z-[10001] flex items-center justify-center p-4 animate-fade-in">
        <div className="w-full max-w-lg bg-surface p-8 rounded-xl border border-border-color text-center animate-fade-in-up">
            <SparklesIcon className="w-12 h-12 mx-auto text-brand-primary mb-4" />
            <h1 className="text-2xl font-bold text-text-primary font-montserrat">Bem-vindo à PROBETTING BRASIL!</h1>
            <p className="text-text-secondary mt-2 mb-6">Para personalizar sua experiência, como você se descreve?</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button onClick={() => onSelect('beginner')} className="p-6 bg-surface-accent/50 rounded-lg border-2 border-border-color text-left hover:border-brand-primary transition">
                    <h2 className="font-bold text-lg text-text-primary">Apostador Iniciante</h2>
                    <p className="text-sm text-text-secondary mt-1">Estou começando e quero aprender os conceitos básicos.</p>
                </button>
                <button onClick={() => onSelect('professional')} className="p-6 bg-surface-accent/50 rounded-lg border-2 border-border-color text-left hover:border-brand-primary transition">
                    <h2 className="font-bold text-lg text-text-primary">Apostador Profissional</h2>
                    <p className="text-sm text-text-secondary mt-1">Busco otimizar minha performance e analisar dados avançados.</p>
                </button>
            </div>
             <div className="mt-8">
                <button onClick={onSkip} className="text-sm text-text-secondary hover:text-text-primary transition underline">
                    Pular apresentação
                </button>
            </div>
        </div>
    </div>
);

export const InteractiveTour: React.FC<{ onFinish: () => void }> = ({ onFinish }) => {
  const [persona, setPersona] = useState<Persona | null>(null);
  const [stepIndex, setStepIndex] = useState(0);

  if (!persona) {
    return <PersonaSelector onSelect={setPersona} onSkip={onFinish} />;
  }
  
  const currentStep = TOUR_STEPS[stepIndex];

  return (
    <>
      <div className="tour-overlay" onClick={onFinish}>
         <button onClick={onFinish} className="absolute top-4 right-4 text-white p-2 bg-black/30 rounded-full hover:bg-black/50 transition">
            <XMarkIcon className="w-6 h-6" />
        </button>
      </div>
      <Tooltip 
        step={currentStep}
        persona={persona}
        current={stepIndex}
        total={TOUR_STEPS.length}
        onNext={() => setStepIndex(i => i + 1)}
        onPrev={() => setStepIndex(i => i - 1)}
        onFinish={onFinish}
      />
    </>
  );
};