
// A list of commonly used bookmakers for dropdowns.
export const PREDEFINED_BOOKMAKERS: string[] = [
  'Bet365', 'Betano', 'Pinnacle', 'Betfair', '1xBet', 'Sportingbet',
  'Betway', '888sport', 'Unibet', 'Bodog', 'Rivalo', 'Dafabet',
  'Marathonbet', '188Bet', 'Sbobet', 'Outra'
];

// A list of common sports for dropdowns in transaction forms.
export const PREDEFINED_SPORTS: string[] = [
    "Futebol", "Basquete", "Tênis", "Vôlei", "Futebol Americano",
    "MMA", "Boxe", "eSports", "Corridas de Cavalos", "Outro"
];

// Thresholds for when a bookmaker is likely to limit an account, in "stress points".
// Higher values mean the bookmaker is more tolerant.
export const BOOKMAKER_SPECIFIC_THRESHOLDS: Record<string, number> = {
    'Pinnacle': 10000,
    'Betfair': 8000,
    'Bet365': 2000,
    'Betano': 1800,
    'Sportingbet': 1500,
    // A moderate default will be applied for others not listed here.
};

// General tolerance level of bookmakers to arbitrage and professional betting.
export const BOOKMAKER_CATEGORIES: Record<string, 'PROFESSIONAL' | 'MODERATE' | 'RECREATIONAL'> = {
    'Pinnacle': 'PROFESSIONAL',
    'Betfair': 'PROFESSIONAL',
    'Bet365': 'RECREATIONAL',
    'Betano': 'RECREATIONAL',
    'Sportingbet': 'RECREATIONAL',
    // A moderate default will be applied for others.
};
