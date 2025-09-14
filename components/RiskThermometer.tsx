import React, { useMemo } from 'react';
import { DetailedRiskProfile } from '../hooks/useRiskManager';
import { FireIcon, InformationCircleIcon, ChartPieIcon, PauseCircleIcon, SparklesIcon, CheckCircleIcon, ExclamationTriangleIcon } from './IconComponents';

interface RiskThermometerProps {
    detailedProfile: DetailedRiskProfile | null;
}

const Recommendation: React.FC<{ text: string }> = ({ text }) => {
    const getIcon = () => {
        const lowerText = text.toLowerCase();
        if (lowerText.startsWith('pausa recomendada')) return <PauseCircleIcon className="w-5 h-5 text-error" />;
        if (lowerText.startsWith('atenção')) return <ExclamationTriangleIcon className="w-5 h-5 text-yellow-400" />;
        if (lowerText.startsWith('ótimo') || lowerText.startsWith('excelente')) return <CheckCircleIcon className="w-5 h-5 text-success" />;
        return <InformationCircleIcon className="w-5 h-5 text-info" />;
    };

    return (
        <li className="flex items-start gap-3">
            <div className="mt-1 flex-shrink-0">{getIcon()}</div>
            <p className="text-text-secondary text-sm">{text}</p>
        </li>
    );
};

const Metric: React.FC<{ label: string; value: string | number; icon: React.ReactNode }> = ({ label, value, icon }) => (
    <div className="flex items-center gap-3 bg-surface-accent/40 p-2.5 rounded-lg border border-border-color/70">
        <div className="text-brand-primary">{icon}</div>
        <div>
            <p className="text-xs text-text-secondary">{label}</p>
            <p className="font-bold text-sm text-text-primary">{value}</p>
        </div>
    </div>
);


export const RiskThermometer: React.FC<RiskThermometerProps> = ({ detailedProfile }) => {

    if (!detailedProfile) {
         return (
             <div className="bg-surface p-6 rounded-lg border border-border-color flex flex-col justify-center items-center text-center min-h-[300px]">
                <div className="p-3 rounded-xl bg-surface-accent/50 mb-4">
                    <FireIcon className="w-8 h-8 text-text-secondary" />
                </div>
                <h2 className="text-xl font-bold mb-2 text-text-primary font-montserrat">Análise de Risco</h2>
                <p className="text-sm text-text-secondary max-w-xs">Selecione uma casa de apostas para ver sua análise detalhada e recomendações.</p>
            </div>
        );
    }
    
    // FIX: Generate recommendations locally based on the profile, as the `recommendations` property does not exist on DetailedRiskProfile.
    const recommendations = useMemo(() => {
        if (!detailedProfile) return [];

        const recs: string[] = [];
        const baseRecs = [
            "Seu risco diminui 5% a cada 24h sem operar em uma casa. Uma pausa é a forma mais eficaz de reduzir seu perfil."
        ];

        if (detailedProfile.riskLevel <= 30) {
            recs.push("Excelente! Você está operando em um nível saudável. Mantenha essa estratégia para maximizar a longevidade de suas contas.");
        } else if (detailedProfile.riskLevel <= 60) {
            recs.push(`Atenção: Seu perfil em ${detailedProfile.name} está ficando visível. Considere operar com ROIs menores (<1.5%) nesta casa.`);
            recs.push("Reduza a frequência das apostas.");
        } else {
            // FIX: Corrected typo in recommendation string from "RECOMENDEDA" to "RECOMENDADA".
            recs.push(`PAUSA RECOMENDADA em ${detailedProfile.name} por 7-14 dias para 'esfriar' sua conta.`);
            recs.push("Mude suas operações para casas mais tolerantes, como as do grupo Pinnacle/Betfair.");
        }

        if (detailedProfile.daysInactive > 0) {
            recs.unshift(`Ótimo! Sua pausa de ${detailedProfile.daysInactive} dia(s) em '${detailedProfile.name}' já está reduzindo seu risco.`);
        }
        
        return [...recs, ...baseRecs];
    }, [detailedProfile]);
    
    const { name, riskLevel, accumulatedPoints, limitationThreshold, daysInactive, averageRoi } = detailedProfile;

    const riskColor = useMemo(() => {
        if (riskLevel <= 30) return 'bg-success';
        if (riskLevel <= 60) return 'bg-yellow-400';
        return 'bg-error';
    }, [riskLevel]);
    
     const riskTextColor = useMemo(() => {
        if (riskLevel <= 30) return 'text-success';
        if (riskLevel <= 60) return 'text-yellow-400';
        return 'text-error';
    }, [riskLevel]);
    
    const riskLabel = useMemo(() => {
        if (riskLevel <= 30) return 'Baixo';
        if (riskLevel <= 60) return 'Moderado';
        return 'Alto';
    }, [riskLevel]);


    return (
        <div className="bg-surface p-4 sm:p-6 rounded-lg border border-border-color space-y-5">
            <div>
                <h2 className="text-xl font-bold text-text-primary font-montserrat">Termômetro de Risco</h2>
                <p className="text-sm text-text-secondary">Acompanhe a 'saúde' da sua conta em <span className="font-semibold text-brand-primary">{name}</span>.</p>
            </div>

            <div className="flex items-end gap-4">
                <div className="w-16 h-48 bg-surface-accent rounded-lg flex flex-col justify-end p-1.5 border border-border-color">
                    <div 
                        className={`w-full rounded-md transition-all duration-700 ease-out ${riskColor}`}
                        style={{ height: `${riskLevel}%` }}
                    />
                </div>
                <div className="flex-1">
                    <p className={`text-5xl font-bold font-mono ${riskTextColor}`}>{riskLevel}%</p>
                    <p className={`text-lg font-semibold ${riskTextColor}`}>{riskLabel}</p>
                    <p className="text-xs text-text-secondary mt-1">Nível de estresse da conta</p>
                </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
                <Metric label="Pontos de Estresse" value={`${accumulatedPoints} / ${limitationThreshold}`} icon={<FireIcon className="w-5 h-5" />} />
                <Metric label="Dias Inativo" value={daysInactive} icon={<PauseCircleIcon className="w-5 h-5" />} />
                <Metric label="ROI Médio Surebets" value={`${averageRoi.toFixed(2)}%`} icon={<ChartPieIcon className="w-5 h-5" />} />
                <Metric label="Total de Surebets" value={detailedProfile.surebetCount} icon={<SparklesIcon className="w-5 h-5" />} />
            </div>

             <div>
                <h3 className="text-base font-bold text-text-primary mb-2">Recomendações</h3>
                <ul className="space-y-3">
                   {recommendations.map((rec, index) => <Recommendation key={index} text={rec} />)}
                </ul>
            </div>
        </div>
    );
};