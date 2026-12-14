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
      { slug: 'empresariales/talleres-desarrollo-equipos', title: 'Talleres de bienestar y desarrollo de equipos', description: 'Espacios de capacitación para fortalecer el bienestar emocional, la convivencia y las competencias interpersonales en el trabajo.', contact: 'email' },
    ],
  },
  {
    title: 'Servicios especializados',
    description: 'Pláticas gratuitas para escuelas y apoyo psicopedagógico escolar.',
    image: '/images/apoyo-educativo.webp',
    imageAlt: 'Libros y material de estudio para actividades educativas.',
    services: [
      { slug: 'especializados/platicas-gratuitas-escuelas', title: 'Pláticas gratuitas para escuelas', description: 'Sesiones presenciales gratuitas para comunidades escolares, con temas adaptables a sus intereses.', contact: 'pending' },
      { slug: 'especializados/clases-de-apoyo', title: 'Clases de apoyo psicopedagógico', description: 'Programa psicopedagógico para apoyar a tu pequeño en las materias donde presenta rezago escolar.', contact: 'whatsapp' },
    ],
  },
];

export const allServices = serviceGroups.flatMap((group) => group.services.map((service) => ({ ...service, group: group.title })));

export const schoolTalks = {
  audience: 'Instituciones educativas y comunidades escolares de adolescentes.',
  introduction: 'Un espacio breve, dinámico y cercano para compartir información y herramientas sobre bienestar emocional, convivencia y desarrollo de adolescentes.',
  purpose: 'Abrir una conversación informativa y cercana, con temas que puedan adaptarse a los intereses de cada institución.',
  duration: '35 a 45 minutos',
  modality: 'Presencial',
  cost: 'Completamente gratuita',
  topics: [
    'Ansiedad y manejo emocional', 'Autoestima', 'Bullying y convivencia escolar',
    'Educación emocional', 'Habilidades sociales', 'TDAH', 'TEA y neurodiversidad',
    'Dificultades de aprendizaje', 'Duelo', 'Salud mental en adolescentes',
  ],
  coordination: 'Podemos programar una sesión, sin ningún compromiso. Si alguno de los temas resulta de interés para su comunidad escolar, podemos conversar sobre cuál podría ser más adecuado y revisar juntos una fecha que se ajuste a sus actividades.',
  whatsappMessage: 'Hola, visité la página web de MAUVA y me gustaría recibir información sobre las pláticas gratuitas para instituciones educativas y coordinar una posible sesión',
} as const;

