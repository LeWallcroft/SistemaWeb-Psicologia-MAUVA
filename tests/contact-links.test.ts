import assert from 'node:assert/strict';
import test from 'node:test';
const contactModule = await import('../apps/web/src/lib/contact-links.ts').catch(() => null);

test('builds a contextual WhatsApp link with the approved message encoded once', () => {
  assert.ok(contactModule, 'contact-links module is not implemented');
  const href = contactModule.whatsappHref('consultoria-nom-035');
  const parsed = new URL(href);
  assert.equal(parsed.origin, 'https://wa.me');
  assert.equal(parsed.pathname, '/528683930824');
  assert.equal(parsed.searchParams.get('text'), contactModule.whatsappMessages['consultoria-nom-035']);
});

test('keeps one approved message for each public contact context', () => {
  assert.ok(contactModule, 'contact-links module is not implemented');
  const whatsappMessages = contactModule.whatsappMessages;
  assert.deepEqual(Object.keys(whatsappMessages), [
    'privacy', 'general', 'acompanamiento-individual', 'ninez-adolescencia',
    'consultoria-nom-035', 'talleres-desarrollo-equipo',
    'platicas-escolares', 'clases-apoyo',
  ]);
  assert.match(whatsappMessages.privacy, /derechos sobre mis datos personales/);
  assert.equal(whatsappMessages['general'], 'Hola, visité la página web de MAUVA y me gustaría recibir más información sobre sus servicios.');
});
