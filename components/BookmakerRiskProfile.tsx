import React from 'react';
import { BookmakerRiskProfile as BookmakerRiskProfileType } from '../hooks/useRiskManager';
import { ChartPieIcon } from './IconComponents';

interface BookmakerRiskProfileProps {
    profiles: BookmakerRiskProfileType[];
    selectedBookmaker: string | null;
    onSelectBookmaker: (name: string) => void;
}

const getRiskColorClasses = (level: number): { text: string; bg: string; } => {
    if (level <= 30) return { text: 'text-success', bg: 'bg-success' };
    if (level <= 60) return { text: 'text-yellow-400', bg: 'bg-yellow-400' };
    return { text: 'text-error', bg: 'bg-error' };
};

const RiskItem: React.FC<BookmakerRiskProfileType & { isSelected: boolean; onSelect: () => void; }> = ({ name, riskLevel, isSelected, onSelect }) => {
    const { text, bg } = getRiskColorClasses(riskLevel);

    return (
        <li>
            <button
                onClick={onSelect}
                title={`Ver detalhes de risco para ${name}`}
                className={`w-full p-3 rounded-lg border-2 text-left transition-all duration-200 ${isSelected ? 'border-brand-primary bg-surface-accent shadow-lg' : 'border-border-color hover:border-border-color/70 bg-surface-accent/40'}`}
            >
                <div className="flex items-center justify-between gap-4">
                    <span className="font-semibold text-text-primary text-sm truncate">{name}</span>
                    <span className={`font-mono font-bold text-sm ${text}`}>{riskLevel}%</span>
                </div>
                <div className="mt-2 w-full bg-surface rounded-full h-1.5 overflow-hidden">
                    <div
                        className={`h-1.5 rounded-full ${bg} transition-all duration-500 ease-out`}
                        style={{ width: `${riskLevel}%` }}
                    ></div>
                </div>
            </button>
        </li>
    );
};

export const BookmakerRiskProfile: React.FC<BookmakerRiskProfileProps> = ({ profiles, selectedBookmaker, onSelectBookmaker }) => {
    if (!profiles || profiles.length === 0) {
        return null;
    }

    return (
        <div className="bg-surface p-4 sm:p-6 rounded-lg border border-border-color">
            <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-brand-primary/10 rounded-xl">
                    <ChartPieIcon className="w-6 h-6 text-brand-primary" />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-text-primary font-montserrat">Perfil de Risco por Casa</h3>
                    <p className="text-sm text-text-secondary">Clique para ver os detalhes.</p>
                </div>
            </div>
            <ul className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar pr-1">
                {profiles.map(profile => (
                    <RiskItem 
                        key={profile.name} 
                        {...profile}
                        isSelected={profile.name === selectedBookmaker}
                        onSelect={() => onSelectBookmaker(profile.name)}
                    />
                ))}
            </ul>
        </div>
    );
};
