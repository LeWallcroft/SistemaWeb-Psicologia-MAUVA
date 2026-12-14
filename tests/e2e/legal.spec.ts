import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('legal hyperlinks open an accessible modal and restore the contact form', async ({ page }) => {
  await page.goto('/servicios/');
  await page.locator('.js-open-contact').first().click();
  const contact = page.locator('.contact-dialog');
  await contact.locator('input[name="name"]').fill('Persona Sintética');
  const opener = contact.getByRole('link', { name: 'Política de privacidad', exact: true });
  await opener.click();
  const legal = page.locator('.legal-dialog[data-legal-document="privacidad"]');
  await expect(legal).toBeVisible();
  await expect(legal.getByText('LAURA MICAL UVALLE MARTINEZ', { exact: false }).first()).toBeVisible();
  await expect(legal.locator('h2').first()).toBeFocused();
  const result = await new AxeBuilder({ page }).analyze();
  expect(result.violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(legal).not.toBeVisible();
  await expect(opener).toBeFocused();
  await expect(contact).toBeVisible();
  await expect(contact.locator('input[name="name"]')).toHaveValue('Persona Sintética');
  await page.keyboard.press('Escape');
  await expect(contact).not.toBeVisible();
});

test('terms modal, mobile layout and reduced motion preserve access', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/');
    await page.getByRole('link', { name: 'Términos y condiciones', exact: true }).click();
    const dialog = page.locator('.legal-dialog[data-legal-document="terminos"]');
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    expect(await dialog.evaluate(el => getComputedStyle(el).animationName)).toBe('none');
    await dialog.getByRole('button', { name: 'Volver', exact: true }).click();
    await expect(dialog).not.toBeVisible();
  }
});

test('legal pages remain readable without JavaScript and expose no internal approval notes', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const route of ['/privacidad/', '/terminos/']) {
    await page.goto(route);
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('main')).toContainText('LAURA MICAL UVALLE MARTINEZ');
    await expect(page.locator('main')).not.toContainText(/pendiente|aprobar.*cliente|por validar/i);
  }
  await context.close();
});


test('business contact section links to the actual service category', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Hablemos de tu empresa', exact: true }).click();
  await expect(page).toHaveURL(/\/servicios\/#empresariales$/);
  await expect(page.locator('#empresariales h2')).toHaveText('Servicios empresariales');
});
