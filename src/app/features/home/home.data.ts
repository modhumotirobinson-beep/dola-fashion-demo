import { DOLA, productOf } from '../../core/data/catalog';
import { Look } from '../../core/models';

export const TICKER = ['Home measurement by female staff', 'Three piece', 'Kurti', 'Dresses', 'Bridal & gowns', 'Jamdani & Katan', 'Cash on delivery', 'Jamuna Future Park outlet'];

export const CHAPTERS = [
  { n: '01', t: 'Measurement', img: 'story-measure', p: 'A verified female staff member visits your home in 8 Dhaka areas — or measure free at our Jamuna Future Park outlet. Every inch is written down, never guessed.' },
  { n: '02', t: 'Cutting', img: 'story-cut', p: 'Your fabric is laid, marked and cut by hand against your measurement card, with the grain checked twice before the scissors move.' },
  { n: '03', t: 'Stitching', img: 'story-stitch', p: 'Seams are sewn, pressed and checked as they go — neckline, sleeve and length exactly as you chose them in the builder.' },
  { n: '04', t: 'Finishing', img: 'story-finish', p: 'A 7-point quality check, final press and careful packing. Your outfit arrives ready to wear, fitted like it was always yours.' }
];

export const MOODS = [
  { n: 'Eid', img: 'mood-eid', p: 'Festive three pieces & gowns', q: 'Eid' },
  { n: 'Boishakh', img: 'mood-boishakh', p: 'Block prints & fresh cottons', q: 'Pohela Boishakh' },
  { n: 'Wedding', img: 'u-gown-3', p: 'Katan, jamdani & organza', q: 'Bridal' },
  { n: 'Festival', img: 'u-gown-2', p: 'Colour for every celebration', q: 'Premium' },
  { n: 'Office', img: 'u-kurti-3', p: 'Clean cuts for workdays', q: 'Office' },
  { n: 'Everyday', img: 'u-kurti-5', p: 'Soft cottons, easy fits', q: 'Everyday' }
];

const items = (main: string, ...rest: string[]) => [
  { pid: main, x: 50, y: 42, off: false },
  ...rest.map((pid, i) => ({ pid, x: 60 + i * 4, y: 54 + i * 8, off: true }))
];
export const LOOKS: Look[] = [
  { name: 'Festive Noor look', img: 'u-tp-5', items: items('noor', 'hijab', 'tote') },
  { name: 'Evening Maharani look', img: 'u-gown-3', items: items('maharani', 'tote') },
  { name: 'Eid Shimul look', img: 'u-tp-2', items: items('shimul', 'hijab', 'tote') },
  { name: 'Office Rupa look', img: 'u-kurti-2', items: items('rupa', 'tote') },
  { name: 'Everyday Tanvi look', img: 'u-kurti-5', items: items('tanvi', 'hijab') }
];

export const FAN_IDS = ['jamdani', 'silk-jacquard', 'cotton-lawn', 'georgette', 'organza', 'katan'];
export const FAB_MODEL: Record<string, string> = {
  jamdani: 'u-gown-4', 'silk-jacquard': 'u-gown-2', 'cotton-lawn': 'u-kurti-3', georgette: 'u-dress-2',
  organza: 'u-gown-1', katan: 'u-gown-3', linen: 'u-kurti-2', 'own-fabric': 'u-tp-4'
};
export const FAB_MACRO: Record<string, string> = {
  jamdani: 'macro-jamdani', 'silk-jacquard': 'macro-jacquard', 'cotton-lawn': 'macro-cotton', georgette: 'macro-georgette',
  organza: 'macro-organza', katan: 'macro-katan', linen: 'macro-linen', 'own-fabric': 'macro-own'
};
export const FAB_TINT: Record<string, string> = {
  jamdani: '#2f6b57', 'silk-jacquard': '#b69560', 'cotton-lawn': '#e8dcc4', georgette: '#7a2e3a', organza: '#d9a79a', katan: '#7a2e3a', linen: '#8a9a7b', 'own-fabric': '#b69560'
};
export const FAB_BANDS: Record<string, string[]> = {
  jamdani: ['#2f6b57', '#d4af6a', '#1f4d3d', '#b69560', '#2f6b57', '#e9dcc0', '#d4af6a', '#1f4d3d'],
  'silk-jacquard': ['#b69560', '#d4af6a', '#8f723f', '#e9dcc0', '#b69560', '#d4af6a', '#8f723f', '#e9dcc0'],
  'cotton-lawn': ['#e9dcc0', '#ffffff', '#d4af6a', '#f4eee3', '#e9dcc0', '#b69560', '#ffffff', '#d4af6a'],
  georgette: ['#7a2e3a', '#d4af6a', '#5c2129', '#b69560', '#7a2e3a', '#e9dcc0', '#d4af6a', '#5c2129'],
  organza: ['#d9a79a', '#e9dcc0', '#ffffff', '#d4af6a', '#d9a79a', '#f4eee3', '#e9dcc0', '#d4af6a'],
  katan: ['#7a2e3a', '#b69560', '#2f6b57', '#d4af6a', '#7a2e3a', '#e9dcc0', '#b69560', '#2f6b57'],
  linen: ['#8a9a7b', '#e9dcc0', '#6f7d62', '#d4af6a', '#8a9a7b', '#f4eee3', '#e9dcc0', '#6f7d62'],
  'own-fabric': ['#b69560', '#e9dcc0', '#d4af6a', '#ffffff', '#b69560', '#e9dcc0', '#d4af6a', '#8f723f']
};

