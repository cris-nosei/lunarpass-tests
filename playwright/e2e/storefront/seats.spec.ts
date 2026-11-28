import { test, expect } from '../../support'

import { Mission, Reservation, Ticket } from '../../support/types'
import {
  cleanAndInsertMission,
  insertReservation,
  insertTickets
} from '../../support/db'

test('Impedir o avanço sem seleção mínima de assentos', async ({ app }) => {
  // Arrange
  const mission: Mission = {
    id: 'LP-0929A',
    rocket: 'Starship',
    baseId: 'alpha',
    departureDate: '2029-09-10',
    returnDate: '2029-09-17',
    price: 1000.00
  }

  await cleanAndInsertMission(mission)

  // Act
  await app.store.bookingPage.go(mission.id)

  // Assert
  await expect(app.store.bookingPage.continueButton).toBeDisabled()
  await expect(app.store.bookingPage.seatSelectionStatus).toHaveText('Nenhum assento selecionado.')
})

test('Avançar com seleção máxima de assentos permitida', async ({ app }) => {
  // Arrange
  const mission: Mission = {
    id: 'LP-0929B',
    rocket: 'Starship',
    baseId: 'orion',
    departureDate: '2029-09-12',
    returnDate: '2029-09-19',
    price: 1000.00
  }

  await cleanAndInsertMission(mission)

  // Act
  await app.store.bookingPage.go(mission.id)

  for (const seat of ['A1', 'A2', 'B1', 'B2']) {
    await app.store.bookingPage.selectSeat(seat)
  }

  // Assert
  await expect(app.store.bookingPage.totalPrice).toHaveText('USD 4,000.00')

  await app.store.bookingPage.continue()
  await expect(app.store.bookingPage.passengersTitle).toBeVisible()
})

test('Tentar selecionar assento já ocupado', async ({ app }) => {
  // Arrange
  const mission: Mission = {
    id: 'LP-0929C',
    rocket: 'Starship',
    baseId: 'aurora',
    departureDate: '2029-09-14',
    returnDate: '2029-09-21',
    price: 1000.00
  }

  const reservation: Reservation = {
    id: '8d3f1c2a-6b4e-4f7a-9c1d-2e5b7a9f0929',
    userId: null,
    missionId: mission.id,
    reservationCode: 'AUR929',
    contactEmail: 'papito@teste.com',
    totalPrice: 1000.00,
    status: 'confirmed'
  }

  const tickets: Ticket[] = [
    {
      id: '8d3f1c2a-6b4e-4f7a-9c1d-2e5b7a9f09a1',
      reservationId: reservation.id,
      missionId: mission.id,
      seat: 'A1',
      fullName: 'Fernando Papito',
      document: 'XP12345'
    }
  ]

  await cleanAndInsertMission(mission)
  await insertReservation(reservation)
  await insertTickets(tickets)

  // Act
  await app.store.bookingPage.go(mission.id)
  await app.store.bookingPage.trySelectSeat('A1')

  // Assert
  await expect(app.store.bookingPage.seat('A1')).toHaveAttribute('aria-pressed', 'false')
  await expect(app.store.bookingPage.seatSelectionStatus).toHaveText('Nenhum assento selecionado.')
  await expect(app.store.bookingPage.seatSelectionError).toHaveText(
    'O assento A1 já está ocupado. Escolha outro.'
  )
})
