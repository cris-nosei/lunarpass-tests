import { test, expect } from '../../support'

import { Mission, Payment, Reservation, Ticket } from '../../support/types'
import { cleanAndInsertMission, insertReservation, insertTickets } from '../../support/db'

test('Emissão de tickets com sucesso após pagamento aprovado (Visa)', async ({ app }) => {
  // Arrange
  const mission: Mission = {
    id: 'LP-1129A',
    rocket: 'Starship',
    baseId: 'alpha',
    departureDate: '2029-11-10',
    returnDate: '2029-11-17',
    price: 1000.00
  }

  const payment: Payment = {
    contactEmail: 'buzz@lunarpass.dev',
    cardName: 'Buzz Aldrin',
    cardNumber: '4242424242424242',
    expiry: '12/30',
    cvv: '123'
  }

  await cleanAndInsertMission(mission)
  await app.store.bookingPage.go(mission.id)
  await app.store.bookingPage.selectSeats(['A1', 'A2'])
  await app.store.bookingPage.continue()
  await app.store.bookingPage.submitPassengers([
    { fullName: 'Buzz Aldrin', passport: 'XP11111' },
    { fullName: 'Neil Armstrong', passport: 'XP22222' }
  ])

  // Act
  await app.store.bookingPage.submitPayment(payment)

  // Assert
  await expect(app.store.bookingPage.confirmationTitle).toBeVisible()
  await expect(app.store.bookingPage.paymentResult).toContainText('Visa')
  await expect(app.store.bookingPage.reservationCode).toHaveText(/^\S{6}$/)
  await expect(app.store.bookingPage.tickets.getByTestId('ticket-passenger-name')).toHaveText([
    'Buzz Aldrin',
    'Neil Armstrong'
  ])
  await expect(app.store.bookingPage.tickets.getByTestId('ticket-seat')).toHaveText(['A1', 'A2'])
})

test('Emissão de tickets com sucesso após pagamento aprovado (Mastercard)', async ({ app }) => {
  // Arrange
  const mission: Mission = {
    id: 'LP-1129D',
    rocket: 'Starship',
    baseId: 'selene',
    departureDate: '2029-11-16',
    returnDate: '2029-11-23',
    price: 1000.00
  }

  const payment: Payment = {
    contactEmail: 'buzz@lunarpass.dev',
    cardName: 'Buzz Aldrin',
    cardNumber: '5555555555554444',
    expiry: '12/30',
    cvv: '123'
  }

  await cleanAndInsertMission(mission)
  await app.store.bookingPage.go(mission.id)
  await app.store.bookingPage.selectSeats(['A1', 'A2'])
  await app.store.bookingPage.continue()
  await app.store.bookingPage.submitPassengers([
    { fullName: 'Buzz Aldrin', passport: 'XP11111' },
    { fullName: 'Neil Armstrong', passport: 'XP22222' }
  ])

  // Act
  await app.store.bookingPage.submitPayment(payment)

  // Assert
  await expect(app.store.bookingPage.confirmationTitle).toBeVisible()
  await expect(app.store.bookingPage.paymentResult).toContainText('Mastercard')
  await expect(app.store.bookingPage.reservationCode).toHaveText(/^\S{6}$/)
  await expect(app.store.bookingPage.tickets.getByTestId('ticket-passenger-name')).toHaveText([
    'Buzz Aldrin',
    'Neil Armstrong'
  ])
  await expect(app.store.bookingPage.tickets.getByTestId('ticket-seat')).toHaveText(['A1', 'A2'])
})

