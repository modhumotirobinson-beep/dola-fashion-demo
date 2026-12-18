/* Dola Fashion demo catalogue.
   Starts from the office demo data (same prices, fabrics, areas, FAQs) and applies the decisions
   agreed on 18 Dec:
   - 8 roles from the technical spec (Guest, Customer, Admin, Tailor, Manager, Sales, Delivery, Rider)
   - outlet hours stay as the office demo has them (11:00 AM – 8:00 PM)
   - the client's own photographs replace the AI stand-ins wherever the garment type and colour match
   - contact + Facebook / Instagram / TikTok / WhatsApp are kept in one place (DOLA.contact) */
import { SITE } from '../../site.config';
import { buildDola } from './dola.raw';
import { Colour, Design, Fabric, Product, ProductView } from '../models';

export const DEMO_NOTE = 'Design prototype with demo data — prices, reviews, photos and outlet details are samples.';

const raw: any = buildDola();

/* ---------- colours that the client photos actually show ---------- */
const EXTRA_COLOURS: Colour[] = [
  { name: 'Mustard', hex: '#c59a2f' }, { name: 'Maroon', hex: '#7a2e3a' }, { name: 'Teal', hex: '#2c6e78' },
  { name: 'Sage', hex: '#8a9a7b' }, { name: 'Ivory', hex: '#e8dcc4' }, { name: 'Indigo', hex: '#34456f' },
  { name: 'Mauve', hex: '#b98787' }, { name: 'Champagne', hex: '#d6be9c' }, { name: 'Lilac', hex: '#a99bc0' },
  { name: 'Rust', hex: '#b5522f' }, { name: 'Rose', hex: '#b76e79' }, { name: 'Blush', hex: '#d9a79a' },
  { name: 'Noir', hex: '#2a2522' }, { name: 'Emerald', hex: '#2f6b57' }
];
const C: Record<string, Colour> = {};
EXTRA_COLOURS.forEach((c) => (C[c.name] = c));
const col = (...n: string[]) => n.map((x) => C[x]);

/* ---------- product photo mapping (client photos = u-*) ---------- */
interface PM { colors: string[]; imgs: Record<string, string>; extra?: Record<string, ProductView[]>; clientPhoto: boolean; }
const v = (key: ProductView['key'], label: string, img: string, exact = true, note?: string): ProductView => ({ key, label, img, exact, note });

/* fabric close-ups supplied by the client, matched by colour family — stand-ins, not the exact cloth */
const FAB_BY_COLOUR: Record<string, string> = {
  Maroon: 'u-fab-4', Rust: 'u-fab-4', Teal: 'u-fab-5', Indigo: 'u-fab-1', Sage: 'u-fab-2', Mauve: 'u-fab-6', Lilac: 'u-fab-6',
  Ivory: 'u-fab-3', Champagne: 'u-fab-3', Mustard: 'u-fab-3'
};
const fabricView = (colour: string): ProductView[] =>
  FAB_BY_COLOUR[colour] ? [v('fabric', 'Fabric', FAB_BY_COLOUR[colour], false, 'Colour-matched fabric close-up (demo stand-in)')] : [];

const MAP: Record<string, PM> = {
  noor: { colors: ['Rust'], imgs: { Rust: 'u-tp-5' }, clientPhoto: true },
  meher: { colors: ['Teal'], imgs: { Teal: 'u-tp-3' }, clientPhoto: true },
  shanti: { colors: ['Sage'], imgs: { Sage: 'u-tp-4' }, clientPhoto: true },
  rupa: { colors: ['Ivory'], imgs: { Ivory: 'u-kurti-2' }, clientPhoto: true },
  tanvi: { colors: ['Mustard'], imgs: { Mustard: 'u-kurti-5' }, clientPhoto: true },
  aisha: { colors: ['Sage'], imgs: { Sage: 'u-kurti-3' }, clientPhoto: true },
  shimul: {
    colors: ['Mustard', 'Maroon'], imgs: { Mustard: 'u-tp-1', Maroon: 'u-tp-2' }, clientPhoto: true,
    extra: {
      Mustard: [v('side', 'Closer', 'u-dress-1'), v('detail', 'Neckline detail', 'u-tp-1-detail'), v('detail', 'Hem detail', 'u-tp-1-hem')],
      Maroon: [v('detail', 'Neckline detail', 'u-tp-2-detail'), v('detail', 'Hem detail', 'u-tp-2-hem')]
    }
  },
  selene: { colors: ['Mauve'], imgs: { Mauve: 'u-dress-3' }, clientPhoto: true },
  aurora: { colors: ['Rust'], imgs: { Rust: 'u-dress-4' }, clientPhoto: true },
  cleo: { colors: ['Ivory'], imgs: { Ivory: 'u-dress-2' }, clientPhoto: true },
  mira: { colors: ['Indigo'], imgs: { Indigo: 'u-dress-5' }, clientPhoto: true },
  maharani: { colors: ['Maroon'], imgs: { Maroon: 'u-gown-3' }, clientPhoto: true },
  aranya: { colors: ['Champagne'], imgs: { Champagne: 'u-gown-4' }, clientPhoto: true },
  pushpa: { colors: ['Lilac'], imgs: { Lilac: 'u-gown-1' }, clientPhoto: true }
};

/* products still on the office imagery keep their original look */
const OFFICE_COLOURS: Record<string, string> = {
  popcorn: 'Ivory', mishti: 'Rose', winter: 'Maroon', tote: 'Maroon', hijab: 'Ivory'
};
/* hanger cut-outs that belong to the office imagery only */
const RACK_CUT: Record<string, { front: string; back?: string }> = {
  mishti: { front: 'rack-5' }
};

