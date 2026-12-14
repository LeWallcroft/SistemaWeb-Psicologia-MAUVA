export const whatsappNumber = '528683930824';

export const whatsappMessages = {
  privacy: 'Hola, me gustaría contactar a la responsable de privacidad de MAUVA para ejercer mis derechos sobre mis datos personales.',
  general: 'Hola, visité la página web de MAUVA y me gustaría recibir más información sobre sus servicios.',
  'acompanamiento-individual': 'Hola, visité la página web de MAUVA y me gustaría recibir información sobre el servicio de acompañamiento individual.',
  'ninez-adolescencia': 'Hola, visité la página web de MAUVA y me gustaría conocer más sobre el servicio de atención para niños y adolescentes.',
  'consultoria-nom-035': 'Hola, visité la página web de MAUVA y me gustaría recibir información sobre la consultoría NOM-035 para mi empresa.',
  'talleres-desarrollo-equipo': 'Hola, visité la página web de MAUVA y me gustaría conocer más sobre los talleres de desarrollo de equipo.',
  'platicas-escolares': 'Hola, visité la página web de MAUVA y me gustaría recibir información sobre las pláticas gratuitas para instituciones educativas y coordinar una posible sesión',
  'clases-apoyo': 'Hola, visité la página web de MAUVA y me gustaría conocer más sobre las clases de apoyo educativo.',
} as const;

export type WhatsAppContext = keyof typeof whatsappMessages;

export function whatsappHref(context: WhatsAppContext = 'general'): string {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessages[context])}`;
}
