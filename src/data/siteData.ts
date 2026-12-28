export type ServiceCategory =
  | 'Proteção'
  | 'Som e Tecnologia'
  | 'Interior'
  | 'Personalização e Casa';

export interface ServiceItem {
  id: string;
  code: string;
  name: string;
  category: ServiceCategory;
  duration: string;
  minDays: number;
  maxDays: number;
  shortDesc: string;
  fullDesc: string;
  included: string[];
  featuredHome?: boolean;
}

export interface GallerySlide {
  id: string;
  code: string;
  title: string;
  subtitle?: string;
  image: string;
}

export interface BeforeAfterItem {
  id: string;
  code: string;
  tabLabel: string;
  title: string;
  description: string;
  beforeImage: string;
  afterImage: string;
  beforePos?: string;
  afterPos?: string;
}

export interface ReviewItem {
  id: string;
  initials: string;
  name: string;
  meta: string;
  timeAgo: string;
  text: string;
}

export interface TrackingOrder {
  os: string;
  plate: string;
  vehicle: string;
  client: string;
  status: string;
  step: number;
  totalSteps: number;
  serviceSummary: string;
  intakeDate: string;
  estimatedDelivery: string;
  mileage?: string;
  steps: {
    label: string;
    detail: string;
    done: boolean;
    current?: boolean;
  }[];
  checklist?: {
    item: string;
    status: string;
  }[];
  boxPhotos?: {
    title: string;
    caption: string;
    timestamp: string;
    image: string;
  }[];
  warranty?: {
    certificateId: string;
    protection: string;
    validUntil: string;
    nextReview: string;
  };
}

export const WHATSAPP_NUMBER = '5562991616072';
export const WHATSAPP_PHONE_DISPLAY = '(62) 99161-6072';
export const WHATSAPP_URL =
  'https://wa.me/5562991616072?text=Ol%C3%A1%21%20Vim%20pelo%20site%20da%20G30%20Est%C3%A9tica%20Automotiva%20e%20quero%20um%20or%C3%A7amento.';

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/g30estetica.go/',
  instagramHandle: '@g30estetica.go',
  facebook: 'https://web.facebook.com/g30estetica.go',
  tiktok: 'https://www.tiktok.com/@g30estetica.go',
  youtube: 'https://www.youtube.com/results?search_query=G30+Estetica+Automotiva+Goiania',
};

export const STUDIO_ADDRESS = {
  short: 'Av. T-10, 1480',
  full: 'Setor Bueno, Goiânia - GO',
  cep: 'CEP 74223-060',
  copyText: 'Av. T-10, 1480, Setor Bueno, Goiânia - GO, CEP 74223-060',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Av.+T-10+1480+Setor+Bueno+Goiania+GO',
  wazeUrl:
    'https://waze.com/ul?q=Av.%20T-10%201480%20Setor%20Bueno%20Goiania%20GO',
};

export const PARTNER_BRANDS = [
  'JBL',
  'Audison',
  'Hertz',
  'Alpine',
  'Pioneer',
  'Bravox',
  'Blam',
  'Stereo Designs',
  'Window Blue',
  'Positron',
];

