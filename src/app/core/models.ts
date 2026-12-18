/* Shared types for the Dola Fashion demo. Prices are BDT (৳); demo data only. */

export interface Colour { name: string; hex: string; }

export type ViewKey = 'front' | 'back' | 'side' | 'detail' | 'fabric';

export interface ProductView {
  key: ViewKey;
  label: string;
  /** image base name inside assets/img (no extension) */
  img: string;
  /** true when the picture is a real photograph of this garment; false = colour-matched stand-in */
  exact: boolean;
  note?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  collection: string;
  price: number;
  discount: number;
  salePrice: number;
  kind: string;
  pattern: string;
  fabric: string;
  colors: Colour[];
  imgColor: string;
  /** colour name -> front image base name */
  colorImgs: Record<string, string>;
  /** colour name -> extra views (side/detail/back/fabric) */
  extraViews: Record<string, ProductView[]>;
  img: string;
  sku: string;
  desc: string;
  care: string;
  sizes: string[];
  stock: Record<string, number>;
  madeToOrder: boolean;
  isNew: boolean;
  isBest: boolean;
  fitNote: string;
  rating: number;
  reviewsCount: number;
  /** true when the product uses a photo supplied by the client (not the office AI imagery) */
  clientPhoto: boolean;
  /** transparent hanger cut-out for the rail, when one matches this product */
  rackCut?: { front: string; back?: string };
}

export interface Design {
  id: string; name: string; category: string; style: string; color: string; hex: string; occasion: string;
  defaultFabricId: string; stitchingKey: string; fabricYards: number; v3BasePrice: number;
  kind: string; pattern: string; desc: string; bridal: boolean; img: string; fabric: string; price: number;
}

export interface Fabric {
  id: string; name: string; pricePerYard: number; img: string; note: string; composition: string;
  weight: string; width: string; care: string; price: number;
}

export interface OptionItem { id: string; name: string; price: number; group?: string; }

export interface BagLine {
  /** unique line key */
  key: string;
  pid?: string;
  designId?: string;
  fabricId?: string;
  options?: Record<string, string>;
  size: string;
  colour?: string;
  qty: number;
}

export interface Look {
  id?: string; name: string; img: string;
  items: { pid: string; x: number; y: number; off?: boolean }[];
}

export interface BookingDraft {
  service: 'home' | 'existing' | 'outlet';
  category: string;
  designMode: 'browse' | 'upload' | 'custom';
  designId: string;
  fabricId: string;
  colour: string;
  neckline: string; sleeve: string; length: string;
  notes: string;
  name: string; phone: string; email: string; address: string; area: string;
  date: string; slot: string;
  payment: string;
  consent: boolean;
}