function buildProducts(): Product[] {
  return (raw.PRODUCTS as any[]).map((p) => {
    const m = MAP[p.id];
    let colors: Colour[]; let colorImgs: Record<string, string>; let extraViews: Record<string, ProductView[]> = {};
    if (m) {
      colors = col(...m.colors); colorImgs = { ...m.imgs };
      m.colors.forEach((c) => { extraViews[c] = [...(m.extra?.[c] ?? []), ...fabricView(c)]; });
    } else {
      const c0 = OFFICE_COLOURS[p.id] ?? p.colors[0].name;
      colors = [C[c0] ?? p.colors[0]]; colorImgs = { [colors[0].name]: `prod-${p.id}` };
      extraViews[colors[0].name] = [
        v('detail', 'Detail', `detail-${p.id}`, true), v('fabric', 'Fabric', `macro-prod-${p.id}`, true)
      ];
    }
    const out: Product = {
      id: p.id, name: p.name, category: p.category, collection: p.collection, price: p.price, discount: p.discount,
      salePrice: p.salePrice, kind: p.kind, pattern: p.pattern, fabric: p.fabric, colors, imgColor: colors[0].name,
      colorImgs, extraViews, img: colorImgs[colors[0].name], sku: p.sku, desc: p.desc, care: p.care, sizes: p.sizes,
      stock: p.stock, madeToOrder: p.madeToOrder, isNew: p.isNew, isBest: p.isBest, fitNote: p.fitNote,
      rating: p.rating, reviewsCount: p.reviewsCount, clientPhoto: !!m, rackCut: RACK_CUT[p.id]
    };
    return out;
  });
}

/* ---------- designs: client photo + honest colour ---------- */
const DESIGN_MAP: Record<string, { img: string; color: string }> = {
  'DL-DSN-101': { img: 'u-gown-2', color: 'Mustard' },
  'DL-DSN-102': { img: 'u-kurti-3', color: 'Sage' },
  'DL-DSN-103': { img: 'u-kurti-2', color: 'Ivory' },
  'DL-DSN-104': { img: 'u-kurti-5', color: 'Mustard' },
  'DL-DSN-105': { img: 'u-tp-1', color: 'Mustard' },
  'DL-DSN-106': { img: 'u-tp-4', color: 'Sage' },
  'DL-DSN-107': { img: 'u-dress-6', color: 'Maroon' },
  'DL-DSN-108': { img: 'u-dress-2', color: 'Ivory' },
  'DL-DSN-109': { img: 'u-dress-3', color: 'Mauve' },
  'DL-DSN-110': { img: 'u-gown-3', color: 'Maroon' },
  'DL-DSN-111': { img: 'u-gown-4', color: 'Champagne' },
  'DL-DSN-112': { img: 'u-gown-1', color: 'Lilac' }
};
function buildDesigns(): Design[] {
  return (raw.DESIGNS as any[]).map((d) => {
    const m = DESIGN_MAP[d.id];
    return { ...d, img: m.img, color: m.color, hex: C[m.color].hex } as Design;
  });
}

/* ---------- roles from the technical spec (8) ---------- */
export const ROLES = [
  { id: 'guest', label: 'Guest', home: '/' },
  { id: 'customer', label: 'Customer', home: '/account' },
  { id: 'admin', label: 'Admin', home: '/admin' },
  { id: 'manager', label: 'Manager', home: '/admin' },
  { id: 'sales', label: 'Sales', home: '/admin' },
  { id: 'tailor', label: 'Tailor', home: '/admin' },
  { id: 'delivery', label: 'Delivery', home: '/admin' },
  { id: 'rider', label: 'Rider', home: '/admin' }
];

const phone = SITE.phoneDisplay;
export const CONTACT = {
  phone, tel: 'tel:' + SITE.phoneTel, wa: 'https://wa.me/' + SITE.whatsappNumber,
  email: SITE.email, facebook: SITE.facebook, instagram: SITE.instagram, tiktok: SITE.tiktok,
  note: 'Demo contact details — replace them in src/app/site.config.ts before launch.'
};

export const OUTLET = {
  name: 'Dola Fashion flagship outlet', place: 'Jamuna Future Park, Kuril, Dhaka',
  hours: SITE.outletHours, hoursNote: '(closed on the mall’s weekly holiday)',
  maps: SITE.outletMapsUrl
};

export const DOLA = {
  ...raw,
  OUTLET: { ...raw.OUTLET, ...OUTLET, ...CONTACT },
  contact: CONTACT,
  ROLES,
  COLORS: EXTRA_COLOURS,
  PRODUCTS: buildProducts() as Product[],
  DESIGNS: buildDesigns() as Design[],
  FABRICS: raw.FABRICS as Fabric[]
};

/* ---------- helpers used across the app ---------- */
export const productOf = (id: string): Product => DOLA.PRODUCTS.find((p: Product) => p.id === id) ?? DOLA.PRODUCTS[0];
export const designOf = (id: string): Design => DOLA.DESIGNS.find((d: Design) => d.id === id) ?? DOLA.DESIGNS[0];
export const fabricOf = (id: string): Fabric => DOLA.FABRICS.find((f: Fabric) => f.id === id) ?? DOLA.FABRICS[0];

/** Front image + every extra view for one colour of a product, in display order. */
export function galleryFor(p: Product, colour?: string): ProductView[] {
  const c = colour && p.colorImgs[colour] ? colour : p.imgColor;
  const front: ProductView = { key: 'front', label: 'Front', img: p.colorImgs[c], exact: true };
  const order: Record<string, number> = { front: 0, back: 1, side: 2, detail: 3, fabric: 4 };
  return [front, ...(p.extraViews[c] ?? [])].sort((a, b) => order[a.key] - order[b.key]);
}

export const fmtBDT = (n: number) => '৳' + Math.round(Number(n) || 0).toLocaleString('en-IN');