export const CARPLAY_PATHS = [
  {
    id: 'sem-carplay',
    badge: 'Opção 01',
    title: 'Meu carro não tem CarPlay',
    desc: 'Para veículos de 2012 a 2018, instalamos CarPlay e Android Auto mantendo a central original de fábrica. Waze, Spotify e WhatsApp direto na tela.',
    cta: 'É o meu caso',
    waMessage: 'Olá! Meu carro não tem CarPlay e quero instalar mantendo a tela original. Modelo e ano: ',
  },
  {
    id: 'desbloqueio',
    badge: 'Opção 02',
    title: 'Já tenho CarPlay e quero mais',
    desc: 'Fazemos o desbloqueio da central para liberar aplicativos como YouTube, Netflix, Disney+ e Globoplay na tela do carro para os passageiros.',
    cta: 'Quero desbloquear',
    waMessage: 'Olá! Meu carro já tem CarPlay e quero fazer o desbloqueio de apps. Modelo e ano: ',
  },
  {
    id: 'central-nova',
    badge: 'Opção 03',
    title: 'Quero uma central nova',
    desc: 'Substituímos o sistema por uma central multimídia nova das melhores marcas, com tela maior, CarPlay sem fio, Android Auto e câmera de ré.',
    cta: 'Trocar central',
    waMessage: 'Olá! Quero colocar uma central multimídia nova com CarPlay. Modelo e ano: ',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'ppf',
    code: '01',
    name: 'Película PPF (Paint Protection Film)',
    category: 'Proteção',
    duration: '2 a 5 dias',
    minDays: 2,
    maxDays: 5,
    shortDesc: 'Película invisível autorregenerativa que segura riscos, pedrinhas e batidas de porta.',
    fullDesc:
      'Envelopamento transparente em poliuretano termoplástico (TPU) de alto brilho ou fosco. Pequenos riscos somem com o calor do sol ou água quente, preservando a pintura original.',
    included: [
      'Película TPU autorregenerativa sem uso de cola agressiva',
      'Aplicação parcial (capô, para-choque, faróis, bordas) ou carro inteiro',
      'Proteção contra pedrinhas na estrada, unhas de pet, insetos e batidas de porta',
      'Disponível em acabamento brilho espelhado ou PPF fosco acetinado',
    ],
    featuredHome: true,
  },
  {
    id: 'vitrificacao-ceramica',
    code: '02',
    name: 'Combo Vitrificação Automotiva',
    category: 'Proteção',
    duration: '2 a 3 dias',
    minDays: 2,
    maxDays: 3,
    shortDesc: 'Camada de proteção e brilho intenso sobre o verniz com garantia de 3 anos.',
    fullDesc:
      'Diferente de cera ou selante comum, cria uma camada resistente sobre o verniz contra raios UV, fezes de pássaros, seiva, chuva ácida e fuligem. Seminovos recebem polimento prévio.',
    included: [
      'Avaliação e polimento técnico em seminovos antes da aplicação',
      'Proteção hidrorrepelente e autolimpante de alto brilho',
      'Escudo contra raios UV, chuva ácida e temperaturas extremas',
      'Garantia oficial de 3 anos e parcelamento em até 6x',
    ],
    featuredHome: true,
  },
  {
    id: 'peliculas-especiais',
    code: '03',
    name: 'Películas Especiais (Window Blue®)',
    category: 'Proteção',
    duration: '1 dia',
    minDays: 1,
    maxDays: 1,
    shortDesc: 'Retém 84% a 89% do infravermelho e mais de 99% do UV sem escurecer o vidro.',
    fullDesc:
      'Aplicação de Window Blue® nanocerâmica e WindowPremium® em estúdio fechado próprio. Protege pele, olhos e painel com visibilidade dentro da lei, inclusive no para-brisa.',
    included: [
      'Bloqueio de 84% a 89% do calor infravermelho e 99%+ dos raios UV',
      'Estúdio climatizado próprio livre de poeira para aplicação perfeita',
      'Visibilidade noturna preservada dentro das normas do Contran',
      'Garantia vitalícia Window Blue® e segurança contra estilhaços',
    ],
    featuredHome: true,
  },
  {
    id: 'central-multimidia',
    code: '04',
    name: 'Central Multimídia e CarPlay',
    category: 'Som e Tecnologia',
    duration: '1 dia',
    minDays: 1,
    maxDays: 1,
    shortDesc: 'CarPlay em carro sem tela compatível, desbloqueio de apps e centrais novas.',
    fullDesc:
      'Espelhamento iOS e Android mantendo os comandos originais do volante. Atendemos veículos 2012 a 2018 sem CarPlay, desbloqueio de vídeo/streaming e troca completa de central.',
    included: [
      'Integração CarPlay e Android Auto sem perder funções originais',
      'Desbloqueio de aplicativos de streaming para veículos compatíveis',
      'Instalação de centrais multimídia novas com câmera de ré e sensores',
      'Acabamento original sem cortes na fiação de fábrica',
    ],
    featuredHome: true,
  },
  {
    id: 'som-automotivo',
    code: '05',
    name: 'Som Automotivo e Projetos',
    category: 'Som e Tecnologia',
    duration: '1 a 2 dias',
    minDays: 1,
    maxDays: 2,
    shortDesc: 'Projetos sob medida com JBL, Audison, Hertz, Alpine, Pioneer, Bravox e Blam.',
    fullDesc:
      'Montagem de projetos de áudio de alta fidelidade ou potência com alto-falantes, subwoofers, amplificadores, tweeters, crossovers e caixas personalizadas. Cobrimos oferta anunciada.',
    included: [
      'Consultoria acústica para o projeto ideal no seu veículo',
      'Marcas líderes: JBL, Audison, Hertz, Alpine, Pioneer, Blam e Stereo Designs',
      'Tratamento acústico de portas e cabeamento blindado',
      'Condição especial: cobrimos oferta anunciada da concorrência',
    ],
  },
  {
    id: 'alarmes-seguranca',
    code: '06',
    name: 'Alarmes e Segurança (Positron)',
    category: 'Som e Tecnologia',
    duration: 'Meio período',
    minDays: 0.5,
    maxDays: 0.5,
    shortDesc: 'Instalação de alarmes Positron, bloqueadores e controle pelo celular.',
    fullDesc:
      'Proteção eletrônica completa com instalação limpa, preservação da garantia elétrica e integração com chave original ou aplicativo.',
    included: [
      'Alarmes Positron (linha PX360BT e dedicados) com sensores ultrassom',
      'Subida automática de vidros e travamento integrado',
      'Instalação técnica sem emendas expostas no chicote',
      'Testes completos de alcance e bloqueio na entrega',
    ],
  },
  {
    id: 'bancos-couro',
    code: '07',
    name: 'Limpeza e Hidratação de Couro',
    category: 'Interior',
    duration: '1 dia',
    minDays: 1,
    maxDays: 1,
    shortDesc: 'Limpeza pH neutro e hidratação que evita ressecamento, rachaduras e brilho artificial.',
    fullDesc:
      'Remove oleosidade, poeira e transferência de cor dos bancos em couro natural ou sintético, devolvendo a maciez e o acabamento fosco original.',
    included: [
      'Escovação suave de costuras e perfurações com produto pH neutro',
      'Remoção de manchas leves e brilho oleoso acumulado',
      'Hidratação nutritiva de toque seco contra rachaduras',
      'Proteção UV para preservar a cor do revestimento interno',
    ],
  },
  {
    id: 'bancos-tecido',
    code: '08',
    name: 'Bancos de Tecido e Impermeabilização',
    category: 'Interior',
    duration: '1 dia',
    minDays: 1,
    maxDays: 1,
    shortDesc: 'Lavagem a seco, extração profunda e impermeabilização contra líquidos e manchas.',
    fullDesc:
      'Bancos encardidos ou manchados? Fazemos a limpeza profunda com extratora profissional e aplicamos impermeabilizante que repele café, água e sujeira.',
    included: [
      'Aspiração detalhada de estofados, trilhos e carpetes',
      'Extração profunda de manchas e ácaros sem encharcar a espuma',
      'Impermeabilização protetora contra derramamento de líquidos',
      'Secagem controlada dentro do estúdio antes da entrega',
    ],
  },
  {
    id: 'oxi-sanitizacao',
    code: '09',
    name: 'Oxi-sanitização de Cabine e Ar',
    category: 'Interior',
    duration: 'Meio período',
    minDays: 0.5,
    maxDays: 0.5,
    shortDesc: 'Higienização do ar-condicionado que elimina até 99% de bactérias, vírus e fungos.',
    fullDesc:
      'Tratamento com ozônio na cabine e dutos de ventilação para neutralizar odores de cigarro, umidade, mofo e microrganismos causadores de alergias.',
    included: [
      'Ciclo controlado com gerador de ozônio em cabine fechada',
      'Eliminação de até 99% de fungos, vírus e bactérias nos dutos',
      'Remoção de odores persistentes sem uso de perfumes fortes',
      'Inspeção e recomendação de troca do filtro de cabine',
    ],
  },
  {
    id: 'plotter-automotivo',
    code: '10',
    name: 'Plotter Automotivo e Personalização',
    category: 'Personalização e Casa',
    duration: '1 a 2 dias',
    minDays: 1,
    maxDays: 2,
    shortDesc: 'Faixas, detalhes esportivos, blackout e recortes sob medida para personalizar seu carro.',
    fullDesc:
      'Personalização visual com vinis automotivos de alta performance: faixas esportivas, teto black piano, chrome delete e detalhes exclusivos.',
    included: [
      'Recorte computadorizado de precisão para frisos, grade e teto',
      'Chrome delete e acabamentos black piano ou fibra',
      'Vinil automotivo removível sem danificar o verniz original',
      'Acabamento em estúdio fechado com alinhamento milimétrico',
    ],
  },
  {
    id: 'pelicula-residencial',
    code: '11',
    name: 'Película Residencial (Home Service)',
    category: 'Personalização e Casa',
    duration: '1 dia',
    minDays: 1,
    maxDays: 1,
    shortDesc: 'A tecnologia das películas automotivas na sua casa ou escritório: menos calor e 99% UV.',
    fullDesc:
      'Reduza até 95% da sensação térmica e o ofuscamento em sacadas, salas e escritórios sem perder a transparência e economizando ar-condicionado.',
    included: [
      'Rejeição de até 88% do infravermelho e 99% dos raios UV',
      '75% de visibilidade com conforto térmico e proteção de móveis',
      'Privacidade, segurança contra estilhaços e economia de energia',
      'Garantia oficial de 3 anos com equipe especializada G30',
    ],
  },
  {
    id: 'polimento-cristalizacao',
    code: '12',
    name: 'Polimento Técnico e Cristalização',
    category: 'Proteção',
    duration: '1 a 2 dias',
    minDays: 1,
    maxDays: 2,
    shortDesc: 'Correção de micro-riscos na pintura e cristalização hidrofóbica para o para-brisa.',
    fullDesc:
      'Recupera a profundidade do brilho removendo marcas de lavagem e chuva ácida, além de cristalizar vidros para máxima visibilidade sob chuva forte.',
    included: [
      'Descontaminação de pintura e medição de espessura de verniz',
      'Polimento em etapas para restaurar o reflexo e eliminar teias de aranha',
      'Remoção de marcas d’água e chuva ácida nos vidros',
      'Cristalização de para-brisa com efeito hidrorrepelente',
    ],
  },
  {
    id: 'pedido-revisao',
    code: '13',
    name: 'Pedido de Revisão',
    category: 'Proteção',
    duration: 'Meio período',
    minDays: 0.5,
    maxDays: 0.5,
    shortDesc: 'Revisão periódica e acompanhamento pós-serviço de PPF, vitrificação ou película.',
    fullDesc:
      'Inspeção completa de manutenção para manter garantia e acabamento de PPF, vitrificação cerâmica ou películas instaladas na G30.',
    included: [
      'Avaliação técnica das bordas de PPF, brilho da vitrificação ou película',
      'Limpeza técnica de manutenção e conferência de hidrofobia',
      'Registro na aba Revisões com acompanhamento pós-serviço',
    ],
  },
];

