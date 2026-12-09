import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const routes = [
  '/', '/servicios/', '/nosotros/',
  '/servicios/empresariales/consultoria-nom-035/',
  '/servicios/empresariales/talleres-desarrollo-equipos/',
];
const supportedViewports = [320, 360, 390, 768, 1024, 1440];

test('home shows client tagline, identity, services and direct contact routes', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Escucharte es');
  await expect(page.locator('.brand img').first()).toHaveAttribute('src', '/images/mauva-logo.png');
  await expect(page.getByRole('link', { name: 'Conocer servicios' })).toHaveAttribute('href', '/servicios/');
  const generalContact = page.getByRole('link', { name: 'Contactar por WhatsApp' });
  await expect(generalContact).toHaveAttribute('href', /https:\/\/wa\.me\/528683930824\?text=/);
  const generalHref = await generalContact.getAttribute('href');
  expect(generalHref).not.toBeNull();
  expect(new URL(generalHref!).searchParams.get('text')).toContain('más información sobre sus servicios');
  await expect(page.getByRole('link', { name: 'Nosotros' }).first()).toHaveAttribute('href', '/nosotros/');
  await expect(page.getByRole('link', { name: 'Equipo' })).toHaveCount(0);
  await expect(page.locator('form')).toHaveCount(0);
});

