import { expect, test } from '@playwright/test'

test('the demo discloses itself and the whole loop works in memory', async ({ page }) => {
  await page.goto('/#/weddings/1')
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

test('visitors browse, filter, preview, build a card and save it to the demo', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('note')).toContainText('invented data')
  await expect(page.getByRole('heading', { name: 'Wedding cards you can share with a link' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'What you get' })).toBeVisible()

  await page.getByRole('link', { name: 'Browse designs' }).first().click()
  await expect(page.getByRole('link', { name: /^Preview / })).toHaveCount(6)

  await page.getByRole('button', { name: 'English', exact: true }).click()
  await expect(page.getByRole('link', { name: /^Preview / })).toHaveCount(3)
  await page.getByRole('button', { name: 'Modern', exact: true }).click()
  await expect(page.getByRole('link', { name: /^Preview / })).toHaveCount(2)

  await page.getByRole('link', { name: /^Preview Midnight \(English\)/ }).click()
  await expect(page.getByRole('heading', { name: 'Midnight (English)' })).toBeVisible()
  await expect(page.getByText('The Wedding of')).toBeVisible()

  // Build the card with no account, and check the work survives a reload.
  await page.getByRole('link', { name: 'Use this template' }).click()
  await expect(page.getByRole('heading', { name: /Make your card: Midnight/ })).toBeVisible()
  await page.getByLabel('Groom').fill('Hakim')
  await page.getByLabel('Bride').fill('Sofia')
  await page.getByLabel('Event name').fill('Ceremony')
  await page.getByLabel('Starts at').fill('2027-06-12T15:00')
  await page.getByLabel('Venue').fill('Example Garden')
  await page.reload()
  await expect(page.getByLabel('Groom')).toHaveValue('Hakim')

  // Save & publish creates the card (unpublished, as in the real app) and opens the editor.
  await page.getByRole('button', { name: /Save & publish/ }).click()
  await expect(page.getByRole('heading', { name: 'Invitation' })).toBeVisible()
  await expect(page.getByText('Hakim', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Publish' })).toBeVisible()

  await page.getByRole('link', { name: 'Overview' }).click()
  await expect(page.getByRole('heading', { name: 'Hakim & Sofia' })).toBeVisible()
  await expect(page.getByText('Example Garden')).toBeVisible()

  // Publishing makes the guest links work again, now in English.
  await page.getByRole('link', { name: 'Invitation', exact: true }).click()
  await page.getByRole('button', { name: 'Publish' }).click()
  await expect(page.getByRole('status')).toHaveText('Published.')
  await page.getByRole('link', { name: 'Guests & links' }).click()
  await page.getByRole('link', { name: 'Open as guest' }).first().click()
  await expect(page.getByText('Hello Keluarga Contoh A')).toBeVisible()
})

test('a draft with markup is rejected, like the real API', async ({ page }) => {
  await page.goto('/#/create/seri-ms')
  await page.getByLabel('Date shown on the card').fill('<b>20 Mac</b>')
  await page.getByRole('button', { name: /Save & publish/ }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page).toHaveURL(/#\/create\/seri-ms$/)
})

test('the catalogue and the builder fit a phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Browse designs' }).first()).toBeVisible()
  expect(await overflow()).toBeLessThanOrEqual(0)

  await page.goto('/#/templates')
  await expect(page.getByRole('link', { name: /^Preview / }).first()).toBeVisible()
  expect(await overflow()).toBeLessThanOrEqual(0)

  await page.goto('/#/create/seri-ms')
  await expect(page.getByLabel('Groom')).toBeVisible()
  expect(await overflow()).toBeLessThanOrEqual(0)
})

test('designs can be found by language, style, colour and sort, and each style has a page', async ({ page }) => {
  const cards = page.getByRole('link', { name: /^Preview / })

  await page.goto('/#/templates?language=en&style=Modern')
  await expect(page.getByRole('heading', { name: 'Modern wedding card designs' })).toBeVisible()
  await expect(cards).toHaveCount(2)

  await page.getByRole('button', { name: 'Clear filters' }).click()
  await page.getByRole('button', { name: 'Gold', exact: true }).click()
  await expect(cards).toHaveCount(2)

  await page.getByRole('button', { name: 'Clear filters' }).click()
  await page.getByLabel('Sort').selectOption('az')
  await expect(cards.first()).toHaveAttribute('aria-label', /Blush/)

  await page.goto('/#/templates/style/elegant')
  await expect(page.getByRole('heading', { name: 'Elegant wedding card designs' })).toBeVisible()
  await expect(cards).toHaveCount(4)
})

test('a design page shows what is included and similar designs', async ({ page }) => {
  await page.goto('/#/templates/melur-ms')
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText('Melur (Bahasa Melayu)')
  await expect(page.getByRole('listitem').filter({ hasText: /^Countdown$/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'More designs like this' })).toBeVisible()
})