export const GALLERY_SLIDES: GallerySlide[] = [
  {
    id: 'ppf-box',
    code: '01 / 08',
    title: 'PPF Autorregenerativo no Box',
    subtitle: 'Aplicação sob medida em estúdio climatizado na Setor Bueno para proteção contra pedras e riscos',
    image: '/assets/g30_ppf_box_1797281107481-xxwDASQ6.webp',
  },
  {
    id: 'suv-preto',
    code: '02 / 08',
    title: 'SUV Preto · Combo Vitrificação',
    subtitle: 'Preto intenso, brilho profundo e proteção cerâmica com 3 anos de garantia na G30',
    image: '/assets/g30_suv_preto_box_1797281106763-BR7HRC25.webp',
  },
  {
    id: 'porsche-718',
    code: '03 / 08',
    title: 'Porsche 718 · Proteção Completa',
    subtitle: 'Correção de verniz e vitrificação cerâmica para esportivos e carros 0 km',
    image: '/assets/aistudio/04-galeria-porsche-exterior_a75e2384.webp',
  },
  {
    id: 'bmw-serie-3',
    code: '04 / 08',
    title: 'BMW Série 3 · Window Blue®',
    subtitle: 'Conforto térmico com bloqueio de até 89% do infravermelho e acabamento discreto',
    image: '/assets/aistudio/01-hero-bmw-g30_3c4cab94.webp',
  },
  {
    id: 'polimento-5050',
    code: '05 / 08',
    title: 'Correção de Pintura 50/50',
    subtitle: 'Comparativo real antes da vitrificação eliminando marcas de lavagem e opacidade',
    image: '/assets/g30_polimento_5050_1797281106384-Cqsy8-Pb.webp',
  },
  {
    id: 'porsche-interior',
    code: '06 / 08',
    title: 'Interior · Couro Hidratado',
    subtitle: 'Limpeza pH neutro e hidratação com toque seco preservando a maciez original',
    image: '/assets/aistudio/05-galeria-porsche-interior_88ae65da.webp',
  },
  {
    id: 'compass-motor',
    code: '07 / 08',
    title: 'Jeep Compass · Detalhamento',
    subtitle: 'Cuidado técnico completo do cofre e cabine com oxi-sanitização',
    image: '/assets/g30_motor_depois_1797281132516-CZ13IjAj.webp',
  },
  {
    id: 'chassi',
    code: '08 / 08',
    title: 'Proteção Inferior e Acabamento',
    subtitle: 'Limpeza detalhada e preparação para veículos de uso urbano e estrada',
    image: '/assets/g30_chassi_depois_1797281158066-B7Sa6tJT.webp',
  },
];

