import { DOLA } from '../../core/data/catalog';

export type Persona = { id: string; label: string; size: 'S' | 'M' | 'L' | 'XL'; height: number; note: string };
export const PERSONAS: Persona[] = [
  { id: 'p1', label: 'Petite · S', size: 'S', height: 60, note: '5′0″, slim frame' },
  { id: 'p2', label: 'Average · M', size: 'M', height: 63, note: '5′3″, regular frame' },
  { id: 'p3', label: 'Tall · M', size: 'M', height: 67, note: '5′7″, long torso and legs' },
  { id: 'p4', label: 'Curvy · L', size: 'L', height: 62, note: '5′2″, fuller hip' },
  { id: 'p5', label: 'Plus · XL', size: 'XL', height: 64, note: '5′4″, fuller bust and hip' }
];

export const GROUPS = Object.keys(DOLA.MEASURE.groups) as string[];
export const keyOf = (g: string, f: string) => `${g}.${f}`;

/** Deterministic pseudo-random in [-1, 1] so a persona always measures the same, and "re-measure" shifts a little. */
function jitter(seed: number) { const x = Math.sin(seed * 9301 + 49297) * 233280; return (x - Math.floor(x)) * 2 - 1; }

/** Correlated body model: every value follows from size band + height, then gets ±0.25″ tape noise. */
export function generate(p: Persona, take = 0): Record<string, number> {
  const sg = (DOLA.SIZE_GUIDE as any[]).find((s) => s.size === p.size);
  const bust = sg.bust, waist = sg.waist, hip = sg.hip, h = p.height;
  const base: Record<string, number> = {
    'Upper Body.Shoulder': 14.5 + (bust - 36) * 0.18, 'Upper Body.Bust': bust, 'Upper Body.Under Bust': bust - 5, 'Upper Body.Waist': waist, 'Upper Body.Hip': hip,
    'Upper Body.Armhole': 16 + (bust - 36) * 0.25, 'Upper Body.Sleeve Length': 21 * (h / 62), 'Upper Body.Sleeve Opening': 8.5 + (bust - 36) * 0.12,
    'Upper Body.Neck Width': 6.5, 'Upper Body.Front Neck Depth': 7, 'Upper Body.Back Neck Depth': 5,
    'Lower Body.Waist': waist, 'Lower Body.Hip': hip, 'Lower Body.Thigh': hip * 0.57, 'Lower Body.Knee': hip * 0.57 * 0.68, 'Lower Body.Ankle': 9 + (hip - 38) * 0.2,
    'Lower Body.Trouser Length': h * 0.61, 'Lower Body.Inseam': h * 0.45, 'Lower Body.Bottom Opening': 13,
    'Dress.Full Length': h * 0.74, 'Dress.Chest': bust, 'Dress.Waist': waist, 'Dress.Hip': hip, 'Dress.Shoulder': 14.5 + (bust - 36) * 0.18, 'Dress.Sleeve': 20 * (h / 62), 'Dress.Neck': 14
  };
  const out: Record<string, number> = {}; let i = 0;
  for (const k of Object.keys(base)) { i++; out[k] = Math.round((base[k] + jitter(i + take * 31 + h) * 0.25) * 4) / 4; }
  // keep paired values consistent between garments
  out['Lower Body.Waist'] = out['Upper Body.Waist']; out['Lower Body.Hip'] = out['Upper Body.Hip'];
  out['Dress.Chest'] = out['Upper Body.Bust']; out['Dress.Waist'] = out['Upper Body.Waist']; out['Dress.Hip'] = out['Upper Body.Hip']; out['Dress.Shoulder'] = out['Upper Body.Shoulder'];
  return out;
}

/** Plausible range in inches per field. */
export function range(f: string): [number, number] {
  const r: Record<string, [number, number]> = {
    Shoulder: [11, 20], Bust: [28, 56], Chest: [28, 56], 'Under Bust': [24, 50], Waist: [22, 54], Hip: [30, 62], Armhole: [12, 26], 'Sleeve Length': [5, 30], Sleeve: [5, 30],
    'Sleeve Opening': [5, 18], 'Neck Width': [4, 10], 'Front Neck Depth': [2, 12], 'Back Neck Depth': [1, 10], Thigh: [14, 36], Knee: [10, 24], Ankle: [7, 16],
    'Trouser Length': [28, 46], Inseam: [20, 36], 'Bottom Opening': [8, 24], 'Full Length': [30, 64], Neck: [10, 20]
  };
  return r[f] ?? [1, 80];
}

export const COACH: Record<string, string> = {
  Shoulder: 'Measure across the back from the edge of one shoulder bone to the other. Ask her to stand relaxed.',
  Bust: 'Tape around the fullest part of the bust and across the shoulder blades, level with the floor. One finger of ease.',
  'Under Bust': 'Tape snug just under the bust, where a bra band sits.',
  Waist: 'Measure at the narrowest part, above the navel. Do not pull the tape tight.',
  Hip: 'Measure around the fullest part of the hips, about 8 inches below the waist, feet together.',
  Armhole: 'Around the top of the arm where the sleeve will be sewn, passing over the shoulder point.',
  'Sleeve Length': 'From the shoulder point to the wrist bone with a slightly bent elbow.',
  'Sleeve Opening': 'Around the arm at the end of the intended sleeve.',
  'Neck Width': 'Straight across the neckline from edge to edge at the desired width.',
  'Front Neck Depth': 'From the base of the neck at the shoulder line down to the neckline front.',
  'Back Neck Depth': 'From the base of the neck at the shoulder line down to the neckline back.',
  Thigh: 'Around the fullest part of the upper thigh.', Knee: 'Around the knee with the leg straight.', Ankle: 'Around the ankle bone.',
  'Trouser Length': 'From the waist to the ankle bone along the outer leg.', Inseam: 'From the crotch to the ankle bone along the inner leg.',
  'Bottom Opening': 'Width of the hem opening the customer prefers, laid flat then doubled.',
  'Full Length': 'From the highest shoulder point over the bust down to the desired hem.', Chest: 'Around the fullest part of the chest.', Sleeve: 'Shoulder point to desired sleeve end.', Neck: 'Around the base of the neck.'
};

/** Marker height on the 0–400 body diagram. */
export const MARK_Y: Record<string, number> = {
  Neck: 62, 'Neck Width': 62, 'Front Neck Depth': 74, 'Back Neck Depth': 74, Shoulder: 82, Armhole: 96, Bust: 118, Chest: 118, 'Under Bust': 136, Waist: 164, Hip: 202,
  'Sleeve Length': 150, Sleeve: 150, 'Sleeve Opening': 182, Thigh: 244, Knee: 300, Ankle: 372, 'Trouser Length': 290, Inseam: 300, 'Bottom Opening': 372, 'Full Length': 300
};
export const toCm = (n: number) => Math.round(n * 2.54 * 10) / 10;
