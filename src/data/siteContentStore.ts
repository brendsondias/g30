import {
  BEFORE_AFTER_ITEMS,
  GALLERY_SLIDES,
  STUDIO_ADDRESS,
  WHATSAPP_NUMBER,
  WHATSAPP_PHONE_DISPLAY,
  type BeforeAfterItem,
  type GallerySlide,
} from './siteData';

export interface SiteContentConfig {
  // Dobra 1: Hero
  heroRatingBadge: string;
  heroLocationBadge: string;
  heroTitleStart: string;
  heroTitleHighlight: string;
  heroTitleEnd: string;
  heroSubtitle: string;
  heroImage: string;

  // Dobra 2: Galeria 3D
  galleryEyebrow: string;
  galleryTitle: string;
  gallerySlides: GallerySlide[];

  // Dobra 3: Serviços
  servicesEyebrow: string;
  servicesTitle: string;
  servicesSubtitle: string;
  catalogTitle: string;
  catalogSubtitle: string;

  // Dobra 4: Multimídia & CarPlay
  carplayEyebrow: string;
  carplayTitle: string;
  carplaySubtitle: string;

  // Dobra 5: Antes & Depois
  beforeAfterEyebrow: string;
  beforeAfterTitle: string;
  beforeAfterItems: BeforeAfterItem[];

  // Dobra 6: Avaliações
  reviewsRating: string;
  reviewsCountText: string;
  reviewsLocationText: string;
  reviewsHighlights: string;

  // Dobra 7: Banner Acompanhamento
  trackingTitle: string;
  trackingSubtitle: string;

  // Dobra 8: Localização & Contato
  locationTitle: string;
  locationSubtitle: string;
  addressShort: string;
  addressFull: string;
  addressCep: string;
  phoneDisplay: string;
  whatsappNumber: string;
}

export const DEFAULT_SITE_CONTENT: SiteContentConfig = {
  heroRatingBadge: '4,5 no Google',
  heroLocationBadge: '269 avaliações · Av. T-10, Setor Bueno',
  heroTitleStart: 'Seu carro nas mãos de quem é',
  heroTitleHighlight: 'autoridade',
  heroTitleEnd: 'no assunto.',
  heroSubtitle:
    'Película PPF, Window Blue®, vitrificação cerâmica, som automotivo e CarPlay no coração do Setor Bueno em Goiânia. Você deixa o carro na Av. T-10 ou a gente busca.',
  heroImage: '/assets/aistudio/01-hero-bmw-g30_3c4cab94.webp',

  galleryEyebrow: 'PROJETOS NO ESTÚDIO',
  galleryTitle: 'Trabalhos recentes no box.',
  gallerySlides: GALLERY_SLIDES,

  servicesEyebrow: 'SERVIÇOS DA G30',
  servicesTitle: 'Tudo o que seu carro precisa, em um endereço só.',
  servicesSubtitle:
    'Do primeiro risco que você quer evitar com PPF ao som e CarPlay que você sempre quis. Toque em um serviço ou abra o catálogo completo.',
  catalogTitle: 'Quer ver todos os serviços da G30?',
  catalogSubtitle:
    'Além de PPF, Vitrificação, Window Blue® e Multimídia, fazemos projetos de som com JBL e Audison, alarmes Positron, hidratação de couro, impermeabilização de tecido, oxi-sanitização, plotter automotivo e película residencial.',

  carplayEyebrow: 'MULTIMÍDIA & CARPLAY',
  carplayTitle: 'Seu celular na tela do carro. Qual é o seu caso?',
  carplaySubtitle:
    'Cada veículo pede uma solução sob medida. Escolha o cenário do seu carro e fale direto com um especialista no WhatsApp.',

  beforeAfterEyebrow: 'ANTES & DEPOIS',
  beforeAfterTitle: 'Resultado real no mesmo ângulo.',
  beforeAfterItems: BEFORE_AFTER_ITEMS,

  reviewsRating: '4,5',
  reviewsCountText: '269 avaliações no Google',
  reviewsLocationText: 'Google · Setor Bueno, Goiânia',
  reviewsHighlights:
    'Atendimento da equipe · Serviço rápido · Sala de espera aconchegante · Acabamento em películas, som e PPF',

  trackingTitle: 'Acompanhe cada etapa do seu carro no box pelo celular.',
  trackingSubtitle:
    'Da vistoria de entrada às fotos reais no estúdio do Setor Bueno, você acompanha tudo pela placa do veículo e recebe o certificado digital na entrega.',

  locationTitle: 'Estamos no coração do Bueno.',
  locationSubtitle:
    'Na Av. T-10, Setor Bueno, perto de tudo. Deixe o carro e resolva sua vida, ou peça o Leva e Traz. Enquanto espera, temos sala climatizada e confortável.',
  addressShort: STUDIO_ADDRESS.short,
  addressFull: STUDIO_ADDRESS.full,
  addressCep: STUDIO_ADDRESS.cep,
  phoneDisplay: WHATSAPP_PHONE_DISPLAY,
  whatsappNumber: WHATSAPP_NUMBER,
};