export const BEFORE_AFTER_ITEMS: BeforeAfterItem[] = [
  {
    id: 'interior',
    code: '01',
    tabLabel: 'Interior',
    title: 'Higienização e impermeabilização · Jeep Renegade',
    description:
      'Extração profunda de estofados, carpetes e soleiras com hidratação e proteção contra novas manchas no estúdio da Setor Bueno.',
    beforeImage: '/assets/aistudio/02-antes-renegade_641d048a.webp',
    afterImage: '/assets/aistudio/03-depois-renegade_cb5c603f.webp',
    beforePos: 'center 52%',
    afterPos: 'center 78%',
  },
  {
    id: 'motor',
    code: '02',
    tabLabel: 'Motor',
    title: 'Detalhamento técnico de cofre · Jeep Compass',
    description:
      'Remoção completa da poeira impregnada com isolamento de módulos e condicionamento fosco de plásticos e mangueiras.',
    beforeImage: '/assets/g30_motor_antes_1797281108269-B1cBflJR.webp',
    afterImage: '/assets/g30_motor_depois_1797281132516-CZ13IjAj.webp',
  },
  {
    id: 'chassi',
    code: '03',
    tabLabel: 'Chassi',
    title: 'Limpeza técnica de chassi e suspensão',
    description:
      'Desengraxe e lavagem detalhada de assoalho, braços de suspensão e proteções inferiores, devolvendo o acabamento limpo.',
    beforeImage: '/assets/g30_chassi_antes_1797281134175-CoGxxlfB.webp',
    afterImage: '/assets/g30_chassi_depois_1797281158066-B7Sa6tJT.webp',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    num: '01',
    tag: 'Etapa 01',
    title: 'Escolha o serviço ou fale no WhatsApp',
    desc: 'Selecione o porte do seu carro e o que precisa — PPF, Window Blue®, vitrificação, som ou CarPlay — direto pelo site.',
  },
  {
    num: '02',
    tag: 'Etapa 02',
    title: 'Deixe na Setor Bueno ou peça o Leva e Traz',
    desc: 'Você traz seu veículo ao Setor Bueno (com sala de espera climatizada) ou nossa equipe busca e devolve pronto.',
  },
  {
    num: '03',
    tag: 'Etapa 03',
    title: 'Acompanhe no box e saia com garantia',
    desc: 'Veja o andamento pelo link do cliente, pague em até 6x e retire seu carro com certificado de garantia G30.',
  },
];

