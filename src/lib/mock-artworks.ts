export interface Artwork {
  id: string;
  slug: string;
  title: string;
  description?: string;
  altText: string;
  tags: string[];
  madeOn?: string;
  status: "draft" | "published";
  thumbUrl: string;
  displayUrl: string;
  blurTint: string;
  width: number;
  height: number;
  sortOrder: number;
  heartCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettings {
  siteTitle: string;
  tagline: string;
  aboutText: string;
  aboutImageUrl?: string;
}

type SceneMotif = "moon-strawberry" | "bat-clouds" | "lantern-tea" | "window-stars" | "comet-garden" | "crystal-moth";

interface SceneSpec {
  width: number;
  height: number;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  accentA: string;
  accentB: string;
  motif: SceneMotif;
}

function svgToDataUri(svg: string): string {
  const compact = svg.replace(/\s+/g, " ").trim();
  return `data:image/svg+xml;utf8,${encodeURIComponent(compact)}`;
}

function renderMotif(motif: SceneMotif, w: number, h: number, accentA: string, accentB: string): string {
  const cx = Math.round(w * 0.5);
  const cy = Math.round(h * 0.46);

  switch (motif) {
    case "moon-strawberry":
      return `
        <circle cx="${cx}" cy="${cy}" r="${Math.round(w * 0.24)}" fill="${accentA}" opacity="0.22" />
        <path d="M ${cx + 28} ${cy - 78} A 82 82 0 1 0 ${cx + 82} ${cy + 46} A 64 64 0 1 1 ${cx + 28} ${cy - 78} Z" fill="#FFF3F8" opacity="0.95"/>
        <path d="M ${cx - 18} ${cy + 10} C ${cx - 56} ${cy + 10}, ${cx - 64} ${cy + 68}, ${cx - 18} ${cy + 98} C ${cx + 28} ${cy + 68}, ${cx + 20} ${cy + 10}, ${cx - 18} ${cy + 10} Z" fill="#FF4D6D"/>
        <path d="M ${cx - 38} ${cy + 12} Q ${cx - 18} ${cy - 8} ${cx + 2} ${cy + 12} Q ${cx - 18} ${cy + 22} ${cx - 38} ${cy + 12} Z" fill="#C9A7FF"/>
        <circle cx="${cx - 28}" cy="${cy + 42}" r="3.5" fill="#FFF3F8"/>
        <circle cx="${cx - 8}" cy="${cy + 48}" r="3.5" fill="#FFF3F8"/>
        <circle cx="${cx - 18}" cy="${cy + 68}" r="3.5" fill="#FFF3F8"/>
      `;
    case "bat-clouds":
      return `
        <circle cx="${Math.round(w * 0.72)}" cy="${Math.round(h * 0.26)}" r="54" fill="#FFF3F8" opacity="0.9"/>
        <circle cx="${Math.round(w * 0.76)}" cy="${Math.round(h * 0.24)}" r="46" fill="${accentB}" opacity="0.35"/>
        <path d="M ${cx} ${cy - 12} C ${cx - 28} ${cy - 42}, ${cx - 88} ${cy - 34}, ${cx - 108} ${cy + 4} C ${cx - 78} ${cy + 2}, ${cx - 58} ${cy + 16}, ${cx - 46} ${cy + 28} C ${cx - 28} ${cy + 12}, ${cx - 14} ${cy + 18}, ${cx} ${cy + 30} C ${cx + 14} ${cy + 18}, ${cx + 28} ${cy + 12}, ${cx + 46} ${cy + 28} C ${cx + 58} ${cy + 16}, ${cx + 78} ${cy + 2}, ${cx + 108} ${cy + 4} C ${cx + 88} ${cy - 34}, ${cx + 28} ${cy - 42}, ${cx} ${cy - 12} Z" fill="#1E1236"/>
        <circle cx="${cx - 7}" cy="${cy - 4}" r="3" fill="#FF8FC7"/>
        <circle cx="${cx + 7}" cy="${cy - 4}" r="3" fill="#FF8FC7"/>
      `;
    case "lantern-tea":
      return `
        <ellipse cx="${cx}" cy="${cy + 68}" rx="96" ry="22" fill="#FFF3F8" opacity="0.22"/>
        <path d="M ${cx - 58} ${cy + 8} L ${cx + 58} ${cy + 8} C ${cx + 52} ${cy + 62}, ${cx + 28} ${cy + 74}, ${cx} ${cy + 74} C ${cx - 28} ${cy + 74}, ${cx - 52} ${cy + 62}, ${cx - 58} ${cy + 8} Z" fill="${accentA}"/>
        <path d="M ${cx + 54} ${cy + 20} C ${cx + 84} ${cy + 20}, ${cx + 84} ${cy + 54}, ${cx + 46} ${cy + 54}" fill="none" stroke="#FFF3F8" stroke-width="10" stroke-linecap="round"/>
        <path d="M ${cx - 22} ${cy - 14} Q ${cx - 32} ${cy - 42} ${cx - 16} ${cy - 64}" fill="none" stroke="#FFF3F8" stroke-width="6" stroke-linecap="round" opacity="0.75"/>
        <path d="M ${cx + 12} ${cy - 18} Q ${cx + 2} ${cy - 48} ${cx + 18} ${cy - 72}" fill="none" stroke="${accentB}" stroke-width="6" stroke-linecap="round" opacity="0.8"/>
      `;
    case "window-stars":
      return `
        <rect x="${cx - 88}" y="${cy - 112}" width="176" height="236" rx="88" fill="#1E1236" stroke="#FFF3F8" stroke-width="8" opacity="0.92"/>
        <circle cx="${cx + 24}" cy="${cy - 36}" r="30" fill="${accentA}"/>
        <circle cx="${cx + 36}" cy="${cy - 44}" r="26" fill="#1E1236"/>
        <line x1="${cx}" y1="${cy - 108}" x2="${cx}" y2="${cy + 120}" stroke="#FFF3F8" stroke-width="6" opacity="0.65"/>
        <line x1="${cx - 84}" y1="${cy + 12}" x2="${cx + 84}" y2="${cy + 12}" stroke="#FFF3F8" stroke-width="6" opacity="0.65"/>
        <circle cx="${cx - 36}" cy="${cy - 46}" r="5" fill="#FFC8A8"/>
        <circle cx="${cx - 28}" cy="${cy + 56}" r="6" fill="#FF8FC7"/>
        <circle cx="${cx + 38}" cy="${cy + 62}" r="4.5" fill="#C9A7FF"/>
      `;
    case "comet-garden":
      return `
        <path d="M ${cx - 120} ${cy - 68} Q ${cx - 10} ${cy - 24} ${cx + 82} ${cy + 26}" fill="none" stroke="${accentA}" stroke-width="16" stroke-linecap="round" opacity="0.55"/>
        <path d="M ${cx - 90} ${cy - 54} Q ${cx} ${cy - 16} ${cx + 84} ${cy + 26}" fill="none" stroke="#FFF3F8" stroke-width="7" stroke-linecap="round"/>
        <polygon points="${cx + 86},${cy + 4} ${cx + 94},${cy + 20} ${cx + 112},${cy + 24} ${cx + 96},${cy + 34} ${cx + 100},${cy + 52} ${cx + 84},${cy + 42} ${cx + 68},${cy + 50} ${cx + 72},${cy + 32} ${cx + 58},${cy + 20} ${cx + 76},${cy + 18}" fill="#FFF3F8"/>
        <circle cx="${cx - 34}" cy="${cy + 78}" r="42" fill="${accentB}" opacity="0.78"/>
        <circle cx="${cx + 36}" cy="${cy + 92}" r="34" fill="#FF4D6D" opacity="0.72"/>
      `;
    case "crystal-moth":
      return `
        <ellipse cx="${cx - 56}" cy="${cy - 8}" rx="58" ry="38" transform="rotate(-24 ${cx - 56} ${cy - 8})" fill="${accentA}" opacity="0.88"/>
        <ellipse cx="${cx + 56}" cy="${cy - 8}" rx="58" ry="38" transform="rotate(24 ${cx + 56} ${cy - 8})" fill="${accentA}" opacity="0.88"/>
        <ellipse cx="${cx - 42}" cy="${cy + 38}" rx="38" ry="26" transform="rotate(18 ${cx - 42} ${cy + 38})" fill="${accentB}" opacity="0.85"/>
        <ellipse cx="${cx + 42}" cy="${cy + 38}" rx="38" ry="26" transform="rotate(-18 ${cx + 42} ${cy + 38})" fill="${accentB}" opacity="0.85"/>
        <rect x="${cx - 9}" y="${cy - 34}" width="18" height="84" rx="9" fill="#FFF3F8"/>
        <circle cx="${cx - 56}" cy="${cy - 10}" r="12" fill="#FFF3F8" opacity="0.85"/>
        <circle cx="${cx + 56}" cy="${cy - 10}" r="12" fill="#FFF3F8" opacity="0.85"/>
      `;
  }
}

function buildDreamySvg(spec: SceneSpec): string {
  const { width: w, height: h, skyTop, skyMid, skyBottom, accentA, accentB, motif } = spec;
  const horizonY = Math.round(h * 0.78);

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${skyTop}"/>
          <stop offset="56%" stop-color="${skyMid}"/>
          <stop offset="100%" stop-color="${skyBottom}"/>
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="45%" r="48%">
          <stop offset="0%" stop-color="${accentA}" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="${accentA}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="${w}" height="${h}" fill="url(#sky)"/>
      <rect width="${w}" height="${h}" fill="url(#glow)"/>
      <circle cx="${Math.round(w * 0.18)}" cy="${Math.round(h * 0.16)}" r="3.5" fill="#FFF3F8" opacity="0.85"/>
      <circle cx="${Math.round(w * 0.82)}" cy="${Math.round(h * 0.14)}" r="2.8" fill="#FFC8A8" opacity="0.9"/>
      <circle cx="${Math.round(w * 0.28)}" cy="${Math.round(h * 0.3)}" r="2.2" fill="#C9A7FF" opacity="0.8"/>
      <circle cx="${Math.round(w * 0.76)}" cy="${Math.round(h * 0.36)}" r="3.2" fill="#FFF3F8" opacity="0.75"/>
      ${renderMotif(motif, w, h, accentA, accentB)}
      <path d="M 0 ${horizonY} Q ${Math.round(w * 0.26)} ${horizonY - 44} ${Math.round(w * 0.52)} ${horizonY - 10} T ${w} ${horizonY - 18} L ${w} ${h} L 0 ${h} Z" fill="#2A174B" opacity="0.62"/>
      <path d="M 0 ${horizonY + 34} Q ${Math.round(w * 0.35)} ${horizonY + 4} ${Math.round(w * 0.68)} ${horizonY + 32} T ${w} ${horizonY + 20} L ${w} ${h} L 0 ${h} Z" fill="#1E1236" opacity="0.86"/>
    </svg>
  `;

  return svgToDataUri(svg);
}

interface SeedItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  altText: string;
  tags: string[];
  madeOn: string;
  heartCount: number;
  blurTint: string;
  spec: SceneSpec;
}

const SEEDS: SeedItem[] = [
  {
    id: "0195f001-0001-7000-8000-000000000001",
    slug: "fragola-di-mezzaluna",
    title: "Fragola di Mezzaluna",
    description:
      "Nata ascoltando la pioggia sul vetro a tarda sera: una fragola gigante che dondola accanto alla falce di luna, dipinta con pennelli gessosi su Krita.",
    altText:
      "Illustrazione digitale crepuscolare con una grande falce di luna crema e una fragola rossa sospesa tra nuvole viola e rosa.",
    tags: ["luna", "fragole", "crepuscolo"],
    madeOn: "2026-11-28",
    heartCount: 34,
    blurTint: "#6A3688",
    spec: {
      width: 800,
      height: 1000,
      skyTop: "#1E1236",
      skyMid: "#4E2A7F",
      skyBottom: "#FF8FC7",
      accentA: "#FFC8A8",
      accentB: "#C9A7FF",
      motif: "moon-strawberry",
    },
  },
  {
    id: "0195f001-0002-7000-8000-000000000002",
    slug: "pipistrello-zucchero-filato",
    title: "Pipistrello nello Zucchero Filato",
    description:
      "Un piccolo pipistrello curioso che attraversa banchi di nuvole rosa caramella appena prima che escano le prime stelle.",
    altText:
      "Piccolo pipistrello stilizzato con occhietti rosa in volo davanti a una luna piena tra nuvole lilla e pesca.",
    tags: ["pipistrelli", "nuvole", "notturno"],
    madeOn: "2026-11-24",
    heartCount: 41,
    blurTint: "#5B327E",
    spec: {
      width: 900,
      height: 720,
      skyTop: "#241542",
      skyMid: "#6E3F92",
      skyBottom: "#FFC8A8",
      accentA: "#FF8FC7",
      accentB: "#C9A7FF",
      motif: "bat-clouds",
    },
  },
  {
    id: "0195f001-0003-7000-8000-000000000003",
    slug: "tisana-delle-ventidue",
    title: "Tisana delle Ventidue",
    description:
      "Una tazza fumante appoggiata sul davanzale mentre il cielo passa dal prugna al rosa antico. Studio sui riflessi morbidi.",
    altText:
      "Tazza rosa fumante con vapori lilla e crema davanti a un orizzonte crepuscolare viola morbido.",
    tags: ["accoglienza", "studio-luce", "sera"],
    madeOn: "2026-11-19",
    heartCount: 27,
    blurTint: "#74428E",
    spec: {
      width: 800,
      height: 800,
      skyTop: "#1E1236",
      skyMid: "#5B2E7A",
      skyBottom: "#FF8FC7",
      accentA: "#FF8FC7",
      accentB: "#C9A7FF",
      motif: "lantern-tea",
    },
  },
  {
    id: "0195f001-0004-7000-8000-000000000004",
    slug: "finestra-sulle-pleiadi",
    title: "Finestra sulle Pleiadi",
    description:
      "Quello spicchio di cielo che si vede dalla scrivania quando chiudo i livelli del disegno e spengo la lampada.",
    altText:
      "Finestra ad arco illuminata che incornicia una piccola falce di luna pesca e stelline color pastello.",
    tags: ["finestra", "stelle", "quiete"],
    madeOn: "2026-11-15",
    heartCount: 52,
    blurTint: "#3B2468",
    spec: {
      width: 760,
      height: 1080,
      skyTop: "#170E2B",
      skyMid: "#3B2468",
      skyBottom: "#8A4F9E",
      accentA: "#FFC8A8",
      accentB: "#FF8FC7",
      motif: "window-stars",
    },
  },
  {
    id: "0195f001-0005-7000-8000-000000000005",
    slug: "scia-di-sciroppo",
    title: "Scia di Sciroppo",
    description:
      "Una cometa lenta che lascia dietro di sé una riga densa come sciroppo alla ciliegia sopra le colline addormentate.",
    altText:
      "Cometa luminosa con coda rosa e crema che attraversa un cielo viola sopra colline morbide.",
    tags: ["cometa", "colline", "pastello"],
    madeOn: "2026-11-10",
    heartCount: 19,
    blurTint: "#6B3884",
    spec: {
      width: 960,
      height: 680,
      skyTop: "#1E1236",
      skyMid: "#69388C",
      skyBottom: "#FF8FC7",
      accentA: "#FF4D6D",
      accentB: "#C9A7FF",
      motif: "comet-garden",
    },
  },
  {
    id: "0195f001-0006-7000-8000-000000000006",
    slug: "falena-di-velluto",
    title: "Falena di Velluto",
    description:
      "Ali grandi e vellutate dipinte con sfumino morbido, ispirate ai colori delle caramelle alla violetta.",
    altText:
      "Falena notturna stilizzata dalle ali lilla e rosa pastello sospesa in un cielo crepuscolare.",
    tags: ["falena", "violetta", "personaggi"],
    madeOn: "2026-11-04",
    heartCount: 38,
    blurTint: "#58307B",
    spec: {
      width: 800,
      height: 960,
      skyTop: "#22133D",
      skyMid: "#4C2B7A",
      skyBottom: "#B56BB3",
      accentA: "#C9A7FF",
      accentB: "#FF8FC7",
      motif: "crystal-moth",
    },
  },
  {
    id: "0195f001-0007-7000-8000-000000000007",
    slug: "marmellata-d-autunno",
    title: "Marmellata d'Autunno",
    description:
      "Prove di palette calde tra pesca, lampone e viola profondo per riscaldare le giornate corte di novembre.",
    altText:
      "Illustrazione con luna crescente e fragola brillante immersa in un tramonto pesca e lampone.",
    tags: ["fragole", "palette", "autunno"],
    madeOn: "2026-10-29",
    heartCount: 23,
    blurTint: "#7D3E78",
    spec: {
      width: 840,
      height: 840,
      skyTop: "#2A1544",
      skyMid: "#7D387D",
      skyBottom: "#FFC8A8",
      accentA: "#FF8FC7",
      accentB: "#FFC8A8",
      motif: "moon-strawberry",
    },
  },
  {
    id: "0195f001-0008-7000-8000-000000000008",
    slug: "piccolo-volo-notturno",
    title: "Piccolo Volo Notturno",
    description:
      "Bozzetto veloce diventato uno dei miei preferiti: poche forme tonde, tanto spazio per respirare.",
    altText:
      "Pipistrello tondo e amichevole in volo sotto una luna chiara su sfondo indaco e malva.",
    tags: ["pipistrelli", "bozzetto", "notturno"],
    madeOn: "2026-10-22",
    heartCount: 45,
    blurTint: "#462870",
    spec: {
      width: 780,
      height: 1040,
      skyTop: "#180F2E",
      skyMid: "#412673",
      skyBottom: "#9E5BA8",
      accentA: "#C9A7FF",
      accentB: "#FF8FC7",
      motif: "bat-clouds",
    },
  },
  {
    id: "0195f001-0009-7000-8000-000000000009",
    slug: "cioccolata-e-nuvole",
    title: "Cioccolata e Nuvole",
    description:
      "Quando fuori fa freddo basta una tazza panciuta color pesca e due sbuffi di vapore che sembrano nuvolette.",
    altText:
      "Tazza panciuta color pesca con vapore morbido su un cielo viola e rosa confetto.",
    tags: ["accoglienza", "merenda", "pastello"],
    madeOn: "2026-10-16",
    heartCount: 31,
    blurTint: "#6E3E82",
    spec: {
      width: 920,
      height: 740,
      skyTop: "#251440",
      skyMid: "#633580",
      skyBottom: "#FFC8A8",
      accentA: "#FFC8A8",
      accentB: "#FF8FC7",
      motif: "lantern-tea",
    },
  },
  {
    id: "0195f001-0010-7000-8000-000000000010",
    slug: "camera-con-luna",
    title: "Camera con Luna",
    description:
      "Studio sulle cornici scure e sui punti luce minuscoli che fanno sembrare la notte accogliente come una coperta.",
    altText:
      "Arco di finestra scura aperto su un cielo lilla intenso con luna crescente rosa e stelline.",
    tags: ["finestra", "luna", "studio-luce"],
    madeOn: "2026-10-09",
    heartCount: 29,
    blurTint: "#4A2B76",
    spec: {
      width: 800,
      height: 1020,
      skyTop: "#1A1030",
      skyMid: "#4A2B76",
      skyBottom: "#C9A7FF",
      accentA: "#FF8FC7",
      accentB: "#FFC8A8",
      motif: "window-stars",
    },
  },
  {
    id: "0195f001-0011-7000-8000-000000000011",
    slug: "desiderio-al-lampone",
    title: "Desiderio al Lampone",
    description:
      "Una stella cadente paffuta, quasi di gomma, disegnata ascoltando musica acustica in cuffia.",
    altText:
      "Stella cadente crema con scia lilla sopra profili di colline viola e bagliori color lampone.",
    tags: ["stelle", "desideri", "crepuscolo"],
    madeOn: "2026-10-03",
    heartCount: 36,
    blurTint: "#5E327C",
    spec: {
      width: 820,
      height: 820,
      skyTop: "#1E1236",
      skyMid: "#562E7D",
      skyBottom: "#EA7BB6",
      accentA: "#C9A7FF",
      accentB: "#FFC8A8",
      motif: "comet-garden",
    },
  },
  {
    id: "0195f001-0012-7000-8000-000000000012",
    slug: "ali-di-caramella",
    title: "Ali di Caramella",
    description:
      "Ultimo esperimento con le trasparenze: sovrapporre rosa pesca e lilla finché le ali sembrano caramelle gommose controluce.",
    altText:
      "Falena stilizzata dalle ali pesca e rosa traslucide su uno sfondo notte viola con stelline.",
    tags: ["falena", "caramella", "trasparenze"],
    madeOn: "2026-09-27",
    heartCount: 49,
    blurTint: "#683986",
    spec: {
      width: 760,
      height: 980,
      skyTop: "#1E1236",
      skyMid: "#5B3285",
      skyBottom: "#FFC8A8",
      accentA: "#FFC8A8",
      accentB: "#FF8FC7",
      motif: "crystal-moth",
    },
  },
];

export const MOCK_ARTWORKS: Artwork[] = SEEDS.map((seed, index) => {
  const dataUri = buildDreamySvg(seed.spec);
  return {
    id: seed.id,
    slug: seed.slug,
    title: seed.title,
    description: seed.description,
    altText: seed.altText,
    tags: seed.tags,
    madeOn: seed.madeOn,
    status: "published",
    thumbUrl: dataUri,
    displayUrl: dataUri,
    blurTint: seed.blurTint,
    width: seed.spec.width,
    height: seed.spec.height,
    sortOrder: index + 1,
    heartCount: seed.heartCount,
    createdAt: `${seed.madeOn}T20:00:00.000Z`,
    updatedAt: `${seed.madeOn}T20:00:00.000Z`,
  };
});

export const MOCK_SITE_SETTINGS: SiteSettings = {
  siteTitle: "Nuvole di Fragola",
  tagline: "Piccoli mondi disegnati al crepuscolo, tra lune gentili e colori gommosi.",
  aboutText: `Ciao! Benvenuta o benvenuto nel mio piccolo angolo di cielo serale.

Disegno con la tavoletta grafica e Krita, per lo più quando fuori la luce diventa viola e in camera resta accesa solo una lampada calda. Mi piacciono i contorni morbidi, le ombre color prugna, le fragole fuori stagione e le creature notturne che non fanno paura a nessuno.

Qui trovi le illustrazioni che scelgo di raccogliere con calma, lontane dalla fretta dei social. Se un disegno ti tiene compagnia anche solo per un minuto, puoi lasciargli un cuoricino o mandarlo a qualcuno a cui vuoi bene.`,
  aboutImageUrl: buildDreamySvg({
    width: 720,
    height: 720,
    skyTop: "#1E1236",
    skyMid: "#562E82",
    skyBottom: "#FF8FC7",
    accentA: "#FFC8A8",
    accentB: "#C9A7FF",
    motif: "moon-strawberry",
  }),
};

export function getPublishedArtworks(): Artwork[] {
  return MOCK_ARTWORKS.filter((art) => art.status === "published").sort(
    (a, b) => a.sortOrder - b.sortOrder
  );
}

export function getArtworkWithNeighbors(slug: string): {
  artwork: Artwork;
  prev: Artwork;
  next: Artwork;
  index: number;
  total: number;
} | null {
  const list = getPublishedArtworks();
  const index = list.findIndex((item) => item.slug === slug);
  if (index === -1) return null;

  const prev = list[(index - 1 + list.length) % list.length];
  const next = list[(index + 1) % list.length];

  return {
    artwork: list[index],
    prev,
    next,
    index,
    total: list.length,
  };
}

export function formatItalianDate(isoDate?: string): string | null {
  if (!isoDate) return null;
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