const SITE_CONTENT_STORAGE_KEY = 'g30_site_content_v1';

function normalizeAssetUrl(url: string): string {
  return typeof url === 'string' && url.startsWith('/assets/') && url.endsWith('.jpg')
    ? `${url.slice(0, -4)}.webp`
    : url;
}

function normalizeSiteContent(cfg: SiteContentConfig): SiteContentConfig {
  return {
    ...cfg,
    heroImage: normalizeAssetUrl(cfg.heroImage),
    gallerySlides: cfg.gallerySlides.map((s) => ({
      ...s,
      image: normalizeAssetUrl(s.image),
    })),
    beforeAfterItems: cfg.beforeAfterItems.map((item) => ({
      ...item,
      beforeImage: normalizeAssetUrl(item.beforeImage),
      afterImage: normalizeAssetUrl(item.afterImage),
    })),
  };
}

export function loadSiteContent(): SiteContentConfig {
  try {
    const raw = localStorage.getItem(SITE_CONTENT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return normalizeSiteContent({
          ...DEFAULT_SITE_CONTENT,
          ...parsed,
          gallerySlides:
            Array.isArray(parsed.gallerySlides) && parsed.gallerySlides.length > 0
              ? parsed.gallerySlides
              : DEFAULT_SITE_CONTENT.gallerySlides,
          beforeAfterItems:
            Array.isArray(parsed.beforeAfterItems) && parsed.beforeAfterItems.length > 0
              ? parsed.beforeAfterItems
              : DEFAULT_SITE_CONTENT.beforeAfterItems,
        });
      }
    }
  } catch {
    // ignore
  }
  return structuredClone(DEFAULT_SITE_CONTENT);
}

export function saveSiteContent(content: SiteContentConfig, sync = true): void {
  try {
    localStorage.setItem(SITE_CONTENT_STORAGE_KEY, JSON.stringify(content));
  } catch {
    // ignore quota errors
  }
  if (sync) {
    fetch('/api/site-content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ siteContent: content }),
    }).catch(() => {});
  }
}

export async function fetchSiteContentFromServer(): Promise<SiteContentConfig | null> {
  try {
    const res = await fetch('/api/site-content');
    if (!res.ok) return null;
    const data = await res.json();
    if (data.siteContent && typeof data.siteContent === 'object') {
      const merged = normalizeSiteContent({
        ...DEFAULT_SITE_CONTENT,
        ...data.siteContent,
        gallerySlides:
          Array.isArray(data.siteContent.gallerySlides) && data.siteContent.gallerySlides.length > 0
            ? data.siteContent.gallerySlides
            : DEFAULT_SITE_CONTENT.gallerySlides,
        beforeAfterItems:
          Array.isArray(data.siteContent.beforeAfterItems) &&
          data.siteContent.beforeAfterItems.length > 0
            ? data.siteContent.beforeAfterItems
            : DEFAULT_SITE_CONTENT.beforeAfterItems,
      });
      saveSiteContent(merged, false);
      return merged;
    }
  } catch {
    // ignore
  }
  return null;
}

export async function resetSiteContentAsync(): Promise<SiteContentConfig> {
  const fresh = structuredClone(DEFAULT_SITE_CONTENT);
  saveSiteContent(fresh, false);
  try {
    await fetch('/api/site-content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ siteContent: null }),
    });
  } catch {
    // ignore
  }
  return fresh;
}