export const RACK_CATS = ['All', 'Three Piece', 'Kurti', 'Dresses', 'Bridal', 'Accessories'];
export function rackMatch(cat: string, p: { category: string; name: string }) {
  if (cat === 'All') return true;
  if (cat === 'Bridal') return p.category === 'Custom Outfits';
  return p.category === cat;
}

export const MUSE_WORDS = ['Measured at home', 'Cut with care', 'Sewn in Dhaka', 'Fitted to you'];
export const FILM_L = ['story-stitch', 'mood-eid', 'detail-embroidery', 'u-gown-3', 'macro-jamdani', 'lifestyle-seated'];
export const FILM_R = ['story-measure', 'u-gown-4', 'detail-jamdani', 'muse-2', 'macro-silk', 'story-finish'];

export const REELS = [
  { img: 'u-tp-5', title: 'The twirl test', fabric: 'Printed lawn', pid: 'noor' },
  { img: 'u-gown-3', title: 'Gold on maroon', fabric: 'Handwoven katan', pid: 'maharani' },
  { img: 'macro-jamdani', title: 'Hand zari work', fabric: 'Dhakai jamdani', pid: 'aranya' },
  { img: 'u-tp-2', title: 'Eid morning light', fabric: 'Chikankari cotton', pid: 'shimul' },
  { img: 'u-kurti-2', title: 'Office to evening', fabric: 'Washed linen', pid: 'rupa' }
];

export const TRUST = [
  { t: 'Female home measurement', p: 'Verified staff, ID card shown before every visit.', ic: 'M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z' },
  { t: 'Cash on delivery', p: 'Pay when your outfit reaches you. bKash, Nagad, card too.', ic: 'M3 8h18v9H3zM3 12h18' },
  { t: '8 Dhaka areas', p: 'Uttara to Mirpur — home visits across the city.', ic: 'M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1' },
  { t: '7-point quality check', p: 'Measure, fabric, stitching, design, finishing & more.', ic: 'M4 12.5l5 5L20 6.5' },
  { t: 'Jamuna Future Park outlet', p: 'Free outlet measurement, daily 11 AM – 8 PM.', ic: 'M4 21V8l8-5 8 5v13M9 21v-6h6v6' }
];

export const REVIEWS = [
  { n: 'Nusrat J.', a: 'Gulshan', img: 'u-tp-2', t: 'The home measurement felt easy and respectful. My three piece fit perfectly on the first try — no alteration needed.' },
  { n: 'Farhana A.', a: 'Uttara', img: 'u-kurti-5', t: 'I built my kurti in the builder and the booking price matched exactly. That honesty is why I came back for Eid.' },
  { n: 'Tasnim R.', a: 'Dhanmondi', img: 'u-gown-4', t: 'My bridal jamdani was finished two days early and the quality check card came with it. Beautiful work.' }
];

export const BRIDAL = [
  { kind: 'design', id: 'DL-DSN-110', img: 'u-gown-3' },
  { kind: 'design', id: 'DL-DSN-112', img: 'u-gown-1' },
  { kind: 'design', id: 'DL-DSN-111', img: 'u-gown-4' },
  { kind: 'design', id: 'DL-DSN-101', img: 'u-gown-2' },
  { kind: 'product', id: 'aurora', img: 'u-dress-4' }
];

export const PID_NAME = (id: string) => productOf(id).name;
export const SIZES: string[] = DOLA.SIZES;
