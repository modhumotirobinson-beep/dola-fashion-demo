// @ts-nocheck
/* Ported from the office demo (v7) data.js — same prices, areas, fabrics, designs, FAQs.
   Demo values only. Customised for the Angular build in catalog.overrides.ts. */
/* eslint-disable */
export function buildDola(): any {

  

  var COLORS = [
    { name: 'Rose', hex: '#b76e79' }, { name: 'Emerald', hex: '#2f6b57' }, { name: 'Indigo', hex: '#34456f' },
    { name: 'Maroon', hex: '#7a2e3a' }, { name: 'Mustard', hex: '#c59a2f' }, { name: 'Ivory', hex: '#e8dcc4' },
    { name: 'Teal', hex: '#2c6e78' }, { name: 'Noir', hex: '#2a2522' }, { name: 'Sage', hex: '#8a9a7b' }, { name: 'Blush', hex: '#d9a79a' }
  ];
  var COL = {};
  COLORS.forEach(function (c) { COL[c.name] = c; });
  function cols(names) { return names.map(function (n) { return COL[n]; }); }

  /* v3 rng (seed 20261208) — products are its first consumer in v3 buildSeed(),
     so replicating the product loop reproduces v3 stock figures exactly. */
  function rng(seed) { return function () { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }; }
  var r = rng(20261208);

  var PRODUCT_IMG = { 'three-piece': 'prod-noor.jpg', kurti: 'prod-mishti.jpg', dress: 'bridal-2.jpg', gown: 'bridal-2.jpg', coat: 'prod-winter.jpg', bag: 'prod-tote.jpg', hijab: 'prod-hijab.jpg' };

  /* [id, name, category, collection, price, discount%, kind, pattern, fabric, colorNames, flags] — v3 PRODUCT_ROWS verbatim */
  var PRODUCT_ROWS = [
    ['noor', 'Noor Jacquard Three Piece', 'Three Piece', 'Premium', 3850, 10, 'three-piece', 'jacquard', 'Jacquard cotton with chiffon dupatta', ['Maroon', 'Emerald', 'Noir'], 'NB'],
    ['meher', 'Meher Embroidered Cotton Three Piece', 'Three Piece', 'Eid', 3250, 0, 'three-piece', 'chikan', 'Combed cotton with thread embroidery', ['Teal', 'Rose', 'Ivory'], 'B'],
    ['shanti', 'Shanti Block-Print Three Piece', 'Three Piece', 'Pohela Boishakh', 2450, 15, 'three-piece', 'block', 'Hand block-printed voile', ['Indigo', 'Mustard'], 'N'],
    ['rupa', 'Rupa Linen Co-ord Set', 'Three Piece', 'Everyday', 2950, 0, 'three-piece', 'stripe', 'Washed linen blend', ['Sage', 'Ivory', 'Indigo'], ''],
    ['popcorn', 'Premium Popcorn Fabric Two-Piece', 'Accessories', 'Everyday', 850, 0, 'three-piece', 'plain', 'Stretch popcorn knit', ['Blush', 'Noir', 'Emerald'], 'B'],
    ['mishti', 'Mishti Rose Cotton Kurti', 'Kurti', 'Everyday', 1450, 10, 'kurti', 'floral', 'Soft cotton lawn', ['Rose', 'Ivory'], 'B'],
    ['tanvi', 'Tanvi Floral Kurti', 'Kurti', 'Everyday', 1350, 0, 'kurti', 'floral', 'Printed viscose', ['Mustard', 'Teal', 'Indigo'], 'N'],
    ['shimul', 'Shimul Chikankari Kurti', 'Kurti', 'Eid', 1950, 0, 'kurti', 'chikan', 'Cotton mul with chikankari work', ['Ivory', 'Blush', 'Sage'], 'B'],
    ['aisha', 'Aisha Pintuck Kurti', 'Kurti', 'Office', 1250, 20, 'kurti', 'stripe', 'Pintucked cotton', ['Indigo', 'Noir', 'Maroon'], ''],
    ['selene', 'Selene Midi Dress', 'Dresses', 'Everyday', 2650, 0, 'dress', 'plain', 'Crepe with soft lining', ['Teal', 'Maroon'], 'N'],
    ['aurora', 'Aurora Evening Dress', 'Dresses', 'Premium', 4850, 15, 'dress', 'jacquard', 'Satin-back georgette', ['Noir', 'Emerald'], 'B'],
    ['cleo', 'Cleo Shirt Dress', 'Dresses', 'Office', 2250, 0, 'dress', 'stripe', 'Poplin cotton', ['Sage', 'Indigo'], ''],
    ['mira', 'Mira A-Line Dress', 'Dresses', 'Everyday', 1990, 10, 'dress', 'floral', 'Printed rayon', ['Blush', 'Mustard'], 'N'],
    ['maharani', 'Maharani Katan Gown', 'Custom Outfits', 'Premium', 12500, 0, 'gown', 'jacquard', 'Handwoven katan silk', ['Maroon', 'Indigo'], 'B'],
    ['aranya', 'Aranya Jamdani Gown', 'Custom Outfits', 'Premium', 14800, 5, 'gown', 'block', 'Dhakai jamdani with lining', ['Emerald', 'Ivory'], 'N'],
    ['pushpa', 'Pushpa Organza Gown', 'Custom Outfits', 'Eid', 8900, 10, 'gown', 'floral', 'Silk organza, layered', ['Blush', 'Mustard'], ''],
    ['winter', 'Hemanta Winter Overcoat', 'Accessories', 'Winter', 3650, 0, 'coat', 'plain', 'Wool-blend felt', ['Noir', 'Mustard', 'Maroon'], 'N'],
    ['tote', 'Sondha Structured Bag', 'Accessories', 'Everyday', 1650, 10, 'bag', 'plain', 'Vegan leather', ['Maroon', 'Noir', 'Sage'], ''],
    ['hijab', 'Everyday Instant Hijab', 'Accessories', 'Everyday', 450, 0, 'hijab', 'plain', 'Breathable jersey', ['Sage', 'Blush', 'Noir', 'Ivory'], 'B']
  ];

  /* Colour honesty (v5 audit): imgColor = the colour the product photo actually
     shows (verified by viewing every product, look, rack and bridal image);
     colorImgs maps each colour that has a matching garment photo to that photo.
     The colour selector offers only imaged colours, so a colour name can never
     disagree with the picture. Where the photo's colour was missing from the
     v3 colour list it is prepended (colour-name correction; price/name/id
     unchanged). backImg/detailImg: real back/detail photos where they exist. */
  var PRODUCT_VISUAL = {
    noor: { imgColor: 'Emerald', colorImgs: { Emerald: 'prod-noor.jpg', Noir: 'look-2.jpg' } },
    meher: { imgColor: 'Ivory', colorImgs: { Ivory: 'prod-meher.jpg' } },
    shanti: { imgColor: 'Ivory', colorImgs: { Ivory: 'prod-shanti.jpg', Indigo: 'rack-6.jpg' } },
    rupa: { imgColor: 'Ivory', colorImgs: { Ivory: 'prod-rupa.jpg' } },
    popcorn: { imgColor: 'Ivory', colorImgs: { Ivory: 'prod-popcorn.jpg' } },
    mishti: { imgColor: 'Rose', colorImgs: { Rose: 'prod-mishti.jpg', Ivory: 'look-3.jpg' } },
    tanvi: { imgColor: 'Mustard', colorImgs: { Mustard: 'rack-7.jpg' }, detailImg: 'detail-tanvi.jpg' },
    shimul: { imgColor: 'Ivory', colorImgs: { Ivory: 'prod-shimul.jpg' } },
    aisha: { imgColor: 'Noir', colorImgs: { Noir: 'rack-2.jpg' }, backImg: 'rack-2b.jpg', detailImg: 'detail-aisha.jpg' },
    selene: { imgColor: 'Teal', colorImgs: { Teal: 'prod-selene.jpg' } },
    aurora: { imgColor: 'Noir', colorImgs: { Noir: 'prod-aurora.jpg', Emerald: 'var-aurora-emerald.jpg' } },
    cleo: { imgColor: 'Teal', colorImgs: { Teal: 'prod-cleo.jpg' } },
    mira: { imgColor: 'Emerald', colorImgs: { Emerald: 'rack-3.jpg' } },
    maharani: { imgColor: 'Maroon', colorImgs: { Maroon: 'prod-maharani.jpg' } },
    aranya: { imgColor: 'Emerald', colorImgs: { Emerald: 'prod-aranya.jpg', Ivory: 'var-aranya-ivory.jpg' } },
    pushpa: { imgColor: 'Blush', colorImgs: { Blush: 'prod-pushpa.jpg' } },
    winter: { imgColor: 'Maroon', colorImgs: { Maroon: 'prod-winter.jpg' } },
    tote: { imgColor: 'Maroon', colorImgs: { Maroon: 'prod-tote.jpg' } },
    hijab: { imgColor: 'Ivory', colorImgs: { Ivory: 'prod-hijab.jpg' } }
  };

  var PRODUCTS = PRODUCT_ROWS.map(function (row, i) {
    var id = row[0], name = row[1], category = row[2], collection = row[3], price = row[4], discount = row[5],
      kind = row[6], pattern = row[7], fabric = row[8], colorNames = row[9].slice(), flags = row[10];
    var madeToOrder = category === 'Custom Outfits';
    var vis = PRODUCT_VISUAL[id] || { imgColor: colorNames[0], colorImgs: {} };
    if (colorNames.indexOf(vis.imgColor) === -1) colorNames.unshift(vis.imgColor);
    if (!vis.colorImgs[vis.imgColor]) vis.colorImgs[vis.imgColor] = 'prod-' + id + '.jpg';
    return {
      id: id, name: name, category: category, collection: collection,
      price: price, discount: discount,
      salePrice: Math.round(price * (1 - discount / 100)),
      kind: kind, pattern: pattern, fabric: fabric,
      colors: cols(colorNames),
      imgColor: vis.imgColor, colorImgs: vis.colorImgs,
      backImg: vis.backImg || '', detailImg: vis.detailImg || '',
      sizes: ['S', 'M', 'L', 'XL'],
      madeToOrder: madeToOrder,
      type: madeToOrder ? 'made-to-order' : 'ready',
      cost: Math.round(price * 0.52),
      sku: 'DF-' + category.slice(0, 2).toUpperCase() + '-' + (101 + i),
      care: 'Gentle hand wash in cold water. Dry in shade. Warm iron on the reverse side.',
      desc: name + ' is cut for easy movement and finished in our own workshop. Colours are tested for fastness before cutting.',
      stock: { S: 3 + Math.floor(r() * 9), M: 5 + Math.floor(r() * 12), L: 4 + Math.floor(r() * 10), XL: i % 6 === 3 ? 0 : 2 + Math.floor(r() * 7) },
      isNew: flags.indexOf('N') >= 0, isBest: flags.indexOf('B') >= 0, active: true,
      fitNote: (pattern === 'jacquard' || kind === 'gown') ? 'Slim fit' : (pattern === 'block' || pattern === 'plain') ? 'Relaxed fit' : 'True to size',
      img: vis.colorImgs[vis.imgColor],
      rating: 0, reviewsCount: 0
    };
  });

  /* v3 DESIGN_ROWS + sir pattern. stitchingKey = base stitching reference into STITCHING.
     Bridal designs (110/111) stitch at the 'Other Custom Outfit' rate (৳2,200), as in
     the sir's source where 110/111/112 are 'Other Custom Outfit'; category keeps the
     v3 display category 'Bridal' for 110/111. fabricYards: standard cut per category
     (Three Piece 4.5, Kurti 2.5, Dress 3.5, gowns 5 / 4.5). */
  var DESIGN_ROWS = [
    [101, 'Anarkali Court Set', 'Three Piece', 'Traditional', 'Emerald', 'Wedding', 'silk-jacquard', 3900, 'three-piece', 'jacquard', 4.5, 'A flowing anarkali-style three piece with a courtly silhouette, made for wedding-season evenings.'],
    [102, 'Straight-Cut Office Set', 'Three Piece', 'Minimal', 'Indigo', 'Office', 'linen', 2100, 'three-piece', 'stripe', 4.5, 'A clean straight-cut three piece with a minimal line, cut for comfortable office days.'],
    [103, 'Boishakh Block Set', 'Three Piece', 'Traditional', 'Ivory', 'Festival', 'cotton-lawn', 1850, 'three-piece', 'block', 4.5, 'A hand block-print inspired three piece in festive ivory with red-gold borders, made for Pohela Boishakh.'],
    [104, 'Garden Yoke Kurti', 'Kurti', 'Fusion', 'Rose', 'Casual', 'cotton-lawn', 1150, 'kurti', 'floral', 2.5, 'A soft garden-floral kurti with a shaped yoke, easy for everyday wear.'],
    [105, 'Chikan Panel Kurti', 'Kurti', 'Traditional', 'Ivory', 'Eid', 'cotton-lawn', 1650, 'kurti', 'chikan', 2.5, 'An ivory kurti with chikankari-style panels, finished for Eid visiting.'],
    [106, 'Pintuck Day Kurti', 'Kurti', 'Minimal', 'Ivory', 'Office', 'linen', 1250, 'kurti', 'stripe', 2.5, 'A minimal pintucked kurti in washed linen, neat enough for the office.'],
    [107, 'Bias-Cut Midi', 'Dress', 'Contemporary', 'Teal', 'Party', 'georgette', 2800, 'dress', 'plain', 3.5, 'A bias-cut midi dress that drapes and moves with you, made for evenings out.'],
    [108, 'Tiered Day Dress', 'Dress', 'Fusion', 'Ivory', 'Casual', 'cotton-lawn', 1900, 'dress', 'floral', 3.5, 'A light tiered day dress in soft ivory cotton, made for easy weekends.'],
    [109, 'Evening Column Dress', 'Dress', 'Contemporary', 'Noir', 'Party', 'silk-jacquard', 4200, 'dress', 'jacquard', 3.5, 'A long noir column dress in silk jacquard with a quiet evening shine.'],
    [110, 'Katan Bridal Gown', 'Bridal', 'Traditional', 'Maroon', 'Wedding', 'katan', 9500, 'gown', 'jacquard', 5, 'A handwoven katan bridal gown in deep maroon, fitted over two fittings.'],
    [111, 'Jamdani Reception Gown', 'Bridal', 'Fusion', 'Emerald', 'Wedding', 'jamdani', 11800, 'gown', 'block', 5, 'A Dhakai jamdani reception gown in emerald, woven heritage with a modern line.'],
    [112, 'Organza Bloom Gown', 'Other Custom Outfit', 'Contemporary', 'Blush', 'Eid', 'organza', 6400, 'gown', 'floral', 4.5, 'A layered organza gown with a soft bloom of colour, made for Eid evenings.']
  ];
  var STITCH_KEY = { 'Three Piece': 'Three Piece', Kurti: 'Kurti', Dress: 'Dress', Bridal: 'Other Custom Outfit', 'Other Custom Outfit': 'Other Custom Outfit' };
  /* Colour-matched design photos (v5 audit: every image viewed; the design's
     colour name always matches its photo). Hanger = closest rail garment. */
  var DESIGN_IMG = {
    'DL-DSN-101': 'look-5.jpg', 'DL-DSN-102': 'rack-6.jpg', 'DL-DSN-103': 'prod-shanti.jpg',
    'DL-DSN-104': 'muse-6.jpg', 'DL-DSN-105': 'look-3.jpg', 'DL-DSN-106': 'prod-shimul.jpg',
    'DL-DSN-107': 'prod-selene.jpg', 'DL-DSN-108': 'rack-4.jpg', 'DL-DSN-109': 'rack-8.jpg',
    'DL-DSN-110': 'bridal-5.jpg', 'DL-DSN-111': 'bridal-3.jpg', 'DL-DSN-112': 'bridal-4.jpg'
  };
  var DESIGN_HANGER = {
    'DL-DSN-101': 'rack-10.png', 'DL-DSN-102': 'rack-6.png', 'DL-DSN-103': 'rack-14.png',
    'DL-DSN-104': 'rack-5.png', 'DL-DSN-105': 'rack-1.png', 'DL-DSN-106': 'rack-13.png',
    'DL-DSN-107': 'rack-11.png', 'DL-DSN-108': 'rack-4.png', 'DL-DSN-109': 'rack-8.png',
    'DL-DSN-110': 'rack-9.png', 'DL-DSN-111': 'rack-12.png', 'DL-DSN-112': 'rack-15.png'
  };
  function designImg(id, kind) {
    if (DESIGN_IMG[id]) return DESIGN_IMG[id];
    var n = parseInt(String(id).replace(/\D/g, ''), 10) || 0;
    if (kind === 'gown') return 'bridal-' + ((n % 5) + 1) + '.jpg';
    return 'look-' + ((n % 5) + 1) + '.jpg';
  }
  function hangerImg(id, category) {
    if (DESIGN_HANGER[id]) return DESIGN_HANGER[id];
    var n = parseInt(String(id).replace(/\D/g, ''), 10) || 0;
    return 'rack-' + ((n % 8) + 1) + '.png';
  }
  var DESIGNS = DESIGN_ROWS.map(function (row) {
    var id = 'DL-DSN-' + row[0];
    return {
      id: id, name: row[1], category: row[2], style: row[3],
      color: row[4], hex: COL[row[4]].hex, occasion: row[5],
      defaultFabricId: row[6], stitchingKey: STITCH_KEY[row[2]],
      fabricYards: row[10], v3BasePrice: row[7],
      kind: row[8], pattern: row[9], desc: row[11],
      /* 50% advance is for bridal outfits only (category Bridal). A wedding-
         occasion Three Piece (101) is a regular custom order: optional ৳500
         booking advance or pay on delivery — never a forced 50%. */
      bridal: row[2] === 'Bridal',
      img: designImg(id, row[8]), hangerImg: hangerImg(id, row[2]),
      active: true
    };
  });

  var DOLA = {
    meta: { name: 'Dola Fashion', currency: 'BDT', demo: true, version: 4 },
    contact: {
      phone: '+880 1892-580609', tel: 'tel:+8801892580609', wa: 'https://wa.me/8801892580609',
      instagram: 'https://www.instagram.com/dolafashion.bd'
    },
    OUTLET: {
      name: 'Dola Fashion flagship outlet', place: 'Jamuna Future Park, Kuril, Dhaka',
      hours: 'Daily 11:00 AM – 8:00 PM (closed on the mall’s weekly holiday)',
      maps: 'https://www.google.com/maps/search/?api=1&query=Jamuna+Future+Park+Kuril+Dhaka',
      phone: '+880 1892-580609', tel: 'tel:+8801892580609', wa: 'https://wa.me/8801892580609',
      instagram: 'https://www.instagram.com/dolafashion.bd',
      img: 'outlet.jpg', demo: true,
      demoNote: 'Demo outlet details for this prototype.'
    },
    phone: '+880 1892-580609', tel: 'tel:+8801892580609',
    DEMO_CUSTOMER: {
      id: 'C-1001', name: 'Nusrat Jahan', phone: '01700010000', email: 'nusrat@example.com', area: 'Gulshan',
      loyaltyPoints: 120, fitPrefs: { fit: 'Regular Fit', sleeve: 'Three-quarter', note: 'Keep side slits modest.' }, demo: true
    },
    SIZES: ['S', 'M', 'L', 'XL'],
    CUSTOM_FIT_SIZE: 'Custom Fit',
    customFitFee: 500,
    SIZE_GUIDE: [
      { size: 'S', bust: 36, waist: 30, hip: 38, gbust: 38, gwaist: 32, ghip: 40 },
      { size: 'M', bust: 38, waist: 32, hip: 40, gbust: 40, gwaist: 34, ghip: 42 },
      { size: 'L', bust: 40, waist: 34, hip: 42, gbust: 42, gwaist: 36, ghip: 44 },
      { size: 'XL', bust: 42, waist: 36, hip: 44, gbust: 44, gwaist: 38, ghip: 46 }
    ],
    COLORS: COLORS,
    CATEGORIES: [
      { id: 'Three Piece', name: 'Three Piece', blurb: 'Everyday and festive sets', hex: '#7a2e3a', active: true },
      { id: 'Kurti', name: 'Kurti', blurb: 'Casual, office and embroidered', hex: '#c59a2f', active: true },
      { id: 'Dresses', name: 'Dresses', blurb: 'Midi, evening, shirt and A-line', hex: '#2c6e78', active: true },
      { id: 'Custom Outfits', name: 'Custom Outfits', blurb: 'Gowns and bespoke tailoring', hex: '#34456f', active: true },
      { id: 'Accessories', name: 'Accessories', blurb: 'Overcoats, bags and instant hijabs', hex: '#8a9a7b', active: true }
    ],
    PRODUCTS: PRODUCTS,
    DESIGNS: DESIGNS,
    /* Per-yard fabric prices exact from v3/sir (Cotton Lawn 850 … Jamdani 4600, own fabric 0). */
    FABRICS: [
      { id: 'cotton-lawn', name: 'Cotton Lawn', pricePerYard: 850, img: 'fabric-cotton.jpg', note: 'Soft, breathable everyday cotton', composition: '100% cotton (typical)', weight: 'Light · ~120 GSM (typical)', width: '44–45 in (typical)', care: 'Gentle hand wash, dry in shade.' },
      { id: 'linen', name: 'Linen', pricePerYard: 1100, img: 'fabric-cotton.jpg', note: 'Washed linen, cool and structured', composition: 'Linen blend (typical)', weight: 'Medium · ~180 GSM (typical)', width: '54 in (typical)', care: 'Wash cold, warm iron while slightly damp.' },
      { id: 'georgette', name: 'Georgette', pricePerYard: 1300, img: 'fabric-georgette.jpg', note: 'Flowing drape with a soft sheen', composition: 'Polyester georgette (typical)', weight: 'Light · ~90 GSM (typical)', width: '44 in (typical)', care: 'Hand wash cold, do not wring.' },
      { id: 'silk-jacquard', name: 'Silk Jacquard', pricePerYard: 2400, img: 'fabric-silk.jpg', note: 'Rich woven pattern, festive shine', composition: 'Silk-blend jacquard (typical)', weight: 'Medium · ~160 GSM (typical)', width: '44 in (typical)', care: 'Dry clean recommended.' },
      { id: 'organza', name: 'Organza', pricePerYard: 2100, img: 'fabric-organza.jpg', note: 'Light, crisp, delicate shimmer', composition: 'Silk organza (typical)', weight: 'Sheer · ~50 GSM (typical)', width: '44 in (typical)', care: 'Dry clean, store rolled.' },
      { id: 'katan', name: 'Katan', pricePerYard: 3800, img: 'fabric-silk.jpg', note: 'Handwoven silk for celebrations', composition: 'Handwoven silk (typical)', weight: 'Medium · ~200 GSM (typical)', width: '44 in (typical)', care: 'Dry clean, store in muslin.' },
      { id: 'jamdani', name: 'Jamdani', pricePerYard: 4600, img: 'fabric-jamdani.jpg', note: 'Dhakai handloom heritage weave', composition: 'Handloom cotton-silk (typical)', weight: 'Light · ~110 GSM (typical)', width: '44 in (typical)', care: 'Gentle hand wash cold, change folds monthly.' },
      { id: 'own-fabric', name: 'My own fabric', pricePerYard: 0, img: 'fabric-cotton.jpg', note: 'We collect it at your visit', composition: 'Your fabric', weight: '—', width: '—', care: 'We follow your care note.' }
    ],
    /* Stitching charges exact from v3/sir. Bridal work stitches at the Other rate
       (v3 carried an explicit Bridal: 2200 entry; kept for booking-category parity). */
    STITCHING: { Kurti: 500, 'Three Piece': 900, Dress: 1200, Bridal: 2200, 'Other Custom Outfit': 2200 },
    DEFAULT_YARDS: { Kurti: 2.5, 'Three Piece': 4.5, Dress: 3.5, 'Other Custom Outfit': 5, Bridal: 5 },
    OPTIONS: {
      neckline: [
        { id: 'round', name: 'Round', price: 0 }, { id: 'v-neck', name: 'V-neck', price: 0 },
        { id: 'boat', name: 'Boat', price: 0 }, { id: 'band-collar', name: 'Band collar', price: 100 }
      ],
      sleeve: [
        { id: 'full', name: 'Full', price: 150 }, { id: 'three-quarter', name: 'Three-quarter', price: 0 },
        { id: 'half', name: 'Half', price: 0 }, { id: 'sleeveless', name: 'Sleeveless', price: -100 }
      ],
      length: [
        { id: 'hip-length', name: 'Hip length', price: 0 }, { id: 'knee-length', name: 'Knee length', price: 0 },
        { id: 'calf-length', name: 'Calf length', price: 100 }, { id: 'floor-length', name: 'Floor length', price: 200 }
      ],
      addons: [
        { id: 'buttons-standard', group: 'buttons', name: 'Standard buttons', price: 0 },
        { id: 'buttons-pearl', group: 'buttons', name: 'Pearl buttons', price: 150 },
        { id: 'buttons-gold', group: 'buttons', name: 'Gold buttons', price: 300 },
        { id: 'lining-none', group: 'lining', name: 'No lining', price: 0 },
        { id: 'lining-cotton', group: 'lining', name: 'Cotton lining', price: 400 },
        { id: 'lining-silk', group: 'lining', name: 'Silk lining', price: 700 },
        { id: 'embroidery-none', group: 'embroidery', name: 'No embroidery', price: 0 },
        { id: 'embroidery-light', group: 'embroidery', name: 'Light embroidery', price: 600 },
        { id: 'embroidery-heavy', group: 'embroidery', name: 'Heavy embroidery', price: 1200 },
        { id: 'monogram', group: 'monogram', name: 'Monogram (up to 12 characters)', price: 250 },
        { id: 'gift-wrap', group: 'gift', name: 'Gift wrap', price: 100 }
      ]
    },
    monogramMax: 12,
    ALTERATIONS: {
      hem: { label: 'Hem shortening', price: 300 },
      waist: { label: 'Waist adjustment', price: 500 },
      refit: { label: 'Full refit', price: 900 }
    },
    COUPONS: [
      { code: 'EID10', kind: 'percent', value: 10, min: 2000, active: true, uses: 38 },
      { code: 'WELCOME200', kind: 'flat', value: 200, min: 1500, active: true, uses: 112 },
      { code: 'WINTER15', kind: 'percent', value: 15, min: 3000, active: false, uses: 9 }
    ],
    BUNDLES: {
      noor: ['hijab', 'tote'], meher: ['hijab'], shimul: ['hijab', 'tote'], mishti: ['hijab'],
      maharani: ['tote'], aurora: ['tote'], selene: ['hijab'], shanti: ['tote', 'hijab']
    },
    bundlePct: 5,
    LOYALTY: { earnPer: 100, redeemPoints: 100, redeemValue: 50, maxPct: 20 },
    /* All delivery areas; the first 8 are the home-visit zones (v3 homeZones
       order) with the sir's visit clusters. home/homeVisit mark visit coverage. */
    AREAS: [
      { name: 'Uttara', homeVisit: true, home: true, cluster: 'north' }, { name: 'Gulshan', homeVisit: true, home: true, cluster: 'central' },
      { name: 'Banani', homeVisit: true, home: true, cluster: 'central' }, { name: 'Baridhara', homeVisit: true, home: true, cluster: 'central' },
      { name: 'Bashundhara', homeVisit: true, home: true, cluster: 'central' }, { name: 'Dhanmondi', homeVisit: true, home: true, cluster: 'west' },
      { name: 'Mohammadpur', homeVisit: true, home: true, cluster: 'west' }, { name: 'Mirpur', homeVisit: true, home: true, cluster: 'west' },
      { name: 'Old Dhaka', homeVisit: false, home: false, cluster: null }, { name: 'Savar', homeVisit: false, home: false, cluster: null },
      { name: 'Keraniganj', homeVisit: false, home: false, cluster: null }, { name: 'Outside Dhaka', homeVisit: false, home: false, cluster: null }
    ],
    ALL_AREAS: ['Uttara', 'Gulshan', 'Banani', 'Baridhara', 'Bashundhara', 'Dhanmondi', 'Mohammadpur', 'Mirpur', 'Old Dhaka', 'Savar', 'Keraniganj', 'Outside Dhaka'],
    SLOTS: ['10:00 – 11:30 AM', '12:00 – 1:30 PM', '3:00 – 4:30 PM', '5:00 – 6:30 PM'],
    SERVICE_MODES: [
      { id: 'home', label: 'Home Measurement', visitFee: 200 },
      { id: 'existing', label: 'Existing Measurement', visitFee: 0 },
      { id: 'outlet', label: 'Outlet Measurement', visitFee: 0 },
      { id: 'self', label: 'Self Measurement (guided)', visitFee: 0 }
    ],
    homeVisitFee: 200,
    DELIVERY: { inside: 80, outside: 150, freeAbove: 5000 },
    FULFILMENT: [
      { id: 'outlet', label: 'Outlet pickup', delivery: 0, visitFee: 0 },
      { id: 'home-visit', label: 'Home measurement visit', delivery: 80, visitFee: 200 },
      { id: 'delivery-inside', label: 'Delivery inside Dhaka', delivery: 80, visitFee: 0 },
      { id: 'delivery-outside', label: 'Delivery outside Dhaka', delivery: 150, visitFee: 0 }
    ],
    bookingAdvance: 500,
    bridalAdvancePct: 50,
    PAY_METHODS: ['Cash on Delivery', 'bKash', 'Nagad', 'Card', 'Bank Transfer'],
    TRACKING: {
      custom: ['Confirmed', 'Measurement', 'Design Approval', 'Production', 'QC', 'Packaging', 'Delivery', 'Delivered'],
      ready: ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'],
      productionStages: ['New Order', 'Design Approved', 'Measurement Verified', 'Fabric Allocated', 'Cutting', 'Stitching', 'Finishing', 'Quality Check', 'Packaging', 'Ready for Delivery'],
      qcChecks: ['Measurement Accuracy', 'Fabric Quality', 'Stitching Quality', 'Design Accuracy', 'Finishing', 'Cleanliness', 'Packaging'],
      fieldSteps: ['Receive Assignment', 'Accept Assignment', 'Contact Customer', 'Confirm Appointment', 'Start Visit', 'Complete Measurement Form', 'Obtain Customer Approval', 'Submit Measurement', 'Complete Visit']
    },
    MEASURE: {
      groups: {
        'Upper Body': ['Shoulder', 'Bust', 'Under Bust', 'Waist', 'Hip', 'Armhole', 'Sleeve Length', 'Sleeve Opening', 'Neck Width', 'Front Neck Depth', 'Back Neck Depth'],
        'Lower Body': ['Waist', 'Hip', 'Thigh', 'Knee', 'Ankle', 'Trouser Length', 'Inseam', 'Bottom Opening'],
        Dress: ['Full Length', 'Chest', 'Waist', 'Hip', 'Shoulder', 'Sleeve', 'Neck']
      },
      defaults: {
        'Upper Body.Shoulder': 14.5, 'Upper Body.Bust': 36, 'Upper Body.Under Bust': 31, 'Upper Body.Waist': 30, 'Upper Body.Hip': 39,
        'Upper Body.Armhole': 17, 'Upper Body.Sleeve Length': 21, 'Upper Body.Sleeve Opening': 9, 'Upper Body.Neck Width': 6.5,
        'Upper Body.Front Neck Depth': 7, 'Upper Body.Back Neck Depth': 5, 'Lower Body.Waist': 30, 'Lower Body.Hip': 39,
        'Lower Body.Thigh': 22, 'Lower Body.Knee': 15, 'Lower Body.Ankle': 10, 'Lower Body.Trouser Length': 38, 'Lower Body.Inseam': 28,
        'Lower Body.Bottom Opening': 13, 'Dress.Full Length': 46, 'Dress.Chest': 36, 'Dress.Waist': 30, 'Dress.Hip': 39,
        'Dress.Shoulder': 14.5, 'Dress.Sleeve': 20, 'Dress.Neck': 14
      },
      reuseDays: 180
    },
    MOODS: [
      { id: 'eid', name: 'Eid', occasion: 'Eid', img: 'mood-eid.jpg', desc: 'Festive three pieces and gowns for Eid visiting.' },
      { id: 'boishakh', name: 'Boishakh', occasion: 'Festival', img: 'mood-boishakh.jpg', desc: 'Block prints and bright cottons for Pohela Boishakh.' },
      { id: 'wedding', name: 'Wedding', occasion: 'Wedding', img: 'mood-wedding.jpg', desc: 'Bridal and reception outfits with a 50% advance.' },
      { id: 'festival', name: 'Festival', occasion: 'Party', img: 'mood-festival.jpg', desc: 'Evening pieces that move and shine under lights.' },
      { id: 'office', name: 'Office', occasion: 'Office', img: 'mood-office.jpg', desc: 'Neat, breathable sets for long working days.' },
      { id: 'everyday', name: 'Everyday', occasion: 'Casual', img: 'mood-everyday.jpg', desc: 'Soft everyday pieces, fitted to your measure.' }
    ],
    /* Try the Look — v3 LOOKS verbatim (hotspot x/y in % of the look image). */
    LOOKS: [
      { id: 'look-noor', name: 'Festive Noor look', parade: 1, img: 'look-1.jpg', items: [{ pid: 'noor', x: 50, y: 38 }, { pid: 'hijab', x: 66, y: 55 }, { pid: 'tote', x: 38, y: 72 }] },
      { id: 'look-maharani', name: 'Evening Maharani look', parade: 2, img: 'look-2.jpg', items: [{ pid: 'maharani', x: 50, y: 40 }, { pid: 'tote', x: 64, y: 68 }] },
      { id: 'look-mishti', name: 'Everyday Mishti look', parade: 3, img: 'look-3.jpg', items: [{ pid: 'mishti', x: 50, y: 38 }, { pid: 'hijab', x: 62, y: 52 }, { pid: 'tote', x: 36, y: 74 }] }
    ],
    PARADE_LOOK: [0, 1, 2, 1, 2],
    FILMS: [
      { img: 'hero-showroom-poster.jpg', title: 'Inside the atelier' },
      { img: 'story-stitch.jpg', title: 'Stitched by hand' },
      { img: 'bridal-1.jpg', title: 'Bridal fittings' }
    ],
    REELS: [
      { id: 'reel-1', img: 'reel-1.jpg', title: 'The twirl test', pid: 'noor' },
      { id: 'reel-2', img: 'reel-2.jpg', title: 'Gold on maroon', pid: 'maharani' },
      { id: 'reel-3', img: 'reel-3.jpg', title: 'Hand zari work', pid: 'mishti' }
    ],
    BRIDAL: {
      designIds: ['DL-DSN-110', 'DL-DSN-111', 'DL-DSN-112'],
      productIds: ['maharani', 'aranya'],
      advancePct: 50,
      note: 'Bridal and wedding outfits need a 50% advance to start production. The rest is paid on delivery.'
    },
    COLLECTIONS: {
      eid: { title: 'Eid Collection', orderBy: '2027-03-05', hero: 'mood-eid.jpg', note: 'Demo order-by date for this prototype.' },
      boishakh: { title: 'Pohela Boishakh Collection', orderBy: '2027-04-05', hero: 'mood-boishakh.jpg', note: 'Demo order-by date for this prototype.' }
    },
    /* Role homes use ?module= for admin: the router canonicalises /admin/<x>/
       to /admin/, so the module must travel in the query string. */
    ROLES: [
      { id: 'guest', label: 'Public Guest', home: '' },
      { id: 'super-admin', label: 'Super Admin', home: 'admin/?module=dashboard' },
      { id: 'ops-manager', label: 'Operations Manager', home: 'admin/?module=dashboard' },
      { id: 'store-manager', label: 'Store Manager', home: 'pos/' },
      { id: 'production-manager', label: 'Production Manager', home: 'admin/?module=production' },
      { id: 'accountant', label: 'Accountant', home: 'admin/?module=finance' },
      { id: 'marketing', label: 'Marketing Manager', home: 'admin/?module=marketing' },
      { id: 'support', label: 'Customer Support', home: 'admin/?module=customers' },
      { id: 'measure-staff', label: 'Female Measurement Staff', home: 'staff/' },
      { id: 'tailor', label: 'Tailor / Production Staff', home: 'admin/?module=production' },
      { id: 'qc', label: 'Quality Control Staff', home: 'admin/?module=production' },
      { id: 'delivery', label: 'Delivery Staff', home: 'admin/?module=delivery' },
      { id: 'customer', label: 'Customer', home: 'account/overview/' }
    ],
    ADMIN_MODULES: [
      { id: 'dashboard', label: 'Dashboard', group: 'Overview' }, { id: 'customers', label: 'Customer Management', group: 'Customers' },
      { id: 'bookings', label: 'Booking Management', group: 'Customers' }, { id: 'assignment', label: 'Staff Assignment', group: 'Customers' },
      { id: 'measurements', label: 'Measurement Management', group: 'Customers' }, { id: 'products', label: 'Product Management', group: 'Catalogue' },
      { id: 'categories', label: 'Category Management', group: 'Catalogue' }, { id: 'designs', label: 'Design Gallery Management', group: 'Catalogue' },
      { id: 'orders', label: 'Order Management', group: 'Fulfilment' }, { id: 'production', label: 'Production Management', group: 'Fulfilment' },
      { id: 'inventory', label: 'Inventory Management', group: 'Fulfilment' }, { id: 'suppliers', label: 'Supplier Management', group: 'Fulfilment' },
      { id: 'delivery', label: 'Delivery Management', group: 'Fulfilment' }, { id: 'finance', label: 'Finance Management', group: 'Money' },
      { id: 'expenses', label: 'Expense Management', group: 'Money' }, { id: 'marketing', label: 'Marketing Management', group: 'Growth' },
      { id: 'reports', label: 'Reports & Analytics', group: 'Growth' }, { id: 'reviews', label: 'Reviews Management', group: 'Growth' },
      { id: 'content', label: 'Website Content & SEO', group: 'Growth' }, { id: 'roles', label: 'Role & Permission Management', group: 'System' },
      { id: 'settings', label: 'System Settings', group: 'System' }
    ],
    ADMIN_GRANTS: {
      'super-admin': { edit: ['*'], view: [] },
      'ops-manager': { edit: ['dashboard', 'customers', 'bookings', 'assignment', 'measurements', 'orders', 'production', 'inventory', 'suppliers', 'delivery', 'pos'], view: ['products', 'finance', 'expenses', 'reports', 'reviews'] },
      'store-manager': { edit: ['pos', 'orders', 'customers', 'bookings'], view: ['dashboard', 'products', 'inventory', 'delivery', 'reports'] },
      'production-manager': { edit: ['production', 'measurements', 'inventory', 'suppliers'], view: ['dashboard', 'orders', 'designs'] },
      accountant: { edit: ['finance', 'expenses', 'reports'], view: ['dashboard', 'orders', 'suppliers', 'inventory'] },
      marketing: { edit: ['marketing', 'content', 'reviews', 'designs', 'products', 'categories'], view: ['dashboard', 'customers', 'reports'] },
      support: { edit: ['customers', 'bookings', 'reviews', 'orders'], view: ['delivery', 'measurements'] },
      tailor: { edit: ['production'], view: [] },
      qc: { edit: ['production'], view: ['measurements'] },
      delivery: { edit: ['delivery'], view: [] }
    },
    ACCOUNT_VIEWS: [
      ['overview', 'Overview'], ['orders', 'My Orders'], ['tracking', 'Tracking'], ['measurements', 'My Measurements'],
      ['measurement-card', 'Measurement Card'], ['designs', 'My Designs'], ['appointments', 'Appointments'], ['wishlist', 'Wishlist'],
      ['loyalty', 'Loyalty Points'], ['gift-cards', 'Gift Cards'], ['profile', 'Profile'], ['addresses', 'Addresses'],
      ['payments', 'Payments'], ['returns', 'Returns'], ['support', 'Support']
    ],
    ROUTES: [
      { path: '', label: 'Home' }, { path: 'shop', label: 'Shop' }, { path: 'custom-dressmaking', label: 'Custom Dressmaking' },
      { path: 'designs', label: 'Designs' }, { path: 'book', label: 'Book Measurement' }, { path: 'track', label: 'Track Order' },
      { path: 'blog', label: 'Blog' }, { path: 'outlet', label: 'Outlet' }
    ],
    BLOG: [
      { slug: 'choose-eid-three-piece', title: 'Choosing a three piece for Eid', tag: 'Occasion', date: '2026-11-18', img: 'blog-eid.jpg', body: ['Start with the weather. A heavy jacquard looks rich but a cotton or silk blend will keep you comfortable through a long day of visits.', 'Pick one point of detail: an embroidered neckline, a bordered dupatta or a printed salwar. When everything is decorated, nothing stands out.', 'Book your measurement three weeks ahead. Workshop slots fill quickly before Eid, and a saved measurement makes reordering simple.', 'Think about the dupatta drape. A soft chiffon or georgette dupatta sits lightly on the shoulder and photographs well, while a heavier jacquard dupatta adds structure for evening events.', 'Finally, try the full outfit with the shoes you plan to wear. Salwar length changes with heel height, and your tailor can set the hem exactly for the day.'] },
      { slug: 'care-for-jamdani', title: 'How to care for jamdani', tag: 'Fabric care', date: '2026-11-25', img: 'blog-jamdani.jpg', body: ['Jamdani is handwoven and fine. Avoid machine washing and wringing; a gentle hand wash in cold water is safest.', 'Store it rolled or loosely folded in muslin, and change the fold every few months so the threads do not weaken along one line.', 'Iron on low heat through a cotton cloth, and keep it away from direct sunlight when storing.', 'For stains, blot gently with cold water first; never rub the motif, because jamdani patterns are woven in, not printed, and rubbing can lift the extra weft threads.', 'Air the piece after wearing instead of washing after every use. A few hours in shade removes moisture and keeps the weave fresh for years.'] },
      { slug: 'fit-preferences', title: 'Slim, regular or loose: choosing your fit', tag: 'Fit guide', date: '2026-12-02', img: 'story-measure.jpg', body: ['Slim fit follows the body with about two inches of ease at the bust. It suits evening wear.', 'Regular fit allows three to four inches and works for office and everyday outfits.', 'Loose fit gives five inches or more and is the comfortable choice for hot days. Tell your measurement specialist which fit you prefer; she records it with your measurements.', 'Fabric changes the fit too. A stiff katan holds a slim line beautifully, while soft cotton lawn drapes closer to the body even in a regular cut.', 'If you are between fits, choose regular and ask for a shaped waist. You keep the comfort of ease with a cleaner silhouette.'] }
    ],
    FAQS: [
      { q: 'Who takes my measurements at home?', a: 'Only verified female measurement staff of Dola Fashion visit homes. You see her name and photo ID details before the visit, and she carries a Dola Fashion ID card. Our measurement team is trained and rated after every visit.' },
      { q: 'Can I give my own fabric?', a: 'Yes. Choose “My own fabric” while booking. You pay the stitching charge, starting from ৳500, and our staff collects the fabric at the visit.' },
      { q: 'Which areas do you visit?', a: 'Uttara, Gulshan, Banani, Baridhara, Bashundhara, Dhanmondi, Mohammadpur and Mirpur. Elsewhere, you can be measured at our Jamuna Future Park outlet, and ready items can be delivered anywhere in Bangladesh.' },
      { q: 'How long does a custom outfit take?', a: 'Ready pieces arrive in 2 to 4 working days. Made-to-measure outfits take 7 to 14 working days after you approve the design, plus 1 to 3 days for delivery inside Dhaka.' },
      { q: 'How can I pay?', a: 'Cash on delivery, bKash, Nagad, card, bank transfer, or a partial advance on custom orders.' },
      { q: 'Do I need a new measurement every time?', a: 'No. A saved measurement from the last 180 days can be reused. You can view, update or delete your measurements from your account at any time.' },
      { q: 'How much advance do bridal and wedding orders need?', a: 'Bridal and wedding outfits need a 50% advance to start production. The rest is paid on delivery. Other custom orders can start with a ৳500 booking advance or full payment on delivery.' },
      { q: 'Can I cancel or reschedule?', a: 'Reschedule at least 3 hours before your slot, free of charge. Custom orders can be cancelled free of charge before cutting starts; after cutting, the advance covers fabric and work already done. Ready items can be cancelled before dispatch.' },
      { q: 'Who pays for return pickup?', a: 'If an item arrives damaged or wrong, pickup is free. For a change-of-mind exchange of a ready item within 3 days, pickup inside Dhaka is ৳80. Custom outfits are not returnable, but we alter the fit free of charge within 7 days.' },
      { q: 'Who can see my measurements?', a: 'Only the staff who need them for your order. Measurement staff see only their assigned visits, phone numbers are masked in internal views, and you can ask us to delete your measurements at any time.' },
      { q: 'Are my measurements kept private?', a: 'Yes. Measurements are visible only to you and the staff assigned to your order. Self-measurement photos stay on your device in this demo; the live store must publish its photo policy before launch.' },
      { q: 'How do you keep home visits safe?', a: 'Only verified female staff visit homes. You receive her name before the visit, she carries a Dola Fashion ID card, and you may reschedule free of charge at least 3 hours ahead. A family member is welcome to stay present.' },
      { q: 'What are the home visit rules?', a: 'Home visits cover 8 Dhaka areas and cost ৳200, adjusted against a confirmed order. Please be available during your slot. Outlet measurement at Jamuna Future Park is free.' },
      { q: 'Can I order fabric swatches first?', a: 'Yes. Pick up to 3 fabrics on the swatch kit page and we will prepare a demo swatch request. The live store confirms any swatch fee before dispatch.' },
      { q: 'How does a video consultation work?', a: 'Choose a date and slot on the video consultation page. In the live store we confirm by phone and share the call link on WhatsApp. This demo stores the request only.' },
      { q: 'How do gift cards work?', a: 'Buy a demo gift card on the gift cards page and redeem the code at checkout. The balance is reduced by the amount used; any remaining balance stays on the card.' },
      { q: 'How do loyalty points work?', a: 'You earn 1 point for every ৳100 of an order total. Redeem 100 points for ৳50, up to 20% of the subtotal after coupon. Points are demo points in this prototype.' }
    ],
    POLICIES: {
      about: { title: 'About Us', intro: 'Dola Fashion is a women’s fashion house in Dhaka with ready-to-wear collections and made-to-measure tailoring.', sections: [
        ['What we do', 'We design and sell three pieces, kurtis, dresses and gowns, and we stitch custom outfits in our own workshop. Every outfit passes a seven-point quality check before it leaves us.'],
        ['Our promise', 'Your style, our responsibility. We measure with care, show you the design before cutting, and check every outfit before it leaves us.'],
        ['Meet the team (demo)', 'Our demo team below shows the people behind the work: female measurement specialists who visit homes, tailors in our workshop, and quality-check staff who sign off every outfit.'] ] },
      'our-story': { title: 'Our Story', intro: 'Women in Dhaka juggle work, study and family, and many prefer not to be measured by male tailors.', sections: [
        ['Why we started', 'A good fit should not need a crowded market or an uncomfortable fitting. So we send trained female measurement staff to your home, and we keep your measurements private and reusable for 180 days.'],
        ['Where we are now', 'One flagship outlet at Jamuna Future Park, a production workshop, and a home-measurement team covering eight Dhaka areas.'],
        ['How an outfit is made', 'Measurement, design approval, cutting, stitching, finishing, quality check, packaging and delivery — eight tracked stages you can follow from your account.'] ] },
      privacy: { title: 'Privacy Policy', intro: 'Your measurements and address are private. This page is a demo policy summary for this prototype; the live store must publish a legally reviewed policy.', sections: [
        ['What we collect', 'Name, mobile number, email, address, body measurements, order history and reference images you upload.'],
        ['Who can see it', 'Only the staff who need it for your order. Measurement staff see the visits assigned to them. Phone numbers are masked elsewhere.'],
        ['Advertising and analytics', 'With your consent we use Meta Pixel, Meta Conversions API and Google Analytics. You can accept or decline cookies using the banner on this site; declining stops optional tracking.'],
        ['Your choices', 'Ask us to correct or delete your data at any time by calling or writing to us. You can also delete saved measurements from your account.'] ] },
      terms: { title: 'Terms & Conditions', intro: 'The basics of ordering from Dola Fashion. This page is a demo summary for this prototype.', sections: [
        ['Orders', 'An order is confirmed when you receive an order number. Prices are in Bangladeshi taka and include the stitching and fabric charges shown at booking.'],
        ['Custom outfits', 'Production starts after you approve the design and measurements. Changes after cutting may not be possible. Bridal and wedding outfits need a 50% advance.'],
        ['Cancellation', 'Custom orders can be cancelled free of charge before cutting starts. After cutting, the advance covers fabric and work already done. Ready items can be cancelled before dispatch.'],
        ['Appointments', 'Please be available during your slot. Reschedule at least three hours ahead, free of charge. A home visit costs ৳200 and is adjusted against your order when you confirm.'] ] },
      returns: { title: 'Return & Exchange Policy', intro: 'Clear rules for returns, exchanges and fit alterations.', sections: [
        ['Ready-made items', 'Return or exchange within 3 days of delivery, unused and with tags.'],
        ['Return pickup cost', 'Damaged or wrong items are picked up free of charge. For a change-of-mind exchange, pickup inside Dhaka is ৳80 and outside Dhaka ৳150. Delivery charges are not refunded.'],
        ['Custom outfits', 'Not returnable. We alter the fit free of charge within 7 days of delivery.'],
        ['Refunds', 'Refunds go to the original payment method, or by mobile banking for cash orders, within 5 to 7 working days after we receive the item.'] ] },
      'delivery-policy': { title: 'Delivery Policy', intro: 'Where we deliver and what it costs.', sections: [
        ['Inside Dhaka', '৳80, usually 1 to 3 working days for ready-made items. Orders of ৳5,000 or more are delivered free inside Dhaka.'],
        ['Outside Dhaka', '৳150, usually 3 to 5 working days by courier.'],
        ['Made to order', 'Custom outfits take 7 to 14 working days to make after design approval, then 1 to 3 days for delivery inside Dhaka.'],
        ['Cash on delivery', 'Pay the rider when you receive the parcel. Please check the package before paying.'] ] }
    },
    /* Demo reviews only — always label as demo in UI. Dates relative to v3 seed run. */
    REVIEWS: [
      { id: 'REV-0', productId: 'noor', name: 'Tasnim R.', rating: 5, text: 'The jacquard looks richer in person and the fitting was exact.', status: 'Published', demo: true },
      { id: 'REV-1', productId: 'mishti', name: 'Sadia I.', rating: 4, text: 'Very soft cotton. I would order the next size up.', status: 'Published', demo: true },
      { id: 'REV-2', productId: 'maharani', name: 'Mehzabin C.', rating: 5, text: 'Wore it to my sister’s reception. The finishing is beautiful.', status: 'Published', demo: true },
      { id: 'REV-3', productId: 'shimul', name: 'Rumana H.', rating: 5, text: 'Fine chikankari work and comfortable all day.', status: 'Published', demo: true },
      { id: 'REV-4', productId: 'meher', name: 'Ishrat K.', rating: 5, text: 'The home measurement lady was patient and respectful.', status: 'Published', demo: true },
      { id: 'REV-5', productId: 'aurora', name: 'Nadia H.', rating: 4, text: 'Lovely drape. Delivery took four days.', status: 'Published', demo: true },
      { id: 'REV-9', productId: 'tanvi', name: 'Lamia F.', rating: 3, text: 'Colour is slightly deeper than the photo.', status: 'Pending', demo: true }
    ],
    QA: [
      { id: 'QA-1', productId: 'noor', category: 'Three Piece', name: 'Demo question', question: 'Is the dupatta included?', answer: 'Yes, the chiffon dupatta is included with this three piece.', status: 'Published' },
      { id: 'QA-2', productId: 'mishti', category: 'Kurti', name: 'Demo question', question: 'Does the cotton shrink after washing?', answer: 'We pre-wash-test colours; expect minimal shrinkage with a gentle cold wash.', status: 'Published' },
      { id: 'QA-3', productId: 'maharani', category: 'Custom Outfits', name: 'Demo question', question: 'How long does a custom gown take?', answer: 'Made to order in 7–14 working days after design approval.', status: 'Published' },
      { id: 'QA-4', productId: 'shanti', category: 'Three Piece', name: 'Demo question', question: 'Is the block print colourfast?', answer: 'Yes, colours are tested for fastness before cutting.', status: 'Published' },
      { id: 'QA-5', productId: 'aurora', category: 'Dresses', name: 'Demo question', question: 'Can I order Custom Fit in this dress?', answer: 'Yes — choose Custom Fit and we tailor to your measurements.', status: 'Published' },
      { id: 'QA-6', productId: 'shimul', category: 'Kurti', name: 'Demo question', question: 'Is the chikankari hand work?', answer: 'This demo piece uses fine chikankari-style work; the live store lists the exact technique per piece.', status: 'Published' },
      { id: 'QA-7', productId: 'tanvi', category: 'Kurti', name: 'Demo visitor', question: 'Do you deliver outside Dhaka?', answer: '', status: 'Pending' }
    ],
    DEMO_NOTE: 'Demo website — orders, bookings and payments are simulated. Demo imagery.'
  };

  /* Product rating/reviewsCount derived from published demo reviews (v3 has no
     stored per-product rating; products without a published review stay 0/0). */
  DOLA.REVIEWS.forEach(function (rev) {
    if (rev.status !== 'Published') return;
    var p = null;
    for (var i = 0; i < DOLA.PRODUCTS.length; i++) if (DOLA.PRODUCTS[i].id === rev.productId) p = DOLA.PRODUCTS[i];
    if (!p) return;
    p.rating = Math.round(((p.rating * p.reviewsCount) + rev.rating) / (p.reviewsCount + 1) * 10) / 10;
    p.reviewsCount += 1;
  });

  /* Compatibility aliases (same values, v3 field names) so every layer reads
     one source: fabric.price = pricePerYard; design.fabric = default fabric
     name; design.price = derived card price (stitching + fabric charge for one outfit),
     identical to core.designCardPrice(id) by construction. */
  var FAB_BY_ID = {};
  DOLA.FABRICS.forEach(function (f) { f.price = f.pricePerYard; FAB_BY_ID[f.id] = f; });
  DOLA.DESIGNS.forEach(function (d) { d.price = d.v3BasePrice; d.fabric = FAB_BY_ID[d.defaultFabricId] ? FAB_BY_ID[d.defaultFabricId].name : ''; });
  DOLA.DESIGNS.forEach(function (d) {
    d.fabric = FAB_BY_ID[d.defaultFabricId].name;
    d.price = d.v3BasePrice;
    d.description = d.desc;
  });
  DOLA.PRODUCTS.forEach(function (p) { p.description = p.desc; });
  var optAlias = function (list) { return list.map(function (o) { return { name: o.name, add: o.price }; }); };
  DOLA.OPTIONS.necklines = optAlias(DOLA.OPTIONS.neckline);
  DOLA.OPTIONS.sleeves = optAlias(DOLA.OPTIONS.sleeve);
  DOLA.OPTIONS.lengths = optAlias(DOLA.OPTIONS.length);
  DOLA.OPTIONS.sizes = DOLA.SIZES;
  DOLA.OPTIONS.colors = DOLA.COLORS;
  DOLA.OPTIONS.delivery = DOLA.DELIVERY;
  DOLA.OPTIONS.visitFee = { home: 200, existing: 0, outlet: 0, self: 0 };
  DOLA.OPTIONS.customFitFee = DOLA.customFitFee;
  DOLA.OPTIONS.giftWrapFee = 100;
  DOLA.OPTIONS.loyalty = DOLA.LOYALTY;
  DOLA.OPTIONS.bundles = DOLA.BUNDLES;
  DOLA.OPTIONS.payMethods = DOLA.PAY_METHODS;
  DOLA.OPTIONS.sizeGuide = DOLA.SIZE_GUIDE;
  DOLA.OPTIONS.studio = {
    buttons: [{ name: 'Standard', add: 0 }, { name: 'Pearl', add: 150 }, { name: 'Gold', add: 300 }],
    lining: [{ name: 'None', add: 0 }, { name: 'Cotton', add: 400 }, { name: 'Silk', add: 700 }],
    embroidery: [{ name: 'None', add: 0 }, { name: 'Light', add: 600 }, { name: 'Heavy', add: 1200 }],
    monogramFee: 250, monogramMax: DOLA.monogramMax
  };

  
  return DOLA;
}
