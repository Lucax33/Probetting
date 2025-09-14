/// <reference types="cypress" />

// FIX: The Cypress types reference must be the first line in the file for the TypeScript compiler to correctly recognize Cypress globals.
describe('Mobile E2E - Cenários Específicos', () => {
  beforeEach(() => {
    cy.viewport('iphone-x');
    cy.visit('/', {
      onBeforeLoad(win) {
        win.localStorage.clear();
      },
    });
  });

  describe('Upload de CSV Mobile - Cenários de Erro', () => {
    it('deve exibir uma mensagem de erro clara ao tentar carregar um CSV malformado', () => {
      const malformedCsvFixture = 'malformed_test.csv';

      // Ação: Fazer o upload do arquivo CSV inválido
      cy.get('input[type="file"]').selectFile(`cypress/fixtures/${malformedCsvFixture}`, { force: true });

      // Verificação: O feedback de carregamento aparece e depois o erro é exibido
      cy.contains('Processando...').should('be.visible');
      
      // A mensagem de erro específica deve aparecer
      cy.contains('Erro ao Carregar Arquivo').should('be.visible');
      cy.contains('Nenhuma transação válida foi encontrada no arquivo. Verifique se as colunas e os dados estão no formato esperado.').should('be.visible');

      // O botão de upload deve se tornar ativo novamente
      cy.get('button').contains('Carregar Histórico (CSV)').should('not.be.disabled');
    });
  });

  describe('Calendário Mobile - Interatividade', () => {
    beforeEach(() => {
        // Carrega dados de teste antes de cada teste neste contexto
        const calendarDataFixture = 'calendar_interaction_test.csv';
        cy.get('input[type="file"]').selectFile(`cypress/fixtures/${calendarDataFixture}`, { force: true });
        cy.url().should('not.include', '/landing');
    });

    // FIX: Refactored duplicated helper function to the describe scope for better code reuse.
    const findMonth = (monthYear: string) => {
        cy.get('h2.text-lg').then($header => {
            if (!$header.text().toLowerCase().includes(monthYear)) {
                cy.get('button[aria-label="Mês anterior"]').click();
                findMonth(monthYear);
            }
        });
    };

    it('deve abrir o modal de Resumo Diário ao tocar em um dia na lista', () => {
        // Função para navegar até o mês correto (Julho de 2024)
        findMonth('julho de 2024');

        // Ação: Tocar no dia 10 de julho, que teve atividade
        cy.contains('button', /10 de julho/i).click();

        // Verificação: O modal de Resumo Diário deve abrir com os dados corretos
        cy.contains('h2', 'Resumo Diário').should('be.visible');
        cy.contains('quarta-feira, 10 de julho de 2024').should('be.visible');
        // Lucro do dia: (20 * 0.5) - 15 = -5
        cy.contains('div', 'Lucro do Dia').find('p.text-xl').should('contain.text', '-R$ 5,00');

        // Fecha o modal para o próximo teste
        cy.get('button[aria-label="Fechar modal"]').click();
        cy.contains('h2', 'Resumo Diário').should('not.exist');
    });

    it('deve abrir o modal de Resumo Mensal ao tocar no cabeçalho de lucro', () => {
        findMonth('julho de 2024');

        // Ação: Tocar no header de lucro do mês
        cy.contains('Lucro do mês').parent().click();

        // Verificação: O modal de Resumo Mensal deve abrir com os dados corretos
        cy.contains('h2', 'Resumo Mensal').should('be.visible');
        cy.contains('julho de 2024').should('be.visible');
        // Lucro do mês: -5 + (50 * 0.8) = 35
        cy.contains('div', 'Lucro do Mês').find('p.text-2xl').should('contain.text', 'R$ 35,00');
    });
  });
});
