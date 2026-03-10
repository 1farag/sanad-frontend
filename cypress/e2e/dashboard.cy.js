describe('SANAD Platform End-to-End Test', () => {
  it('Should load the dashboard successfully', () => {
    cy.visit('/');
    cy.contains('SANAD').should('be.visible');
    cy.contains('Projects Overview').should('be.visible');
  });

  it('Should open the New Project modal and create a project', () => {
    cy.visit('/');
    
    // Click New Project button
    cy.contains('New Project').click();
    
    // Ensure modal is visible
    cy.contains('Create AI-Managed Project').should('be.visible');

    // Fill the form
    const projectName = `Automated E2E Project ${Date.now()}`;
    cy.get('input[placeholder="e.g. Riyadh Metro Setup"]').type(projectName);
    cy.get('input[placeholder="500000"]').type('1200000');
    cy.get('input[placeholder="6"]').type('12');
    cy.get('textarea[placeholder="Describe the project goals, risks, and dependencies..."]').type('This is a highly automated testing project. We need to evaluate the AI\'s capability to handle automated inputs and give proper risk assessment.');

    // Submit form
    cy.contains('Launch Project').click();

    // Verify it appears in the dashboard
    cy.contains(projectName).should('be.visible');
    
    // Verify it is in analyzing state or has AI insights
    cy.get('.grid').contains(projectName).parents('.bg-surface').within(() => {
        cy.contains('Budget');
        cy.contains('1,200,000 SAR');
        // It might be ANALYZING or ANALYZED depending on AI speed, but let's just check it exists.
    });
  });
});