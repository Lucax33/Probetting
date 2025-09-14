import { Transaction, TransactionType } from '../types';

export interface ParsedCsvData {
  arbitrage: (Omit<Transaction, 'id'>)[];
  simple: (Omit<Transaction, 'id'>)[];
}

export const parseCSV = (csvText: string): ParsedCsvData => {
    const lines = csvText.trim().split(/\r?\n/);
    if (lines.length < 2) {
        throw new Error("Arquivo CSV inválido ou vazio.");
    }

    const headerLine = lines.shift()!;
    // Auto-detect delimiter
    const delimiter = headerLine.includes(';') ? ';' : ',';
    const rawHeaders = headerLine.split(delimiter).map(h => h.trim().replace(/"/g, ''));

    const headerMapping: { [key: string]: string } = {
        'Data': 'Date',
        'Tipo': 'Type',
        'Valor': 'Amount',
        'Casa de Apostas': 'Bookmaker',
        'Descrição': 'Description',
        'Odd': 'Odds',
        'Surebet ID': 'Surebet ID',
        'Fonte': 'Source',
        'Tipo de Aposta': 'Bet Type',
        'Evento/Times': 'Event/Teams',
        'Esporte': 'Sport',
        'Estratégia': 'Strategy',
        'Modo App': 'App Mode',
        // English headers for backward compatibility
        'Date': 'Date',
        'Type': 'Type',
        'Amount': 'Amount',
        'Bookmaker': 'Bookmaker',
        'Description': 'Description',
        'Odds': 'Odds',
        'Source': 'Source',
        'Bet Type': 'Bet Type',
        'Event/Teams': 'Event/Teams',
        'Sport': 'Sport',
        'Strategy': 'Strategy',
        'App Mode': 'App Mode'
    };
    
    const header = rawHeaders.map(h => headerMapping[h] || h);
    const hasAppModeColumn = header.includes('App Mode');
    
    const arbitrage: (Omit<Transaction, 'id'>)[] = [];
    const simple: (Omit<Transaction, 'id'>)[] = [];
    
    lines.forEach(line => {
        if (!line.trim()) return;
        const values = line.split(delimiter);
        const row: any = {};
        header.forEach((col, index) => {
            row[col] = values[index] ? values[index].trim().replace(/"/g, '') : '';
        });

        const amountStr = row.Amount?.replace(',', '.');
        if (!row.Date || !row.Type || !row.Amount || isNaN(parseFloat(amountStr))) {
            console.warn('Linha do CSV ignorada por falta de dados essenciais:', line);
            return;
        }
        
        const transaction: Omit<Transaction, 'id'> = {
            date: new Date(row.Date),
            type: row.Type as TransactionType,
            amount: parseFloat(amountStr),
            bookmaker: row.Bookmaker || undefined,
            description: row.Description || undefined,
            odds: row.Odds ? parseFloat(row.Odds.replace(',', '.')) : undefined,
            surebetId: row['Surebet ID'] || undefined,
            source: row.Source as any || undefined,
            betType: row['Bet Type'] || undefined,
            eventTeams: row['Event/Teams'] || undefined,
            sport: row.Sport || undefined,
            strategy: row.Strategy || undefined,
        };
        
        if (hasAppModeColumn) {
            if (row['App Mode'] === 'simple') {
                simple.push(transaction);
            } else {
                arbitrage.push(transaction);
            }
        } else {
            // Fallback for older CSVs without the 'App Mode' column
            const universalTypes = [TransactionType.DEPOSIT, TransactionType.WITHDRAWAL, TransactionType.CASHOUT];
            const isBet = [TransactionType.WIN, TransactionType.LOSS, TransactionType.OPEN].includes(transaction.type);

            if (universalTypes.includes(transaction.type)) {
                // Capital management transactions apply to both modes in legacy CSVs
                arbitrage.push(transaction);
                simple.push(transaction);
            } else if (isBet && !transaction.surebetId) {
                // A bet without a surebet ID is a simple bet
                simple.push(transaction);
            } else {
                // A bet with a surebet ID is an arbitrage leg
                arbitrage.push(transaction);
            }
        }
    });

    if (arbitrage.length === 0 && simple.length === 0) {
        throw new Error("Nenhuma transação válida foi encontrada no arquivo. Verifique se as colunas e os dados estão no formato esperado.");
    }

    return { arbitrage, simple };
};