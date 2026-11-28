import { test, expect } from '../../support'

import { Mission } from '../../support/types'
import { cleanAndInsertMission } from '../../support/db'

test('Aceitar nome com 3 caracteres e passaporte com 5 caracteres (mínimos válidos)', async ({ app }) => {
  // Arrange
  const mission: Mission = {
    id: 'LP-1029A',
    rocket: 'Starship',
    baseId: 'alpha',
    departureDate: '2029-10-10',
    returnDate: '2029-10-17',
    price: 1000.00
  }

  await cleanAndInsertMission(mission)

  await app.store.bookingPage.go(mission.id)
  await app.store.bookingPage.selectSeat('A1')
  await app.store.bookingPage.continue()

  // Act
  await app.store.bookingPage.fillPassenger('Ana', 'XP123')
  await app.store.bookingPage.goToPayment()

  // Assert
  await expect(app.store.bookingPage.paymentTitle).toBeVisible()
})

test('Aceitar nome com 120 caracteres e passaporte com 30 caracteres (máximos válidos)', async ({ app }) => {
  // Arrange
  const mission: Mission = {
    id: 'LP-1029B',
    rocket: 'Starship',
    baseId: 'orion',
    departureDate: '2029-10-12',
    returnDate: '2029-10-19',
    price: 1000.00
  }

  await cleanAndInsertMission(mission)

  await app.store.bookingPage.go(mission.id)
  await app.store.bookingPage.selectSeat('A1')
  await app.store.bookingPage.continue()

  // Act
  await app.store.bookingPage.fillPassenger('A'.repeat(120), 'X'.repeat(30))
  await app.store.bookingPage.goToPayment()

  // Assert
  await expect(app.store.bookingPage.paymentTitle).toBeVisible()
})

test('Recusar nome com 2 caracteres (abaixo do limite mínimo)', async ({ app }) => {
  // Arrange
  const mission: Mission = {
    id: 'LP-1029C',
    rocket: 'Starship',
    baseId: 'aurora',
    departureDate: '2029-10-14',
    returnDate: '2029-10-21',
    price: 1000.00
  }

  await cleanAndInsertMission(mission)

  await app.store.bookingPage.go(mission.id)
  await app.store.bookingPage.selectSeat('A1')
  await app.store.bookingPage.continue()

  // Act
  await app.store.bookingPage.fillPassenger('Al', 'XP1234567890123')
  await app.store.bookingPage.goToPayment()

  // Assert
  await expect(app.store.bookingPage.passengerNameInput).toHaveAttribute('aria-invalid', 'true')
  await expect(app.store.bookingPage.passengerNameInput).toHaveAccessibleDescription(
    'O nome deve ter pelo menos 3 caracteres'
  )
  await expect(app.store.bookingPage.passengerNameInput).toBeFocused()
})

test('Recusar nome com 121 caracteres (acima do limite máximo)', async ({ app }) => {
  // Arrange
  const mission: Mission = {
    id: 'LP-1029D',
    rocket: 'Starship',
    baseId: 'selene',
    departureDate: '2029-10-16',
    returnDate: '2029-10-23',
    price: 1000.00
  }

  await cleanAndInsertMission(mission)

  await app.store.bookingPage.go(mission.id)
  await app.store.bookingPage.selectSeat('A1')
  await app.store.bookingPage.continue()

  // Act
  await app.store.bookingPage.fillPassenger('A'.repeat(121), 'XP1234567890123')
  await app.store.bookingPage.goToPayment()

  // Assert
  await expect(app.store.bookingPage.passengerNameInput).toHaveAttribute('aria-invalid', 'true')
  await expect(app.store.bookingPage.passengerNameInput).toHaveAccessibleDescription(
    'O nome deve ter no máximo 120 caracteres'
  )
  await expect(app.store.bookingPage.passengerNameInput).toBeFocused()
})

test('Recusar passaporte com 4 caracteres (abaixo do limite mínimo)', async ({ app }) => {
  // Arrange
  const mission: Mission = {
    id: 'LP-1029E',
    rocket: 'Starship',
    baseId: 'alpha',
    departureDate: '2029-10-18',
    returnDate: '2029-10-25',
    price: 1000.00
  }

  await cleanAndInsertMission(mission)

  await app.store.bookingPage.go(mission.id)
  await app.store.bookingPage.selectSeat('A1')
  await app.store.bookingPage.continue()

  // Act
  await app.store.bookingPage.fillPassenger('A'.repeat(30), 'XP12')
  await app.store.bookingPage.goToPayment()

  // Assert
  await expect(app.store.bookingPage.passengerPassportInput).toHaveAttribute('aria-invalid', 'true')
  await expect(app.store.bookingPage.passengerPassportInput).toHaveAccessibleDescription(
    'O passaporte deve ter pelo menos 5 caracteres'
  )
  await expect(app.store.bookingPage.passengerPassportInput).toBeFocused()
})

test('Recusar passaporte com 31 caracteres (acima do limite máximo)', async ({ app }) => {
  // Arrange
  const mission: Mission = {
    id: 'LP-1029F',
    rocket: 'Starship',
    baseId: 'orion',
    departureDate: '2029-10-20',
    returnDate: '2029-10-27',
    price: 1000.00
  }

  await cleanAndInsertMission(mission)

  await app.store.bookingPage.go(mission.id)
  await app.store.bookingPage.selectSeat('A1')
  await app.store.bookingPage.continue()

  // Act
  await app.store.bookingPage.fillPassenger('A'.repeat(30), 'X'.repeat(31))
  await app.store.bookingPage.goToPayment()

  // Assert
  await expect(app.store.bookingPage.passengerPassportInput).toHaveAttribute('aria-invalid', 'true')
  await expect(app.store.bookingPage.passengerPassportInput).toHaveAccessibleDescription(
    'O passaporte deve ter no máximo 30 caracteres'
  )
  await expect(app.store.bookingPage.passengerPassportInput).toBeFocused()
})
