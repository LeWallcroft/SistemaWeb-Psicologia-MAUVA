import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  let posts = 0;
  page.on('request', (request) => { if (request.method() === 'POST') posts++; });
  await page.goto('http://127.0.0.1:4324/servicios/');
  await page.locator('.js-open-contact').first().click();
  const form = page.locator('.business-contact-form');
  assert.equal(await form.getAttribute('data-contact-mode'), 'disabled');
  const name = form.locator('[name="name"]');
  assert.equal(await name.isEnabled(), true);
  await name.fill('Persona Sintética');
  await form.locator('[name="company"]').fill('Empresa Ejemplo');
  await form.locator('[name="email"]').fill('preview@example.test');
  await form.locator('[name="privacyAccepted"]').check();
  await form.getByRole('button', { name: 'Revisar solicitud', exact: true }).click();
  assert.match(await form.locator('.form-status').innerText(), /no se ha enviado/);
  assert.equal(await name.inputValue(), 'Persona Sintética');
  const privacyLink = page.locator('.contact-dialog [data-legal-link="privacidad"]');
  await privacyLink.click();
  const legal = page.locator('.legal-dialog[data-legal-document="privacidad"]');
  assert.equal(await legal.isVisible(), true);
  assert.doesNotMatch(await legal.innerText(), /pendiente|cuando se active|cuando el envío esté disponible|deshabilitado en esta versión/i);
  assert.equal((await new AxeBuilder({ page }).analyze()).violations.length, 0);
  await page.keyboard.press('Escape');
  assert.equal(await name.inputValue(), 'Persona Sintética');
  assert.equal(posts, 0);
  console.log('PASS: editable form, local validation, fields preserved, legal modal, axe and zero POST.');
} finally {
  await browser.close();
}