export const nom035Content = {
  introduction: 'La NOM-035-STPS-2018 establece disposiciones para identificar y analizar factores de riesgo psicosocial, prevenir la violencia laboral y promover un entorno organizacional favorable. Aplica a todos los centros de trabajo en México, con obligaciones que varían por tamaño.',
  purpose: 'La norma busca prevenir riesgos relacionados con la organización del trabajo y fortalecer condiciones de trabajo favorables. No es una certificación ni una evaluación clínica individual.',
  factors: [
    'Condiciones en el ambiente de trabajo.',
    'Cargas de trabajo y falta de control sobre el trabajo.',
    'Jornadas y rotación de turnos que exceden lo previsto en la ley.',
    'Interferencia en la relación trabajo-familia.',
    'Liderazgo negativo y relaciones negativas en el trabajo.',
    'Violencia laboral.',
    'Exposición a acontecimientos traumáticos severos y violencia laboral.',
  ],
  workerGroups: [
    { heading: 'Hasta 15 personas trabajadoras', detail: 'Aplican las obligaciones indicadas en los numerales 5.1, 5.4, 5.5, 5.7, 8.1 y 8.2: política de prevención, medidas preventivas, identificación de personas expuestas a acontecimientos traumáticos severos, difusión de información y acciones para prevenir factores y violencia laboral.' },
    { heading: 'De 16 a 50 personas trabajadoras', detail: 'Además de obligaciones de prevención, información y registros, el centro debe identificar y analizar los factores de riesgo psicosocial incluyendo a todas las personas trabajadoras, conforme a los numerales aplicables de la norma.' },
    { heading: 'Más de 50 personas trabajadoras', detail: 'Además de las medidas de prevención e información, corresponde identificar y analizar los factores de riesgo psicosocial y evaluar el entorno organizacional. La norma permite aplicar una muestra representativa bajo las condiciones que establece.' },
  ],
  benefits: [
    'Reconocer áreas de trabajo y organización que pueden requerir atención.',
    'Ordenar medidas preventivas y acciones de control según las necesidades identificadas.',
    'Impulsar la comunicación y la participación en un entorno organizacional favorable.',
  ],
  process: [
    { title: 'Orientación inicial', text: 'Conversar sobre el centro de trabajo y las dudas generales.' },
    { title: 'Identificación de necesidades', text: 'Precisar el tamaño del centro y el tipo de información que necesita revisar.' },
    { title: 'Evaluación y prevención', text: 'Valorar las obligaciones aplicables y definir acciones preventivas conforme a la norma.' },
    { title: 'Seguimiento', text: 'Revisar avances y dar continuidad a las medidas preventivas acordadas.' },
  ],
  faqs: [
    { question: '¿La NOM-035 aplica a todas las empresas?', answer: 'La norma aplica en todo el territorio nacional y a todos los centros de trabajo. Las disposiciones específicas varían según el número de personas trabajadoras.' },
    { question: '¿Qué cambia según el número de personas?', answer: 'Hasta 15 personas se aplica un conjunto acotado de disposiciones; entre 16 y 50 se agrega la identificación y análisis con participación de todas las personas; en centros con más de 50 también se evalúa el entorno organizacional, conforme a la norma.' },
    { question: '¿La norma exige una certificación?', answer: 'La NOM-035 establece obligaciones y procedimientos; esta página no ofrece ni promete una certificación o garantía de cumplimiento.' },
    { question: '¿Qué incluye el acompañamiento de MAUVA?', answer: 'Incluye orientación inicial, identificación de necesidades, evaluación y prevención, así como seguimiento, considerando las obligaciones que corresponden al tamaño del centro de trabajo.' },
  ],
} as const;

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
    mission: 'Acompañar a nuestros clientes en su bienestar psicológico y desarrollo académico y profesional, dándoles las herramientas que les ayudarán a alcanzar sus objetivos.',
    vision: 'Ser el lugar de confianza de las personas, donde reciban ayuda en sus necesidades emocionales y de desarrollo a nivel nacional e internacional.',
    values: [
      { name: 'Empatía', phrase: 'La empatía como nuestra marca', description: 'Comprender a cada persona y las necesidades que presenta para brindarle una atención personalizada.', icon: 'empathy' },
      { name: 'Respeto', phrase: 'El respeto como nuestra huella', description: 'Cada proceso es diferente y respetamos el tiempo y la confianza que nos permiten tener.', icon: 'respect' },
      { name: 'Pasión', phrase: 'La pasión como nuestro motivante', description: 'A través de la motivación diaria dar lo mejor de nuestro trabajo, disfrutando cada fase en el camino y aprendiendo en equipo.', icon: 'passion' },
      { name: 'Innovación', phrase: 'La innovación como nuestra herramienta', description: 'La constante actualización estará presente en cada integrante del equipo para brindar el mejor servicio.', icon: 'innovation' },
    ] as const,
  },
  faqs: [
    { question: '¿Las pláticas para escuelas tienen costo?', answer: 'Las pláticas escolares descritas en esta web son gratuitas y presenciales. Podemos conversar sobre un tema y una fecha, sujetos a coordinación.' },
    { question: '¿Cómo solicito información sobre un servicio empresarial?', answer: 'Elige el servicio empresarial y abre «Solicitar información» para conocer las opciones de contacto. También puedes iniciar una conversación por WhatsApp.' },
    { question: '¿Puedo compartir información personal o de salud en esta web?', answer: 'Comparte únicamente tus datos de contacto y una necesidad general de tu organización cuando el canal esté disponible. No incluyas diagnósticos, datos de menores ni información de salud o de otras personas.' },
  ],
  contact: {
    title: 'Conversemos sobre el siguiente paso',
    body: 'Conversemos sobre cómo podemos acompañarte.',
  },
};

export const pageMeta = {
  home: { title: 'MAUVA | Escucharte es el primer paso', description: siteContent.home.description },
  services: { title: 'Servicios | MAUVA', description: 'Conoce los servicios de acompañamiento, empresariales y especializados de MAUVA.' },
  about: { title: 'Nosotros | MAUVA', description: 'Conoce el propósito de MAUVA, Centro de Bienestar Psicológico y Apoyo Educativo.' },
  notFound: { title: 'Página no encontrada | MAUVA', description: 'La página que buscas no está disponible. Vuelve al inicio para explorar los servicios.' },
};