export const GOOGLE_REVIEWS: ReviewItem[] = [
  {
    id: 'neuemerson',
    initials: 'NA',
    name: 'Neuémerson A.',
    meta: 'Avaliação verificada · Google',
    timeAgo: 'Recente',
    text: '"Atendimento muito bom, serviço excelente e rápido, sala de espera aconchegante. Recomendo demais a equipe da G30 Estética Automotiva."',
  },
  {
    id: 'sandro',
    initials: 'SG',
    name: 'Sandro G.',
    meta: 'Avaliação verificada · Google',
    timeAgo: 'Recente',
    text: '"Realizei a instalação de um alarme Positron PX360BT, ficou ótimo! Instalação super limpa e atendimento nota 10. Ganhou um novo cliente."',
  },
  {
    id: 'eder-cliente',
    initials: 'RM',
    name: 'Rodrigo M.',
    meta: 'Avaliação verificada · Google',
    timeAgo: '1 mês atrás',
    text: '"Fiz aplicação de Window Blue e vitrificação na minha caminhonete. O estúdio fechado faz diferença no acabamento e o atendimento do Éder foi impecável."',
  },
  {
    id: 'carplay-cliente',
    initials: 'LF',
    name: 'Lucas F.',
    meta: 'Avaliação verificada · Google',
    timeAgo: '2 meses atrás',
    text: '"Instalei CarPlay e projeto de som JBL no meu carro na Setor Bueno. Ficou com cara de original de fábrica e ainda parcelei em 6x."',
  },
];

