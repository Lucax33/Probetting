import { useMemo } from 'react';
import { Transaction, TransactionType } from '../types';
import { BOOKMAKER_SPECIFIC_THRESHOLDS, BOOKMAKER_CATEGORIES } from '../constants';

type FactorDetail = { value: string; };

export interface BookmakerRiskProfile {
    name: string;
    riskLevel: number; // Final, decayed risk percentage
}

export interface DetailedRiskProfile extends BookmakerRiskProfile {
    rawRiskLevel: number;
    daysInactive: number;
    accumulatedPoints: number;
    limitationThreshold: number;
    surebetCount: number;
    averageRoi: number;
    category: keyof typeof BOOKMAKER_CATEGORIES;
}

export interface RiskData {
    riskLevel: number;
    riskLabel: 'Baixo' | 'Moderado' | 'Alto' | 'Nenhum';
    riskZone: 'SAUDAVEL' | 'ATENCAO' | 'ELEVADO' | 'NENHUM';
    recommendations: string[];
    detailedProfiles: DetailedRiskProfile[];
}

// Determines how many "stress points" a surebet adds based on its profitability (ROI).
// High ROI bets are much more suspicious to bookmakers.
const getPointsForSurebet = (roi: number): number => {
    if (roi <= 1.5) return 10;   // Low-risk, common surebet
    if (roi <= 3.5) return 25;   // Moderate risk, more noticeable
    return 50;                   // High risk, very suspicious
};


const useRiskManager = (transactions: Transaction[]): RiskData => {
    return useMemo(() => {
        // FIX: Explicitly type the constant to guide TypeScript's type inference.
        const surebetOperations: Transaction[][] = Object.values(transactions.reduce((acc, t) => {
            if (t.surebetId && t.bookmaker) {
                if (!acc[t.surebetId]) acc[t.surebetId] = [];
                acc[t.surebetId].push(t);
            }
            return acc;
        }, {} as Record<string, Transaction[]>)).filter(legs => legs.length > 1);

        const emptyState: RiskData = {
            riskLevel: 0,
            riskLabel: 'Nenhum',
            riskZone: 'NENHUM',
            recommendations: ["Nenhuma operação de surebet detectada. Comece a operar para ver sua análise de risco."],
            detailedProfiles: [],
        };

        if (surebetOperations.length === 0) {
            return emptyState;
        }

        const uniqueBookmakersInSurebets = [...new Set(surebetOperations.flatMap(legs => legs.map(l => l.bookmaker)).filter(Boolean) as string[])];
        
        const today = new Date();

        const detailedProfiles: DetailedRiskProfile[] = uniqueBookmakersInSurebets.map(bookmakerName => {
            const relevantOps = surebetOperations
                .filter(legs => legs.some(l => l.bookmaker === bookmakerName))
                .sort((a, b) => new Date(b[0].date).getTime() - new Date(a[0].date).getTime());

            const lastBetDate = relevantOps.length > 0 ? new Date(relevantOps[0][0].date) : today;
            const timeDiff = today.getTime() - lastBetDate.getTime();
            const daysInactive = Math.floor(timeDiff / (1000 * 3600 * 24));
            
            let totalPoints = 0;
            let totalRoi = 0;
            let resolvedCount = 0;

            relevantOps.forEach(legs => {
                const totalStake = legs.reduce((sum, leg) => sum + leg.amount, 0);
                const isResolved = legs.every(l => l.type === TransactionType.WIN || l.type === TransactionType.LOSS);
                
                let roi = 0;
                if (isResolved) {
                    const winningLeg = legs.find(leg => leg.type === TransactionType.WIN);
                    if (winningLeg) {
                        const payout = winningLeg.amount * (winningLeg.odds || 1);
                        const profit = payout - totalStake;
                        roi = totalStake > 0 ? (profit / totalStake) * 100 : 0;
                        totalRoi += roi;
                        resolvedCount++;
                    }
                }
                // Even for unresolved bets, we estimate an average ROI to accumulate points.
                const estimatedRoi = isResolved ? roi : 1.5; // Assume 1.5% for open bets
                totalPoints += getPointsForSurebet(estimatedRoi);
            });

            const averageRoi = resolvedCount > 0 ? totalRoi / resolvedCount : 0;
            const category = BOOKMAKER_CATEGORIES[bookmakerName] || 'MODERATE';
            // Use the new, specific threshold for the bookmaker. Fallback to a moderate default if not defined.
            const limitationThreshold = BOOKMAKER_SPECIFIC_THRESHOLDS[bookmakerName] || 2500;
            
            const rawRiskLevel = Math.min(100, (totalPoints / limitationThreshold) * 100);
            
            // Apply cooldown multiplier: 5% decay per day, capped at 50% reduction (10 days)
            const cooldownMultiplier = Math.max(0.5, 1 - (daysInactive * 0.05));
            const finalRiskLevel = Math.round(rawRiskLevel * cooldownMultiplier);
            
            return {
                name: bookmakerName,
                riskLevel: finalRiskLevel,
                rawRiskLevel: rawRiskLevel,
                daysInactive,
                accumulatedPoints: Math.round(totalPoints),
                limitationThreshold,
                surebetCount: relevantOps.length,
                averageRoi,
                category
            };
        }).sort((a, b) => b.riskLevel - a.riskLevel);

        if (detailedProfiles.length === 0) {
            return emptyState;
        }

        const highestRiskProfile = detailedProfiles[0];
        const globalRiskLevel = highestRiskProfile.riskLevel;
        
        let globalRiskLabel: RiskData['riskLabel'] = 'Baixo';
        let globalRiskZone: RiskData['riskZone'] = 'SAUDAVEL';
        let recommendations: string[] = [];

        const baseRecs = [
            "Seu risco diminui 5% a cada 24h sem operar em uma casa. Uma pausa é a forma mais eficaz de reduzir seu perfil."
        ];

        if (globalRiskLevel <= 30) {
            globalRiskLabel = 'Baixo';
            globalRiskZone = 'SAUDAVEL';
            recommendations = ["Excelente! Você está operando em um nível saudável. Mantenha essa estratégia para maximizar a longevidade de suas contas."];
        } else if (globalRiskLevel <= 60) {
            globalRiskLabel = 'Moderado';
            globalRiskZone = 'ATENCAO';
            recommendations = [`Atenção: Seu perfil em ${highestRiskProfile.name} está ficando visível. Considere operar com ROIs menores (<1.5%) nesta casa.`, "Reduza a frequência das apostas."];
        } else {
            globalRiskLabel = 'Alto';
            globalRiskZone = 'ELEVADO';
            recommendations = [`PAUSA RECOMENDADA em ${highestRiskProfile.name} por 7-14 dias para 'esfriar' sua conta.`, "Mude suas operações para casas mais tolerantes, como as do grupo Pinnacle/Betfair."];
        }

        if (highestRiskProfile.daysInactive > 0) {
            recommendations.unshift(`Ótimo! Sua pausa de ${highestRiskProfile.daysInactive} dia(s) em '${highestRiskProfile.name}' já está reduzindo seu risco.`);
        }

        return {
            riskLevel: globalRiskLevel,
            riskLabel: globalRiskLabel,
            riskZone: globalRiskZone,
            recommendations: [...recommendations, ...baseRecs],
            detailedProfiles,
        };

    }, [transactions]);
};

export default useRiskManager;