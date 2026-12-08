export const serviceGroups = [
  {
    title: 'Servicios de acompañamiento',
    description: 'Espacios de acompañamiento psicológico en distintas etapas de la vida.',
    image: '/images/espacio-referencial.webp',
    imageAlt: 'Interior luminoso de referencia con plantas; no representa la sede de MAUVA.',
    services: [
      { slug: 'acompanamiento/individual', title: 'Acompañamiento individual', description: 'Un espacio individual para conversar sobre lo que estás viviendo y explorar opciones de acompañamiento.', contact: 'whatsapp' },
      { slug: 'acompanamiento/ninez-y-adolescencia', title: 'Niñez y adolescencia', description: 'Acompañamiento psicológico para niñas, niños y adolescentes, en diálogo con sus familias cuando corresponda.', contact: 'whatsapp' },
    ],
  },
  {
    title: 'Servicios empresariales',
    description: 'Orientación y espacios de trabajo para organizaciones y sus equipos.',
    image: '/images/espacio-referencial.webp',
    imageAlt: 'Espacio de trabajo luminoso de referencia; no representa una sede de MAUVA.',
    services: [
      { slug: 'empresariales/consultoria-nom-035', title: 'Consultoría NOM-035', description: 'Orientación para identificar las obligaciones aplicables a tu centro de trabajo y organizar acciones de prevención de factores de riesgo psicosocial.', contact: 'email' },
      { slug: 'empresariales/talleres-desarrollo-equipos', title: 'Talleres de bienestar y desarrollo de equipos', description: 'Espacios de capacitación para fortalecer el bienestar emocional, la convivencia y las competencias interpersonales en el trabajo. Temario, alcance y modalidad por confirmar.', contact: 'email' },
    ],
  },
  {
    title: 'Servicios especializados',
    description: 'Propuestas gratuitas para escuelas y apoyo psicopedagógico escolar.',
    image: '/images/apoyo-educativo.webp',
    imageAlt: 'Libros y material de estudio para actividades educativas.',
    services: [
      { slug: 'especializados/platicas-gratuitas-escuelas', title: 'Pláticas gratuitas para escuelas', description: 'Sesiones presenciales gratuitas para comunidades escolares, con temas adaptables a sus intereses.', contact: 'email' },
      { slug: 'especializados/clases-de-apoyo', title: 'Clases de apoyo psicopedagógico', description: 'Programa psicopedagógico para apoyar a tu pequeño en las materias donde presenta rezago escolar.', contact: 'whatsapp' },
    ],
  },
];

export const allServices = serviceGroups.flatMap((group) => group.services.map((service) => ({ ...service, group: group.title })));

export const siteContent = {
  brand: { name: 'MAUVA', label: 'Centro de Bienestar Psicológico y Apoyo Educativo' },
  home: {
    title: 'Escucharte es el primer paso',
    description: 'Conoce los servicios de acompañamiento psicológico, bienestar empresarial y apoyo educativo de MAUVA.',
    intro: 'Un centro de bienestar psicológico y apoyo educativo para personas, familias, escuelas y organizaciones.',
  },
  about: {
    heading: 'Un espacio para escuchar y acompañar',
    body: 'Somos una empresa especializada en bienestar psicológico, capacitación empresarial y apoyo educativo. Ofrecemos atención psicológica individual, talleres, conferencias y recursos educativos adaptados a las necesidades de personas, empresas e instituciones, impulsando el bienestar, el aprendizaje y el desarrollo integral.',
  },
  faqs: [
    { question: '¿Las pláticas para escuelas tienen costo?', answer: 'Las pláticas escolares descritas en esta web son gratuitas y presenciales. Podemos conversar sobre un tema y una fecha, sujetos a coordinación.' },
    { question: '¿Cómo solicito información sobre un servicio empresarial?', answer: 'El formulario de contacto empresarial está en preparación y aún no recibe información.' },
    { question: '¿Puedo compartir información personal o de salud en esta web?', answer: 'No. Esta web no cuenta con formularios activos. No compartas información personal ni detalles de salud por este sitio.' },
  ],
  contact: {
    title: 'Conversemos sobre el siguiente paso',
    body: 'Conversemos sobre cómo podemos acompañarte.',
    whatsapp: 'https://wa.me/528683930824',
    whatsappNumber: '+52 868 393 0824',
  },
};

export const pageMeta = {
  home: { title: 'MAUVA | Escucharte es el primer paso', description: siteContent.home.description },
  services: { title: 'Servicios | MAUVA', description: 'Conoce los servicios de acompañamiento, empresariales y especializados de MAUVA.' },
  about: { title: 'Nosotros | MAUVA', description: 'Conoce el propósito de MAUVA, Centro de Bienestar Psicológico y Apoyo Educativo.' },
  notFound: { title: 'Página no encontrada | MAUVA', description: 'La página que buscas no está disponible. Vuelve al inicio para explorar los servicios.' },
};
