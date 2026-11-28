import { Page, Locator } from '@playwright/test'

export class BookingPage {
    readonly page: Page
    readonly continueButton: Locator
    readonly seatSelectionStatus: Locator
    readonly totalPrice: Locator
    readonly passengersTitle: Locator
    readonly seatSelectionError: Locator

    constructor(page: Page) {
        this.page = page
        this.continueButton = page.getByRole('button', { name: 'Continuar' })
        this.seatSelectionStatus = page
            .getByRole('paragraph')
            .filter({ hasText: /^(Nenhum assento selecionado\.|\d+ de 4 assentos? selecionados?)/ })
        this.totalPrice = page.getByTestId('summary-total-price')
        this.passengersTitle = page.getByRole('heading', { name: 'Cadastre os passageiros' })
        this.seatSelectionError = page.getByRole('alert')
    }

    async go(missionId: string) {
        await this.page.goto(`/booking/${missionId}`)
    }

    seat(seatCode: string): Locator {
        return this.page.getByRole('button', { name: new RegExp(`^Assento ${seatCode},`) })
    }

    async selectSeat(seatCode: string) {
        await this.seat(seatCode).click()
    }

    // Assento ocupado usa aria-disabled (não disabled): o clique chega na aplicação,
    // mas a checagem de "enabled" do Playwright bloquearia a tentativa do usuário
    async trySelectSeat(seatCode: string) {
        await this.seat(seatCode).click({ force: true })
    }

    async continue() {
        await this.continueButton.click()
    }
}
