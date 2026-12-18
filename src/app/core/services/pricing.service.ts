import { Injectable } from '@angular/core';
import { DOLA, designOf, fabricOf, productOf } from '../data/catalog';
import { Design, Product } from '../models';

export interface OutfitSel { designId?: string; fabricId?: string; category?: string; options?: Record<string, string>; }
export interface OutfitMath {
  stitching: number; fabricCost: number; premium: number; optionsCost: number; unit: number;
  design: Design | null; fabricName: string; lines: { label: string; amount: number }[];
}

/** One price model for the builder, booking and checkout — the same numbers everywhere (as in the office demo). */
@Injectable({ providedIn: 'root' })
export class PricingService {
  salePrice(p: Product) { return Math.round(p.price * (1 - (p.discount || 0) / 100)); }

  optionPrice(group: 'neckline' | 'sleeve' | 'length', id?: string) {
    const o = DOLA.OPTIONS[group].find((x: any) => x.id === id);
    return o ? o.price : 0;
  }

  outfit(sel: OutfitSel): OutfitMath {
    const d = sel.designId ? designOf(sel.designId) : null;
    const key = d ? d.stitchingKey : (DOLA.STITCHING[sel.category ?? ''] != null ? sel.category! : 'Three Piece');
    const stitching: number = DOLA.STITCHING[key];
    const f = fabricOf(sel.fabricId || (d ? d.defaultFabricId : 'cotton-lawn'));
    let premium = 0;
    if (d) premium = d.v3BasePrice - stitching - fabricOf(d.defaultFabricId).pricePerYard;
    const o = sel.options ?? {};
    const optionsCost = this.optionPrice('neckline', o['neckline']) + this.optionPrice('sleeve', o['sleeve']) + this.optionPrice('length', o['length']);
    const unit = stitching + f.pricePerYard + premium + optionsCost;
    const lines = [
      { label: `Stitching (${key})`, amount: stitching },
      { label: `Fabric — ${f.name}`, amount: f.pricePerYard }
    ];
    if (premium) lines.push({ label: 'Design & finishing', amount: premium });
    if (optionsCost) lines.push({ label: 'Neckline / sleeve / length', amount: optionsCost });
    return { stitching, fabricCost: f.pricePerYard, premium, optionsCost, unit, design: d, fabricName: f.name, lines };
  }

  designCardPrice(id: string) { return this.outfit({ designId: id }).unit; }

  bundleSave(pids: string[]) {
    const set = new Set(pids); let save = 0;
    Object.keys(DOLA.BUNDLES).forEach((pid) => {
      const partners: string[] = DOLA.BUNDLES[pid];
      if (!set.has(pid) || !partners.every((x) => set.has(x))) return;
      const sum = [pid, ...partners].reduce((a, id) => a + this.salePrice(productOf(id)), 0);
      save += sum - Math.round((sum * (100 - DOLA.bundlePct)) / 100);
    });
    return save;
  }
}
