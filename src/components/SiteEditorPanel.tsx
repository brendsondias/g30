import React, { useEffect, useState } from 'react';
import { ChevronDown, Image as ImageIcon, RotateCcw, Save, Upload } from 'lucide-react';
import {
  fetchSiteContentFromServer,
  loadSiteContent,
  resetSiteContentAsync,
  saveSiteContent,
  type SiteContentConfig,
} from '../data/siteContentStore';

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler imagem'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Imagem inválida'));
      img.onload = () => {
        const maxW = 1280;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (nextVal: string) => void;
}

const ImageField: React.FC<ImageFieldProps> = ({ label, value, onChange }) => {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file);
      onChange(dataUrl);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2 rounded-xl border border-[#241D0B] bg-black/50 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D1C0A6]">
          <ImageIcon className="h-3.5 w-3.5 text-[#FCBA25]" />
          {label}
        </span>
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#3A2B0A] bg-[#141007] px-2.5 py-1 text-[11px] font-medium text-[#FCBA25] hover:border-[#FCBA25]">
          <Upload className="h-3 w-3" />
          <span>{uploading ? 'Processando...' : 'Enviar imagem'}</span>
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </label>
      </div>

      <div className="flex items-center gap-3">
        <img
          src={value}
          alt={label}
          className="h-14 w-20 shrink-0 rounded-lg border border-[#2C220D] bg-black object-cover"
        />
        <input
          type="text"
          value={value.startsWith('data:') ? '[Imagem enviada do dispositivo]' : value}
          onChange={(e) => {
            if (!e.target.value.startsWith('[Imagem')) onChange(e.target.value);
          }}
          placeholder="/assets/... ou https://..."
          className="w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 font-[family-name:var(--font-mono)] text-[11px] text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
        />
      </div>
    </div>
  );
};