export const FAQS = [
  {
    q: 'Como funciona o Leva e Traz da G30?',
    a: 'Você pode deixar seu carro aqui no Setor Bueno (Av. T-10, 1480) ou solicitar que nossa equipe busque e devolva seu veículo pronto em Goiânia, com agendamento prévio.',
  },
  {
    q: 'O CarPlay funciona sem perder a central original?',
    a: 'Sim. Para carros de 2012 a 2018 instalamos a interface mantendo a tela e os comandos de volante originais. Para carros que já têm CarPlay, fazemos o desbloqueio ou trocamos por uma central nova.',
  },
  {
    q: 'Qual a diferença da película Window Blue® para a comum?',
    a: 'A película comum retém apenas 10% a 20% do infravermelho e escurece muito o vidro. A Window Blue® nanocerâmica bloqueia de 84% a 89% do calor e 99%+ do UV mantendo alta visibilidade, com garantia vitalícia.',
  },
  {
    q: 'Quais as formas de pagamento e garantias?',
    a: 'Parcelamos em até 6x no cartão (crédito, débito ou Pix). Vitrificação e película residencial têm 3 anos de garantia, e a Window Blue® conta com garantia vitalícia.',
  },
];

export const VEHICLE_SIZES = [
  { id: 'hatch', label: 'Hatch', examples: 'Polo, Golf, Onix, Mini Cooper, A3' },
  { id: 'sedan', label: 'Sedan', examples: 'Corolla, Civic, BMW Série 3, Classe C' },
  { id: 'suv', label: 'SUV', examples: 'Compass, Renegade, Tracker, Q5, X3' },
  { id: 'picape', label: 'Picape / Esportivo', examples: 'Ford Ranger, Hilux, S10, RAM, Porsche' },
];

export const TIME_SLOTS = [
  { time: '08:00', period: 'Manhã · Setor Bueno' },
  { time: '09:30', period: 'Manhã · Setor Bueno' },
  { time: '11:00', period: 'Manhã · Setor Bueno' },
  { time: '13:30', period: 'Tarde · Setor Bueno' },
  { time: '15:00', period: 'Tarde · Setor Bueno' },
  { time: '16:30', period: 'Tarde · Setor Bueno' },
];

