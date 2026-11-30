// End-to-end test of the main user journey in Stack Motors.
// Run the server (port 3000) and the client (port 5173) first, then: npm run cy:run
describe('Stack Motors – main user journey', () => {
  const email = `cypress${Date.now()}@stackmotors.test`
  const password = 'secret123'

  it('shows the landing page with the site name and logo', () => {
    cy.visit('/')
    cy.get('img[alt="Stack Motors logo"]').should('be.visible')
    cy.contains('STACK').should('be.visible')
    cy.contains('Every car on your lot').should('be.visible')
    cy.screenshot('01-landing')
  })

  it('protects private pages', () => {
    cy.visit('/profile')
    cy.url().should('include', '/signin')
  })

  it('signs up, manages a vehicle and the profile, then deletes the account', () => {
    // Sign up (user Create)
    cy.visit('/signup')
    cy.get('input[name=name]').type('Cypress Tester')
    cy.get('input[name=email]').type(email)
    cy.get('input[name=password]').type(password)
    cy.contains('button', 'Create account').click()
    cy.url().should('include', '/inventory')
    cy.contains('My Profile').should('be.visible')

    // Create a vehicle
    cy.contains('+ Add vehicle').click()
    cy.get('input[name=make]').type('Toyota')
    cy.get('input[name=model]').type('Corolla Cypress')
    cy.get('input[name=year]').type('2021')
    cy.get('input[name=mileage]').type('48200')
    cy.get('input[name=price]').type('21995')
    cy.get('input[name=color]').type('Silver')
    cy.contains('button', 'Add vehicle').click()
    cy.url().should('include', '/inventory')
    cy.contains('2021 Toyota Corolla Cypress').should('be.visible')

    // Read the vehicle details
    cy.contains('a', '2021 Toyota Corolla Cypress').click()
    cy.contains('h1', '2021 Toyota Corolla Cypress').should('be.visible')
    cy.contains('$21,995').should('be.visible')
    cy.screenshot('02-vehicle-details')

    // Update the vehicle
    cy.contains('Edit vehicle').click()
    cy.get('input[name=price]').clear().type('20995')
    cy.get('select[name=status]').select('Reserved')
    cy.contains('button', 'Save changes').click()
    cy.url().should('include', '/inventory')

    // Filter by status
    cy.contains('button', 'Reserved').click()
    cy.contains('2021 Toyota Corolla Cypress').should('be.visible')
    cy.contains('$20,995').should('be.visible')
    cy.contains('button', 'All').click()

    // Delete the vehicle
    cy.contains('.car', 'Corolla Cypress').within(() => cy.contains('button', 'Delete').click())
    cy.contains('2021 Toyota Corolla Cypress').should('not.exist')

    // Read and update the profile (user Read + Update)
    cy.contains('My Profile').click()
    cy.contains('h1', 'Cypress Tester').should('be.visible')
    cy.contains('Edit profile').click()
    cy.get('input[name=name]').clear().type('Cypress Tester Updated')
    cy.contains('button', 'Save changes').click()
    cy.contains('Your profile was updated.').should('be.visible')
    cy.contains('h1', 'Cypress Tester Updated').should('be.visible')
    cy.screenshot('03-profile-updated')

    // Delete the account (user Delete) – the user is signed out
    cy.contains('button', 'Delete account').click()
    cy.url().should('eq', Cypress.config('baseUrl') + '/')
    cy.contains('Sign in').should('be.visible')

    // The deleted account can no longer sign in
    cy.visit('/signin')
    cy.get('input[name=email]').type(email)
    cy.get('input[name=password]').type(password)
    cy.contains('button', 'Sign in').click()
    cy.get('.alert').should('be.visible')
  })
})
