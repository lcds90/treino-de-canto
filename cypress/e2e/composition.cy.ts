describe('Advanced Composition Area E2E Test', () => {
  beforeEach(() => {
    cy.visit('http://localhost:9000/');
    cy.get('body').then(($body) => {
      if ($body.find('button.badge-base').length > 0) {
        cy.get('button.badge-base').click();
      }
    });
  });

  it('deve navegar para a página de composição, criar uma música, gerenciar seções e usar a escrita livre', () => {
    // 1. Navega para a página de composição
    cy.contains('Composição').click();
    cy.url().should('include', '/composicao');

    // 2. Verifica que a tela de seleção/criação é exibida
    cy.contains('Suas Composições').should('be.visible');
    cy.get('.new-title-input input').type('Música de Teste Cypress');
    cy.contains('Criar Música').click();

    // 3. Verifica que a área de trabalho da música ativa foi aberta
    cy.get('.title-input input').should('have.value', 'Música de Teste Cypress');
    cy.contains('Sua área de composição está vazia').should('be.visible');

    // 4. Adiciona seções usando o botão "+" na sidebar
    cy.contains('Introdução').parent().find('.q-btn').click();
    cy.contains('#1 - Introdução').should('be.visible');

    cy.contains('Verso').parent().find('.q-btn').first().click();
    cy.contains('#2 - Verso').should('be.visible');

    // 5. Interage com o bloco do Verso (adicionar cifra e letra)
    cy.get('.section-block')
      .eq(1)
      .within(() => {
        // Adiciona acorde
        cy.get('input[label="Progressão de Acordes (ex: Am F C G)"]').type('C G Am F');

        // Digita letra
        cy.get('textarea[placeholder="Digite a letra desta versão..."]').type(
          'Esta é a primeira estrofe de teste.',
        );

        // Cria nova versão/take
        cy.contains('Novo Take').click();

        // Verifica que criou e está na versão 2
        cy.contains('Versão 2 de 2').should('be.visible');

        // Digita letra da nova versão
        cy.get('textarea[placeholder="Digite a letra desta versão..."]').type(
          'Esta é a segunda estrofe de teste alternativo.',
        );

        // Volta para a versão 1
        cy.get('.version-navigator button').first().click();
        cy.contains('Versão 1 de 2').should('be.visible');
        cy.get('textarea[placeholder="Digite a letra desta versão..."]').should(
          'have.value',
          'Esta é a primeira estrofe de teste.',
        );
      });

    // 6. Abre e usa o modal de Escrita Livre
    cy.contains('Escrita Livre').click();
    cy.contains('Escrita Livre (Brainstorm)').should('be.visible');
    cy.get('textarea[placeholder="Comece a digitar sua tempestade de ideias aqui..."]').type(
      'Anotações rápidas para a composição geral.',
    );
    cy.contains('Fechar').click();

    // 7. Retorna à lista de composições
    cy.contains('Músicas').click();
    cy.contains('Suas Composições').should('be.visible');
    cy.contains('Música de Teste Cypress').should('be.visible');
  });
});
