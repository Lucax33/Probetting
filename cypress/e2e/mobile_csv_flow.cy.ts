/// <reference types="cypress" />

// FIX: The Cypress types reference must be the first line in the file for the TypeScript compiler to correctly recognize Cypress globals.
describe('Fluxo de Upload de CSV e Atualização do Dashboard em Mobile', () => {
  // Configura a viewport para simular um dispositivo móvel antes de cada teste
  beforeEach(() => {
    cy.viewport('iphone-x');
    // Limpa o localStorage para garantir uma sessão limpa
    cy.visit('/', {
      onBeforeLoad(win) {
        win.localStorage.clear();
      },
    });
  });

  it('deve carregar um CSV, atualizar os cards e o calendário corretamente na visão mobile', () => {
    const csvFixturePath = 'mobile_upload_test.csv';

    // --- 1. Ação: Fazer o upload do arquivo CSV ---
    cy.get('input[type="file"]').selectFile(`cypress/fixtures/${csvFixturePath}`, { force: true });

    // Aguarda a mensagem de sucesso e o redirecionamento
    cy.contains('Sucesso! Carregando...').should('be.visible');
    cy.url().should('not.include', 'landing'); // Should navigate away from landing
    cy.contains('h1', 'PROBETTING').should('be.visible');

    // --- 2. Validação: Verificar os cards de estatísticas globais ---
    // Valores baseados no arquivo mobile_upload_test.csv:
    // Banca = 1000 (depósito) + 50 (lucro) - 25 (prejuízo) + 50 (lucro) = 1075
    // Lucro/Prejuízo = 50 - 25 + 50 = 75
    cy.contains('h2', 'Banca Total').parent().next('p').should('contain.text', 'R$ 1.075,00');
    cy.contains('.bg-surface', 'Lucro Total R$').find('.text-3xl').should('contain.text', 'R$ 75,00');

    // --- 3. Validação Extensiva: Navegar e verificar o Calendário ---
    
    // Função para navegar no calendário até encontrar o mês/ano desejado
    const findMonth = (monthYear: string, direction: 'previous' | 'next' = 'previous') => {
        // FIX: Define buttonSelector based on the navigation direction.
        const buttonSelector = direction === 'previous'
            ? 'button[aria-label="Mês anterior"]'
            : 'button[aria-label="Próximo mês"]';
        cy.get('h2.text-lg').then($header => {
            if (!$header.text().toLowerCase().includes(monthYear)) {
                cy.get(buttonSelector).click();
                findMonth(monthYear, direction);
            }
        });
    };
    
    // Navega até Março de 2024
    findMonth('março de 2024');

    // **Verificações para Março de 2024 (visão mobile em lista)**
    cy.contains('h2', 'março de 2024').should('be.visible');
    // Lucro do mês: -25 (loss) + 50 (win profit) = 25
    cy.contains('p', 'Lucro do mês').next('p').should('contain.text', '+R$ 25,00');
    
    // Verifica o dia 10 (lucro)
    cy.contains('button', /10 de março/i).should('be.visible').and('contain.text', 'R$ 50,00');
    // Verifica o dia 5 (prejuízo)
    cy.contains('button', /05 de março/i).should('be.visible').and('contain.text', '-R$ 25,00');


    // **Navega e verifica para Fevereiro de 2024**
    cy.get('button[aria-label="Mês anterior"]').click();
    cy.contains('h2', 'fevereiro de 2024').should('be.visible');
    // Lucro do mês: +50 (win profit)
    cy.contains('p', 'Lucro do mês').next('p').should('contain.text', '+R$ 50,00');

    // Verifica o dia 20 (lucro)
    cy.contains('button', /20 de fevereiro/i).should('be.visible').and('contain.text', 'R$ 50,00');
    // Garante que o dia 15 (depósito) não aparece na lista de dias com lucro/prejuízo
    cy.contains('button', /15 de fevereiro/i).should('not.exist');

    // --- 4. Validação: Verificar a Lista de Transações ---
    cy.get('button').contains('Histórico').click();

    // Limpa o filtro de data para ver todas as transações
    cy.get('button').contains('Limpar todos os filtros').click({ force: true });
    cy.get('div.block.md\\:hidden.space-y-3').children('div').should('have.length', 4);
    // Verifica uma transação específica para garantir que os dados corretos foram carregados
    cy.contains('p.text-text-primary', 'Depósito inicial').should('be.visible');
    cy.contains('span.text-lg', '+ R$ 1.000,00').should('be.visible');
  });
});
