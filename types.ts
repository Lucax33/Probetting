
export enum TransactionType {
  DEPOSIT = 'DEPOSIT',
  WITHDRAWAL = 'WITHDRAWAL', // Move from bookmaker to withdrawal bank
  WIN = 'WIN',
  LOSS = 'LOSS',
  OPEN = 'OPEN',
  CASHOUT = 'CASHOUT', // Final withdrawal from the system
}

export interface Transaction {
  id: string;
  date: Date;
  type: TransactionType;
  amount: number; // For DEPOSIT, WIN, LOSS, OPEN, CASHOUT, WITHDRAWAL it's the value.
  bookmaker?: string;
  description?: string;
  odds?: number;
  surebetId?: string;
  source?: 'EXTERNAL' | 'WITHDRAWAL_BANK'; // For DEPOSIT
  betType?: string; // e.g., 'Surebet', 'Single'
  eventTeams?: string; // e.g., 'Team A vs Team B'
  sport?: string; // e.g., 'Futebol'
  strategy?: string; // e.g., 'Handicap Asiático'
}

export interface TransactionWithBalance extends Transaction {
  runningBalance: number;
}

export interface GlobalBankrollStats {
  currentBankroll: number;
  totalProfitLoss: number;
  roi: number;
  winRate: number;
  totalWins: number;
  totalLosses: number;
}

export interface BookmakerStats {
  name: string;
  balance: number;
  availableBalance: number;
  openBetsAmount: number;
  initialDeposit: number;
  profitLoss: number;
}