export const SiteEditorPanel: React.FC = () => {
  const [draft, setDraft] = useState<SiteContentConfig>(() => loadSiteContent());
  const [openDobra, setOpenDobra] = useState<string>('dobra-1');
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    fetchSiteContentFromServer().then((serverCfg) => {
      if (serverCfg) setDraft(serverCfg);
    });
  }, []);

  const updateField = <K extends keyof SiteContentConfig>(key: K, val: SiteContentConfig[K]) => {
    setDraft((prev) => ({ ...prev, [key]: val }));
  };

  const handleSave = () => {
    saveSiteContent(draft, true);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2600);
  };

  const handleReset = async () => {
    const fresh = await resetSiteContentAsync();
    setDraft(fresh);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2600);
  };

  const sections: { id: string; title: string; subtitle: string }[] = [
    { id: 'dobra-1', title: 'Dobra 1 · Hero (Topo e Imagem Principal)', subtitle: 'Selo, título principal, subtítulo e foto de fundo' },
    { id: 'dobra-2', title: 'Dobra 2 · Galeria 3D (Projetos)', subtitle: 'Título da galeria e os 8 slides com foto e legenda' },
    { id: 'dobra-3', title: 'Dobra 3 · Serviços e Catálogo', subtitle: 'Textos de abertura e banner do catálogo completo' },
    { id: 'dobra-4', title: 'Dobra 4 · Multimídia & CarPlay', subtitle: 'Título e subtítulo da seção de 3 caminhos' },
    { id: 'dobra-5', title: 'Dobra 5 · Antes & Depois', subtitle: 'Título e fotos antes/depois de cada comparativo' },
    { id: 'dobra-6', title: 'Dobra 6 · Avaliações do Google', subtitle: 'Nota, contagem de avaliações e destaques' },
    { id: 'dobra-7', title: 'Dobra 7 · Banner Acompanhar Serviço', subtitle: 'Chamada do portal de acompanhamento por placa' },
    { id: 'dobra-8', title: 'Dobra 8 · Localização e Contato', subtitle: 'Endereço, CEP, telefone e textos da seção' },
  ];

  return (
    <div className="mt-6 space-y-4">
      {/* Top Save Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#33270B] bg-[#0D0B07] p-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold text-[#F5F1EA]">
            Editor de textos e imagens por dobras do site
          </p>
          <p className="text-[11px] text-[#A89F95]">
            Edite qualquer dobra abaixo, envie novas fotos e clique em &quot;Salvar alterações&quot; para publicar no site.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {savedToast && (
            <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 font-[family-name:var(--font-mono)] text-[10px] text-emerald-300">
              Alterações salvas no site!
            </span>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#3A2B0A] bg-[#141007] px-3.5 py-2 text-xs text-[#D1C0A6] hover:border-[#FCBA25]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#FCBA25]" />
            <span>Restaurar padrão</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="shiny-cta inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
          >
            <span className="shiny-cta-label inline-flex items-center gap-1.5">
              <Save className="h-3.5 w-3.5" />
              Salvar alterações do site
            </span>
          </button>
        </div>
      </div>

      {/* Accordion per Dobra */}
      <div className="space-y-3">
        {sections.map((sec) => {
          const isOpen = openDobra === sec.id;
          return (
            <div
              key={sec.id}
              className={`overflow-hidden rounded-2xl border transition-colors ${
                isOpen ? 'border-[#FCBA25]/60 bg-[#0F0C07]' : 'border-[#241D0B] bg-[#0B0906]'
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenDobra(isOpen ? '' : sec.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-sm text-[#F5F1EA] sm:text-base">
                    {sec.title}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-[#A89F95]">{sec.subtitle}</p>
                </div>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#FCBA25] transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="space-y-4 border-t border-[#241D0B] p-5">
                  {sec.id === 'dobra-1' && (
                    <>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs text-[#D1C0A6]">Selo de nota</label>
                          <input
                            value={draft.heroRatingBadge}
                            onChange={(e) => updateField('heroRatingBadge', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#D1C0A6]">Selo de localização</label>
                          <input
                            value={draft.heroLocationBadge}
                            onChange={(e) => updateField('heroLocationBadge', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div>
                          <label className="block text-xs text-[#D1C0A6]">Título (início)</label>
                          <input
                            value={draft.heroTitleStart}
                            onChange={(e) => updateField('heroTitleStart', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#FCBA25]">Palavra em destaque</label>
                          <input
                            value={draft.heroTitleHighlight}
                            onChange={(e) => updateField('heroTitleHighlight', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#FCBA25] outline-none focus:border-[#FCBA25]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#D1C0A6]">Título (final)</label>
                          <input
                            value={draft.heroTitleEnd}
                            onChange={(e) => updateField('heroTitleEnd', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs text-[#D1C0A6]">Subtítulo do Hero</label>
                        <textarea
                          rows={2}
                          value={draft.heroSubtitle}
                          onChange={(e) => updateField('heroSubtitle', e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                        />
                      </div>

                      <ImageField
                        label="Imagem de fundo do Hero"
                        value={draft.heroImage}
                        onChange={(v) => updateField('heroImage', v)}
                      />
                    </>
                  )}

                  {sec.id === 'dobra-2' && (
                    <>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs text-[#D1C0A6]">Sobretítulo</label>
                          <input
                            value={draft.galleryEyebrow}
                            onChange={(e) => updateField('galleryEyebrow', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#D1C0A6]">Título da galeria</label>
                          <input
                            value={draft.galleryTitle}
                            onChange={(e) => updateField('galleryTitle', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {draft.gallerySlides.map((slide, idx) => (
                          <div
                            key={slide.id}
                            className="space-y-2.5 rounded-xl border border-[#241D0B] bg-black/40 p-3.5"
                          >
                            <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#FCBA25]">
                              Slide {idx + 1} ({slide.code})
                            </span>
                            <input
                              value={slide.title}
                              onChange={(e) => {
                                const next = [...draft.gallerySlides];
                                next[idx] = { ...slide, title: e.target.value };
                                updateField('gallerySlides', next);
                              }}
                              placeholder="Título do slide"
                              className="w-full rounded-lg border border-[#2C220D] bg-black/75 px-3 py-1.5 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                            />
                            <input
                              value={slide.subtitle || ''}
                              onChange={(e) => {
                                const next = [...draft.gallerySlides];
                                next[idx] = { ...slide, subtitle: e.target.value };
                                updateField('gallerySlides', next);
                              }}
                              placeholder="Legenda do slide"
                              className="w-full rounded-lg border border-[#2C220D] bg-black/75 px-3 py-1.5 text-xs text-[#A89F95] outline-none focus:border-[#FCBA25]"
                            />
                            <ImageField
                              label="Foto do slide"
                              value={slide.image}
                              onChange={(v) => {
                                const next = [...draft.gallerySlides];
                                next[idx] = { ...slide, image: v };
                                updateField('gallerySlides', next);
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {sec.id === 'dobra-3' && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs text-[#D1C0A6]">Sobretítulo</label>
                          <input
                            value={draft.servicesEyebrow}
                            onChange={(e) => updateField('servicesEyebrow', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#D1C0A6]">Título da seção</label>
                          <input
                            value={draft.servicesTitle}
                            onChange={(e) => updateField('servicesTitle', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-[#D1C0A6]">Subtítulo</label>
                        <textarea
                          rows={2}
                          value={draft.servicesSubtitle}
                          onChange={(e) => updateField('servicesSubtitle', e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#D1C0A6]">Título do banner do catálogo</label>
                        <input
                          value={draft.catalogTitle}
                          onChange={(e) => updateField('catalogTitle', e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#D1C0A6]">Texto do banner do catálogo</label>
                        <textarea
                          rows={2}
                          value={draft.catalogSubtitle}
                          onChange={(e) => updateField('catalogSubtitle', e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                        />
                      </div>
                    </div>
                  )}

                  {sec.id === 'dobra-4' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs text-[#D1C0A6]">Sobretítulo</label>
                        <input
                          value={draft.carplayEyebrow}
                          onChange={(e) => updateField('carplayEyebrow', e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#D1C0A6]">Título</label>
                        <input
                          value={draft.carplayTitle}
                          onChange={(e) => updateField('carplayTitle', e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#D1C0A6]">Subtítulo</label>
                        <textarea
                          rows={2}
                          value={draft.carplaySubtitle}
                          onChange={(e) => updateField('carplaySubtitle', e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                        />
                      </div>
                    </div>
                  )}

                  {sec.id === 'dobra-5' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs text-[#D1C0A6]">Sobretítulo</label>
                          <input
                            value={draft.beforeAfterEyebrow}
                            onChange={(e) => updateField('beforeAfterEyebrow', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#D1C0A6]">Título</label>
                          <input
                            value={draft.beforeAfterTitle}
                            onChange={(e) => updateField('beforeAfterTitle', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                          />
                        </div>
                      </div>

                      {draft.beforeAfterItems.map((ba, idx) => (
                        <div
                          key={ba.id}
                          className="space-y-3 rounded-xl border border-[#241D0B] bg-black/40 p-4"
                        >
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label className="block text-[11px] text-[#FCBA25]">
                                Aba ({ba.code})
                              </label>
                              <input
                                value={ba.tabLabel}
                                onChange={(e) => {
                                  const next = [...draft.beforeAfterItems];
                                  next[idx] = { ...ba, tabLabel: e.target.value };
                                  updateField('beforeAfterItems', next);
                                }}
                                className="mt-1 w-full rounded-lg border border-[#2C220D] bg-black/75 px-3 py-1.5 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-[#D1C0A6]">Título</label>
                              <input
                                value={ba.title}
                                onChange={(e) => {
                                  const next = [...draft.beforeAfterItems];
                                  next[idx] = { ...ba, title: e.target.value };
                                  updateField('beforeAfterItems', next);
                                }}
                                className="mt-1 w-full rounded-lg border border-[#2C220D] bg-black/75 px-3 py-1.5 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                              />
                            </div>
                          </div>
                          <textarea
                            rows={2}
                            value={ba.description}
                            onChange={(e) => {
                              const next = [...draft.beforeAfterItems];
                              next[idx] = { ...ba, description: e.target.value };
                              updateField('beforeAfterItems', next);
                            }}
                            className="w-full rounded-lg border border-[#2C220D] bg-black/75 px-3 py-1.5 text-xs text-[#A89F95] outline-none focus:border-[#FCBA25]"
                          />
                          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            <ImageField
                              label="Imagem ANTES"
                              value={ba.beforeImage}
                              onChange={(v) => {
                                const next = [...draft.beforeAfterItems];
                                next[idx] = { ...ba, beforeImage: v };
                                updateField('beforeAfterItems', next);
                              }}
                            />
                            <ImageField
                              label="Imagem DEPOIS"
                              value={ba.afterImage}
                              onChange={(v) => {
                                const next = [...draft.beforeAfterItems];
                                next[idx] = { ...ba, afterImage: v };
                                updateField('beforeAfterItems', next);
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {sec.id === 'dobra-6' && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div>
                          <label className="block text-xs text-[#D1C0A6]">Nota Google</label>
                          <input
                            value={draft.reviewsRating}
                            onChange={(e) => updateField('reviewsRating', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#D1C0A6]">Texto de contagem</label>
                          <input
                            value={draft.reviewsCountText}
                            onChange={(e) => updateField('reviewsCountText', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#D1C0A6]">Local</label>
                          <input
                            value={draft.reviewsLocationText}
                            onChange={(e) => updateField('reviewsLocationText', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-[#D1C0A6]">Pontos mais elogiados</label>
                        <input
                          value={draft.reviewsHighlights}
                          onChange={(e) => updateField('reviewsHighlights', e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                        />
                      </div>
                    </div>
                  )}

                  {sec.id === 'dobra-7' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs text-[#D1C0A6]">Título do banner</label>
                        <input
                          value={draft.trackingTitle}
                          onChange={(e) => updateField('trackingTitle', e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#D1C0A6]">Subtítulo do banner</label>
                        <textarea
                          rows={2}
                          value={draft.trackingSubtitle}
                          onChange={(e) => updateField('trackingSubtitle', e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                        />
                      </div>
                    </div>
                  )}

                  {sec.id === 'dobra-8' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs text-[#D1C0A6]">Título da localização</label>
                        <input
                          value={draft.locationTitle}
                          onChange={(e) => updateField('locationTitle', e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#D1C0A6]">Subtítulo da localização</label>
                        <textarea
                          rows={2}
                          value={draft.locationSubtitle}
                          onChange={(e) => updateField('locationSubtitle', e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div>
                          <label className="block text-xs text-[#D1C0A6]">Endereço curto</label>
                          <input
                            value={draft.addressShort}
                            onChange={(e) => updateField('addressShort', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#D1C0A6]">Bairro / Cidade</label>
                          <input
                            value={draft.addressFull}
                            onChange={(e) => updateField('addressFull', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#D1C0A6]">CEP</label>
                          <input
                            value={draft.addressCep}
                            onChange={(e) => updateField('addressCep', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
