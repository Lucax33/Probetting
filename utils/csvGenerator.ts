import { Transaction } from '../types';

const escapeCsvCell = (cell: any): string => {
    if (cell === null || cell === undefined) {
        return '';
    }
    const str = String(cell);
    if (str.includes(';') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
};

export const generateCSV = (arbitrageTransactions: Transaction[], simpleTransactions: Transaction[]): string => {
    const headers = [
        'Data', 'Tipo', 'Valor', 'Casa de Apostas', 'Descrição', 'Odd', 
        'Surebet ID', 'Fonte', 'Tipo de Aposta', 'Evento/Times', 'Esporte', 'Estratégia', 'Modo App'
    ];
    
    const allTransactions = [
        ...arbitrageTransactions.map(t => ({ ...t, appMode: 'arbitrage' })),
        ...simpleTransactions.map(t => ({ ...t, appMode: 'simple' }))
    ];

    const rows = allTransactions.map(t => [
        t.date.toISOString(),
        t.type,
        String(t.amount).replace('.', ','),
        t.bookmaker || '',
        t.description || '',
        t.odds ? String(t.odds).replace('.', ',') : '',
        t.surebetId || '',
        t.source || '',
        t.betType || '',
        t.eventTeams || '',
        t.sport || '',
        t.strategy || '',
        (t as any).appMode,
    ].map(escapeCsvCell).join(';'));

    return [headers.join(';'), ...rows].join('\n');
};