test('service detail text and local contact mock preserve privacy and carry selected service', async ({ page }) => {
  await page.goto('/servicios/');
  await expect(page.getByRole('heading', { name: 'Servicios de acompañamiento' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Servicios empresariales' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Servicios especializados' })).toBeVisible();
  await page.getByRole('button', { name: 'Solicitar información sobre Consultoría NOM-035' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('[data-selected-service]')).toHaveText('Consultoría NOM-035');
  await expect(dialog.getByText(/prueba local únicamente/i)).toBeVisible();
  await expect(dialog.locator('input[name="service"]')).toHaveValue('consultoria-nom-035');
  await dialog.locator('input[name="name"]').fill('Persona Sintética');
  await dialog.locator('input[name="company"]').fill('Institución Ejemplo');
  await dialog.locator('input[name="email"]').fill('demo@example.test');
  await dialog.locator('textarea[name="message"]').fill('Consulta sintética de prueba.');
  await dialog.locator('input[name="privacyAccepted"]').check();
  await dialog.getByRole('button', { name: 'Enviar solicitud' }).click();
  await expect(dialog.getByRole('status')).toContainText(/Prueba validada localmente/i);
  await expect(dialog.getByRole('status')).toContainText(/No se envió a MAUVA/i);
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();

  await page.getByRole('button', { name: 'Solicitar información sobre Talleres de bienestar y desarrollo de equipos' }).click();
  await expect(dialog.locator('[data-selected-service]')).toHaveText('Talleres de bienestar y desarrollo de equipos');
  await expect(dialog.locator('input[name="service"]')).toHaveValue('talleres-desarrollo-equipos');
  await page.keyboard.press('Escape');

  await expect(page.getByRole('link', { name: 'Ver detalle de Consultoría NOM-035' })).toHaveAttribute('href', '/servicios/empresariales/consultoria-nom-035/');
  await expect(page.getByRole('button', { name: 'Solicitar información sobre Consultoría NOM-035' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ver detalle de Talleres de bienestar y desarrollo de equipos' })).toHaveAttribute('href', '/servicios/empresariales/talleres-desarrollo-equipos/');
  await expect(page.getByRole('button', { name: 'Solicitar información sobre Talleres de bienestar y desarrollo de equipos' })).toBeVisible();
  await expect(page.getByText(/35 a 45 minutos/i)).toBeVisible();
  await expect(page.getByText(/ciencias naturales, matemáticas, actividades creativas y lectoescritura/i)).toBeVisible();
});

test('WhatsApp links are contextual and unconfirmed channels remain inactive', async ({ page }) => {
  await page.goto('/servicios/');
  const individual = page.getByRole('link', { name: 'Consultar por WhatsApp sobre Acompañamiento individual' });
  await expect(individual).toHaveAttribute('href', /wa\.me\/528683930824\?text=/);
  expect(new URL((await individual.getAttribute('href'))!).searchParams.get('text')).toContain('acompañamiento individual');
  const childhood = page.getByRole('link', { name: 'Consultar por WhatsApp sobre Niñez y adolescencia' });
  expect(new URL((await childhood.getAttribute('href'))!).searchParams.get('text')).toContain('niños y adolescentes');
  await expect(page.getByRole('link', { name: 'Consultar por WhatsApp sobre Pláticas gratuitas para escuelas' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Consultar por WhatsApp sobre Clases de apoyo psicopedagógico' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Consultar por WhatsApp sobre Consultoría NOM-035/ })).toHaveCount(0);
});

test('enterprise service details show their approved scope and pending workshop limits', async ({ page }) => {
  await page.goto('/servicios/empresariales/consultoria-nom-035/');
  await expect(page.getByRole('heading', { level: 1, name: 'Consultoría NOM-035' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '¿Qué establece la NOM-035?' })).toBeVisible();
  await expect(page.getByText('Hasta 15 personas')).toBeVisible();
  await expect(page.getByText('De 16 a 50 personas')).toBeVisible();
  await expect(page.getByText('Más de 50 personas')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Leer la NOM-035-STPS-2018 en el Diario Oficial de la Federación' }))
    .toHaveAttribute('href', 'https://dof.gob.mx/normasOficiales/7415/stps2a11_C/stps2a11_C.html');
  await expect(page.getByText(/la recepción real sigue pausada/i)).toBeVisible();
  await expect(page.getByRole('link', { name: 'WhatsApp' })).toHaveCount(0);

  await page.goto('/servicios/empresariales/talleres-desarrollo-equipos/');
  await expect(page.getByRole('heading', { level: 1, name: 'Talleres de bienestar y desarrollo de equipos' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Bienestar y desarrollo en el trabajo' })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Gestión del estrés en el trabajo' })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Competencias interpersonales en el trabajo' })).toBeVisible();
  await expect(page.getByText(/temario, la duración, la modalidad y el alcance están pendientes de definición/i)).toBeVisible();
  await expect(page.getByText(/la recepción real sigue pausada/i)).toBeVisible();
  await expect(page.getByRole('link', { name: 'WhatsApp' })).toHaveCount(0);
});

test('navigation disclosure, Inicio and FAQ work with native controls', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/servicios/');
  const menu = page.getByRole('navigation', { name: 'Navegación móvil' });
  await page.locator('.mobile-menu summary').focus();
  await page.keyboard.press('Enter');
  await expect(menu.getByRole('link', { name: 'Inicio' })).toBeVisible();
  await expect(menu.getByRole('link', { name: 'Nosotros' })).toBeVisible();
  await menu.getByRole('link', { name: 'Inicio' }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto('/#preguntas');
  const faq = page.locator('#preguntas details').first();
  await faq.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(faq).toHaveAttribute('open');
});

test('mobile navigation disclosure responds to a touch tap', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.goto('/servicios/');
  const summary = page.locator('.mobile-menu summary');
  await summary.tap();
  const menu = page.getByRole('navigation', { name: 'Navegación móvil' });
  await expect(menu.getByRole('link', { name: 'Inicio' })).toBeVisible();
  await expect(menu.getByRole('link', { name: 'Nosotros' })).toBeVisible();
  await menu.getByRole('link', { name: 'Inicio' }).tap();
  await expect(page).toHaveURL(/\/$/);
  await context.close();
});

test('responsive images load matching WebP variants and preserve the prioritized hero', async ({ browser, page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const logo = page.getByRole('banner').locator('.brand img');
  await expect(logo).toHaveAttribute('srcset', /mauva-logo-128\.png 128w/);
  await expect(page.getByRole('banner').locator('.brand source[type="image/webp"]')).toHaveAttribute('srcset', /mauva-logo-128\.webp 128w/);

  const hero = page.locator('.hero-photo img');
  await expect(hero).toHaveAttribute('fetchpriority', 'high');
  await expect(hero).not.toHaveAttribute('loading', 'lazy');
  await expect(hero).toHaveAttribute('srcset', /espacio-referencial-480\.webp 480w/);
  await expect.poll(() => hero.evaluate((image: HTMLImageElement) => image.currentSrc)).toContain('espacio-referencial-480.webp');
  expect(await hero.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);

  const retina = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await retina.goto('/');
  const retinaHero = retina.locator('.hero-photo img');
  await expect.poll(() => retinaHero.evaluate((image: HTMLImageElement) => image.currentSrc)).toContain('espacio-referencial-768.webp');
  expect(await retinaHero.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await retina.close();
});

test('enterprise contact dialog fits a 320px viewport and remains keyboard dismissible', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/servicios/');
  await page.getByRole('button', { name: 'Solicitar información sobre Consultoría NOM-035' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const bounds = await dialog.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(320);
  await expect(dialog.locator(':focus')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
});

test('contact dialog has no automated WCAG 2.2 A/AA violations while open', async ({ page }) => {
  await page.goto('/servicios/');
  await page.getByRole('button', { name: 'Solicitar información sobre Consultoría NOM-035' }).click();
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).include('.contact-dialog').analyze();
  expect(results.violations).toEqual([]);
});

test('local contact form keeps entered fields after a recoverable send failure', async ({ page }) => {
  await page.goto('/servicios/');
  await page.getByRole('button', { name: 'Solicitar información sobre Consultoría NOM-035' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('input[name="name"]').fill('Persona Sintética');
  await dialog.locator('input[name="company"]').fill('Institución Ejemplo');
  await dialog.locator('input[name="email"]').fill('demo@example.test');
  await dialog.locator('input[name="privacyAccepted"]').check();
  const submissions: Array<Record<string, unknown>> = [];
  await page.route('**/api/consultas-empresariales', async (route) => {
    submissions.push(route.request().postDataJSON() as Record<string, unknown>);
    await route.fulfill({ status: 502, contentType: 'application/json', body: JSON.stringify({ status: 'delivery_failed' }) });
  });
  await dialog.getByRole('button', { name: 'Enviar solicitud' }).click();
  await expect(dialog.getByRole('status')).toContainText(/No se pudo enviar/i);
  await expect(dialog.locator('input[name="name"]')).toHaveValue('Persona Sintética');
  await expect(dialog.locator('input[name="company"]')).toHaveValue('Institución Ejemplo');
  await expect(dialog.locator('input[name="email"]')).toHaveValue('demo@example.test');
  await dialog.getByRole('button', { name: 'Enviar solicitud' }).click();
  expect(submissions).toHaveLength(2);
  expect(submissions[0].submissionId).toBe(submissions[1].submissionId);
});

test('motion reveals after scrolling and navigation history remains native', async ({ page }) => {
  await page.goto('/');
  const firstService = page.locator('.service-group').first();
  await expect(firstService).toHaveAttribute('data-motion-state', 'waiting');
  await firstService.scrollIntoViewIfNeeded();
  await expect(firstService).toHaveAttribute('data-motion-state', 'visible');
  await page.getByRole('link', { name: 'Conocer servicios' }).click();
  await expect(page).toHaveURL(/\/servicios\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await page.goForward();
  await expect(page).toHaveURL(/\/servicios\/$/);
});

test('reduced motion and JavaScript-disabled pages keep all content available', async ({ browser, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const service = page.locator('.service-group').first();
  await expect(service).not.toHaveAttribute('data-motion-state', 'waiting');
  await expect(service).toBeVisible();
  await expect(page.locator('.hero-copy h1')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  const noScriptContext = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const noScriptPage = await noScriptContext.newPage();
  await noScriptPage.goto('/');
  await expect(noScriptPage.getByRole('heading', { name: /Escucharte es/ })).toBeVisible();
  await expect(noScriptPage.getByRole('link', { name: 'Conocer servicios' })).toBeVisible();
  await expect(noScriptPage.getByRole('heading', { name: 'Servicios para cada etapa y comunidad' })).toBeVisible();
  for (const [route, heading] of [
    ['/servicios/empresariales/consultoria-nom-035/', 'Consultoría NOM-035'],
    ['/servicios/empresariales/talleres-desarrollo-equipos/', 'Talleres de bienestar y desarrollo de equipos'],
  ]) {
    await noScriptPage.goto(route);
    await expect(noScriptPage.getByRole('heading', { level: 1, name: heading })).toBeVisible();
  }
  await noScriptContext.close();
});

test('records the home and service interaction for visual review', async ({ browser }) => {
  mkdirSync('artifacts/motion-evidence', { recursive: true });
  mkdirSync('artifacts/mvp15/after', { recursive: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: 'artifacts/motion-evidence' } });
  const page = await context.newPage();
  await page.goto('/');
  await page.screenshot({ path: 'artifacts/mvp15/after/home-desktop.png', fullPage: true });
  await page.locator('.service-groups').scrollIntoViewIfNeeded();
  await page.waitForTimeout(750);
  await page.locator('.about-grid').scrollIntoViewIfNeeded();
  await page.waitForTimeout(750);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await page.waitForTimeout(750);
  await page.getByRole('link', { name: 'Conocer servicios' }).click();
  await page.screenshot({ path: 'artifacts/mvp15/after/services-desktop.png', fullPage: true });
  await page.locator('.service-catalog-category-intro').first().scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'Solicitar información sobre Consultoría NOM-035' }).click();
  await page.screenshot({ path: 'artifacts/mvp15/after/contact-dialog-desktop.png' });
  await page.keyboard.press('Escape');
  const video = page.video();
  await context.close();
  await video?.saveAs('artifacts/motion-evidence/home-services.webm');

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobile.goto('/servicios/');
  await mobile.screenshot({ path: 'artifacts/mvp15/after/services-mobile.png', fullPage: true });
  await mobile.getByRole('button', { name: 'Solicitar información sobre Consultoría NOM-035' }).click();
  await mobile.screenshot({ path: 'artifacts/mvp15/after/contact-dialog-mobile.png' });
  await mobile.close();
});

test('custom not-found route returns a real 404 and a working home link', async ({ page }) => {
  const response = await page.goto('/ruta-inexistente/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('No encontramos esta página');
  await page.getByRole('link', { name: 'Volver al inicio' }).click();
  await expect(page).toHaveURL(/\/$/);
});

test('preview stays noindex and team route is removed', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  expect((await request.get('/equipo/')).status()).toBe(404);
  const robots = await request.get('/robots.txt');
  expect(await robots.text()).toContain('Disallow: /');
  const sitemap = await request.get('/sitemap.xml');
  expect(await sitemap.text()).not.toContain('<loc>https://');
});

test('pages have no horizontal overflow at supported widths', async ({ browser }) => {
  mkdirSync('artifacts', { recursive: true });
  for (const width of supportedViewports) {
    for (const route of routes) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto(route);
      const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
      expect(dimensions.content, `horizontal overflow on ${route} at ${width}px`).toBeLessThanOrEqual(dimensions.viewport);
      if (route === '/' && (width === 390 || width === 1440)) await page.screenshot({ path: `artifacts/mvp1-home-after-${width}.png`, fullPage: true });
      await page.close();
    }
  }
});

test('no third-party resources, no SEP seal or unsupported title claim', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', (error) => errors.push(error.message));
  for (const route of routes) {
    await page.goto(route);
    const html = await page.content();
    expect(html).not.toMatch(/RESEND_API_KEY|TURNSTILE_SECRET|CONTACT_TO|api\.resend\.com/i);
    expect(html).not.toMatch(/@gmail\.com/i);
    const externalResources = await page.evaluate(() => performance.getEntriesByType('resource').map((resource) => new URL(resource.name).origin).filter((origin) => origin !== location.origin));
    expect(externalResources).toEqual([]);
    await expect(page.locator('img[src*="SEP"]')).toHaveCount(0);
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
    await expect(page.locator('body')).not.toContainText(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i);
  }
  expect(errors).toEqual([]);
});

for (const route of routes) {
  test(`axe reports no WCAG 2.2 A/AA violations on ${route}`, async ({ page }) => {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
}
