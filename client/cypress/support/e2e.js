// Accept every window.confirm (used before deleting a vehicle or an account)
Cypress.on('window:confirm', () => true)