test('Emissão de tickets com sucesso após pagamento aprovado (American Express)', async ({ app }) => {
  // Arrange
  const mission: Mission = {
    id: 'LP-1129E',
    rocket: 'Starship',
    baseId: 'alpha',
    departureDate: '2029-11-18',
    returnDate: '2029-11-25',
    price: 1000.00
  }

  const payment: Payment = {
    contactEmail: 'buzz@lunarpass.dev',
    cardName: 'Buzz Aldrin',
    cardNumber: '378282246310005',
    expiry: '12/30',
    cvv: '1234'
  }

  await cleanAndInsertMission(mission)
  await app.store.bookingPage.go(mission.id)
  await app.store.bookingPage.selectSeats(['A1', 'A2'])
  await app.store.bookingPage.continue()
  await app.store.bookingPage.submitPassengers([
    { fullName: 'Buzz Aldrin', passport: 'XP11111' },
    { fullName: 'Neil Armstrong', passport: 'XP22222' }
  ])

  // Act
  await app.store.bookingPage.submitPayment(payment)

  // Assert
  await expect(app.store.bookingPage.confirmationTitle).toBeVisible()
  await expect(app.store.bookingPage.paymentResult).toContainText('American Express')
  await expect(app.store.bookingPage.reservationCode).toHaveText(/^\S{6}$/)
  await expect(app.store.bookingPage.tickets.getByTestId('ticket-passenger-name')).toHaveText([
    'Buzz Aldrin',
    'Neil Armstrong'
  ])
  await expect(app.store.bookingPage.tickets.getByTestId('ticket-seat')).toHaveText(['A1', 'A2'])
})

test('Manter dados na tela quando o pagamento é recusado', async ({ app }) => {
  // Arrange
  const mission: Mission = {
    id: 'LP-1129B',
    rocket: 'Starship',
    baseId: 'orion',
    departureDate: '2029-11-12',
    returnDate: '2029-11-19',
    price: 1000.00
  }

  const payment: Payment = {
    contactEmail: 'buzz@lunarpass.dev',
    cardName: 'Buzz Aldrin',
    cardNumber: '4000000000000127',
    expiry: '12/30',
    cvv: '123'
  }

  await cleanAndInsertMission(mission)
  await app.store.bookingPage.go(mission.id)
  await app.store.bookingPage.selectSeats(['A1'])
  await app.store.bookingPage.continue()
  await app.store.bookingPage.submitPassenger('Buzz Aldrin', 'XP11111')

  // Act
  await app.store.bookingPage.submitPayment(payment)

  // Assert
  await expect(app.store.bookingPage.alert).toContainText('Dados do cartão incorretos.')
  await expect(app.store.bookingPage.paymentTitle).toBeVisible()
  await expect(app.store.bookingPage.contactEmailInput).toHaveValue('buzz@lunarpass.dev')
  await expect(app.store.bookingPage.cardNameInput).toHaveValue('Buzz Aldrin')
  await expect(app.store.bookingPage.cardNumberInput).toHaveValue('4000 0000 0000 0127')
  await expect(app.store.bookingPage.expiryInput).toHaveValue('12/30')
  await expect(app.store.bookingPage.cvvInput).toHaveValue('123')
})

test('Bloqueio da reserva por concorrência de assentos no momento do processamento', async ({ app }) => {
  // Arrange
  const mission: Mission = {
    id: 'LP-1129C',
    rocket: 'Starship',
    baseId: 'aurora',
    departureDate: '2029-11-14',
    returnDate: '2029-11-21',
    price: 1000.00
  }

  const payment: Payment = {
    contactEmail: 'buzz@lunarpass.dev',
    cardName: 'Buzz Aldrin',
    cardNumber: '4242424242424242',
    expiry: '12/30',
    cvv: '123'
  }

  const reservation: Reservation = {
    id: 'c47ac10b-58cc-4372-a567-0e02b2c31129',
    userId: null,
    missionId: mission.id,
    reservationCode: 'AUR129',
    contactEmail: 'papito@teste.com',
    totalPrice: 1000.00,
    status: 'confirmed'
  }

  const tickets: Ticket[] = [
    {
      id: 'd9a646d3-9c61-4cb7-bfcd-ee2522c81129',
      reservationId: reservation.id,
      missionId: mission.id,
      seat: 'A1',
      fullName: 'Fernando Papito',
      document: 'XP12345'
    }
  ]

  await cleanAndInsertMission(mission)
  await app.store.bookingPage.go(mission.id)
  await app.store.bookingPage.selectSeats(['A1'])
  await app.store.bookingPage.continue()
  await app.store.bookingPage.submitPassenger('Buzz Aldrin', 'XP11111')

  await insertReservation(reservation)
  await insertTickets(tickets)

  // Act
  await app.store.bookingPage.submitPayment(payment)

  // Assert
  await expect(app.store.bookingPage.alert).toContainText(
    'Um dos assentos acabou de ser reservado. Escolha outro.'
  )
  await expect(app.store.bookingPage.paymentTitle).toBeVisible()
  await expect(app.store.bookingPage.confirmationTitle).toBeHidden()
})
