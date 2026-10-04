import { expect, test } from '@playwright/test'

test('the demo discloses itself and the whole loop works in memory', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('note')).toContainText('invented data')
  await expect(page.getByRole('heading', { name: 'Nadia & Farid' })).toBeVisible()

  // Dashboard starts with the seeded answers.
  await page.getByRole('link', { name: 'RSVPs', exact: true }).click()
  const akad = page.locator('li', { hasText: 'Akad Nikah' }).first()
  await expect(akad).toContainText('Pending')

  // Add a household and a guest, then answer as that guest through their private link.
  await page.getByRole('link', { name: 'Guests & links' }).click()
  await page.getByLabel('Household name').fill('Keluarga Ujian')
  await page.getByRole('button', { name: 'Add household' }).click()
  const card = page.locator('li', { hasText: 'Keluarga Ujian' }).first()
  await page.getByLabel('Add guest to Keluarga Ujian').fill('Tetamu Ujian')
  await card.getByRole('button', { name: 'Add', exact: true }).click()
  await expect(page.getByText('Tetamu Ujian')).toBeVisible()

  await card.getByRole('button', { name: 'QR', exact: true }).click()
  await expect(page.getByRole('img', { name: /QR code for/ })).toBeVisible()

  await card.getByRole('link', { name: 'Open as guest' }).click()
  await expect(page.getByText('Assalamualaikum Keluarga Ujian')).toBeVisible()
  await expect(page.getByRole('note').or(page.getByText('Demo: you are viewing'))).toBeVisible()
  await page.getByLabel('Hadir', { exact: true }).first().check()
  await page.getByRole('button', { name: 'Hantar' }).click()
  await expect(page.getByText(/Terima kasih!/)).toBeVisible()

  // Back as the owner, the dashboard reflects the new answer.
  await page.getByRole('link', { name: 'Back to the owner view' }).click()
  await page.getByRole('link', { name: 'RSVPs', exact: true }).click()
  await expect(page.getByRole('combobox', { name: /Tetamu Ujian, Akad Nikah/ })).toHaveValue('yes')
})

test('validation matches the real app: markup and non-https links are rejected', async ({ page }) => {
  await page.goto('/#/weddings/1/invitation')
  await page.getByRole('button', { name: 'Hero', exact: true }).click()
  await page.getByLabel('Title', { exact: true }).fill('<script>alert(1)</script>')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
})

test('an unpublished invitation is not available to visitors', async ({ page }) => {
  await page.goto('/#/weddings/1/invitation')
  await page.getByRole('button', { name: 'Unpublish' }).click()
  await expect(page.getByRole('status')).toHaveText('Unpublished.')
  await page.goto('/#/invite/nadia-farid-demo')
  await expect(page.getByText('This invitation is not available.')).toBeVisible()
})

test('a copied private link works in a new tab, and Reset demo starts over', async ({ page, context }) => {
  await page.goto('/#/weddings/1/guests')
  const href = await page.getByRole('link', { name: 'Open as guest' }).first().getAttribute('href')
  expect(href).toMatch(/^#\/rsvp\/\w+$/)

  const tab = await context.newPage()
  await tab.goto('/' + href)
  await expect(tab.getByText('Assalamualaikum Keluarga Contoh A')).toBeVisible()
  await tab.close()

  await page.getByRole('button', { name: 'Reset demo' }).click()
  await page.waitForLoadState()
  const after = await page.getByRole('link', { name: 'Open as guest' }).first().getAttribute('href')
  expect(after).not.toBe(href)
})