export const DEMO_ORDERS: TrackingOrder[] = [
  {
    os: 'J85-101',
    plate: 'GYN-4B21',
    vehicle: 'Ford Ranger 2026 Cinza',
    client: 'Rafael Mendes',
    status: 'Em execução',
    step: 3,
    totalSteps: 5,
    serviceSummary: 'PPF Fosco Completo + Película Window Blue®',
    intakeDate: '15/12/2026 às 08:30',
    estimatedDelivery: '17/12/2026 às 17:30',
    mileage: '1.240 km',
    steps: [
      { label: 'Entrada no box', detail: 'Check-in registrado na Setor Bueno', done: true },
      { label: 'Vistoria digital', detail: '12 pontos inspecionados', done: true },
      { label: 'Execução técnica', detail: 'Aplicação de PPF no estúdio climatizado', done: false, current: true },
      { label: 'Controle de qualidade', detail: 'Inspeção de bordas e acabamento', done: false },
      { label: 'Pronto para entrega', detail: 'Emissão do certificado digital', done: false },
    ],
    boxPhotos: [
      {
        title: 'Aplicação de PPF em andamento',
        caption: 'Instalação em estúdio fechado livre de poeira na unidade Setor Bueno.',
        timestamp: 'Hoje · 14:20',
        image: '/assets/g30_ppf_box_1797281107481-xxwDASQ6.webp',
      },
    ],
  },
  {
    os: 'J85-102',
    plate: 'MAR-7180',
    vehicle: 'Porsche 718 Boxster Azul',
    client: 'Eduardo Silva',
    status: 'Controle de qualidade',
    step: 4,
    totalSteps: 5,
    serviceSummary: 'PPF Frontal + Vitrificação Cerâmica + Hidratação de Couro',
    intakeDate: '14/12/2026 às 09:00',
    estimatedDelivery: '17/12/2026 às 16:00',
    mileage: '12.840 km',
    steps: [
      { label: 'Entrada no box', detail: 'Check-in concluído', done: true },
      { label: 'Vistoria digital', detail: 'Pintura e interior fotografados', done: true },
      { label: 'Execução técnica', detail: 'PPF e vitrificação finalizados', done: true },
      { label: 'Controle de qualidade', detail: 'Cura final e revisão de brilho', done: false, current: true },
      { label: 'Pronto para entrega', detail: 'Aguardando liberação final', done: false },
    ],
    boxPhotos: [
      {
        title: 'Acabamento externo no box',
        caption: 'Inspeção de brilho e alinhamento de película sob iluminação do estúdio.',
        timestamp: 'Hoje · 16:05',
        image: '/assets/aistudio/04-galeria-porsche-exterior_a75e2384.webp',
      },
    ],
  },
  {
    os: 'J85-103',
    plate: 'GOI-9C14',
    vehicle: 'Jeep Renegade Branco',
    client: 'Camila Torres',
    status: 'Vistoria',
    step: 2,
    totalSteps: 5,
    serviceSummary: 'Impermeabilização de Bancos + Oxi-sanitização + Central CarPlay',
    intakeDate: '16/12/2026 às 09:30',
    estimatedDelivery: '16/12/2026 às 18:00',
    mileage: '48.900 km',
    steps: [
      { label: 'Entrada no box', detail: 'Recebido via Leva e Traz', done: true },
      { label: 'Vistoria digital', detail: 'Registrando fotos de entrada', done: false, current: true },
      { label: 'Execução técnica', detail: 'Aguardando início da extração e multimídia', done: false },
      { label: 'Controle de qualidade', detail: 'Pendente', done: false },
      { label: 'Pronto para entrega', detail: 'Pendente', done: false },
    ],
  },
  {
    os: 'J85-104',
    plate: 'SET-2D88',
    vehicle: 'Audi Q5 Preto',
    client: 'Lucas Ferreira',
    status: 'Pronto',
    step: 5,
    totalSteps: 5,
    serviceSummary: 'Combo Vitrificação 3 Anos + Som JBL/Audison + Window Blue®',
    intakeDate: '13/12/2026 às 08:30',
    estimatedDelivery: '16/12/2026 às 17:00',
    mileage: '28.450 km',
    steps: [
      { label: 'Entrada no box', detail: 'Check-in concluído', done: true },
      { label: 'Vistoria digital', detail: '12/12 itens verificados', done: true },
      { label: 'Execução técnica', detail: 'Vitrificação, películas e som finalizados', done: true },
      { label: 'Controle de qualidade', detail: 'Aprovado 100% pelo consultor técnico', done: true },
      { label: 'Pronto para entrega', detail: 'Liberado para retirada na Setor Bueno', done: true, current: true },
    ],
    checklist: [
      { item: 'Lataria e alinhamento de painéis', status: 'Conforme' },
      { item: 'Para-choques dianteiro e traseiro', status: 'Conforme' },
      { item: 'Faróis e lanternas', status: 'Conforme' },
      { item: 'Para-brisa e vidros laterais (Window Blue)', status: 'Conforme' },
      { item: 'Rodas e pneus', status: 'Conforme' },
      { item: 'Retrovisores e frisos', status: 'Conforme' },
      { item: 'Bancos e revestimento interno', status: 'Conforme' },
      { item: 'Central multimídia e comandos', status: 'Conforme' },
      { item: 'Qualidade acústica e amplificador', status: 'Testado' },
      { item: 'Cofre do motor', status: 'Conforme' },
      { item: 'Pertences e estepe', status: 'Conferido' },
      { item: 'Medição de verniz inicial', status: '118–132 µm' },
    ],
    boxPhotos: [
      {
        title: 'Resultado final após vitrificação',
        caption: 'Profundidade de preto e reflexo nítido no estúdio da G30 Estética Automotiva.',
        timestamp: 'Hoje · 15:40',
        image: '/assets/g30_suv_preto_box_1797281106763-BR7HRC25.webp',
      },
    ],
    warranty: {
      certificateId: 'J85-CERT-2026-104',
      protection: 'Combo Vitrificação Cerâmica + Window Blue®',
      validUntil: '16/12/2029 (3 anos) / Vitalícia (Película)',
      nextReview: '16/06/2027 (Revisão Semestral)',
    },
  },
];
