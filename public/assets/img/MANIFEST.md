# Dola Fashion v4 — Image Manifest

Generated 2026-12-13. All images are AI-generated demo imagery (realistic, white/gold/black palette, no text/watermarks/logos; demo-labelled in UI).
Variants per base image: `<name>.jpg` (q82), `<name>.webp` (q82), `<name>-480.jpg` (480w q80), `<name>-480.webp` (480w q80).
Rack garments also have transparent cutouts `rack-1.png`..`rack-8.png` (rembg u2net, 768x1024).
Hero video: `hero-video.mp4` (Google Flow Veo, provided 2026-12-13, copied from new-build-assets; ComfyUI has no local video model, so no local clip was generated). Poster = hero-showroom.jpg.

**Totals:** 82 base images · JPG total 12058 KB · WebP total 8238 KB · counts by origin: {'generated-comfyui': 1, 'generated-media': 54, 'reused-v3': 11, 'crop-derived': 16}

Notes:
- hero-showroom generated with local ComfyUI (sd-turbo, CPU). ComfyUI portrait generations were too slow on this CPU VM (~5 min/image, sampling stalled under load), so portraits/garments were generated with the media image tool instead; 11 images were regenerated (v2) after visual inspection found western blazer/suit styling instead of salwar kameez.
- Reused-v3 images (detail macros, blog, outlet, tailor-work, coat/tote/hijab products) are v3's verified realistic images, re-encoded/cropped only — clearly better than sd-turbo output for those subjects.
- prod-* (16) are crop/flip variants of generated outfit bases (each product has its own file); prod-winter/tote/hijab reuse v3 accessory shots.
- reel-5 shows a jamdani saree drape (women's jamdani styling).

| Image | Origin | Dimensions | JPG KB | WebP KB |
|---|---|---|---:|---:|
| hero-showroom.jpg | generated-comfyui | 1920x1080 | 276 | 161 |
| story-measure.jpg | generated-media | 1000x1250 | 125 | 65 |
| story-cut.jpg | generated-media | 1000x1250 | 123 | 67 |
| story-stitch.jpg | generated-media | 1000x1250 | 170 | 111 |
| story-finish.jpg | generated-media (v2 regen) | 1000x1250 | 166 | 107 |
| lifestyle-seated.jpg | generated-media (v2 regen) | 1000x1250 | 209 | 142 |
| mood-eid.jpg | generated-media (v2 regen) | 900x1200 | 173 | 118 |
| mood-boishakh.jpg | generated-media | 900x1200 | 198 | 145 |
| mood-wedding.jpg | generated-media | 900x1200 | 196 | 145 |
| mood-festival.jpg | generated-media | 900x1200 | 168 | 115 |
| mood-office.jpg | generated-media | 900x1200 | 151 | 97 |
| mood-everyday.jpg | generated-media | 900x1200 | 131 | 73 |
| look-1.jpg | generated-media | 900x1200 | 80 | 48 |
| look-2.jpg | generated-media (v2 regen) | 900x1200 | 74 | 45 |
| look-3.jpg | generated-media | 900x1200 | 64 | 35 |
| look-4.jpg | generated-media | 900x1200 | 72 | 40 |
| look-5.jpg | generated-media (v2 regen) | 900x1200 | 93 | 62 |
| fabric-jamdani.jpg | generated-media | 900x1200 | 187 | 141 |
| fabric-silk.jpg | generated-media | 900x1200 | 97 | 50 |
| fabric-cotton.jpg | generated-media | 900x1200 | 101 | 50 |
| fabric-georgette.jpg | generated-media | 900x1200 | 131 | 82 |
| fabric-organza.jpg | generated-media | 900x1200 | 95 | 47 |
| fabric-muslin.jpg | generated-media | 900x1200 | 112 | 64 |
| macro-jamdani.jpg | generated-media | 1200x900 | 379 | 400 |
| macro-silk.jpg | generated-media | 1200x900 | 161 | 131 |
| macro-cotton.jpg | generated-media | 1200x900 | 141 | 92 |
| rack-1.jpg | generated-media (v2 regen) | 900x1200 | 84 | 50 |
| rack-2.jpg | generated-media | 900x1200 | 122 | 85 |
| rack-3.jpg | generated-media | 900x1200 | 132 | 94 |
| rack-4.jpg | generated-media | 900x1200 | 69 | 37 |
| rack-5.jpg | generated-media | 900x1200 | 81 | 39 |
| rack-6.jpg | generated-media (v2 regen) | 900x1200 | 73 | 36 |
| rack-7.jpg | generated-media | 900x1200 | 113 | 76 |
| rack-8.jpg | generated-media | 900x1200 | 107 | 71 |
| rack-1b.jpg | generated-media (v2 regen) | 900x1200 | 104 | 66 |
| rack-2b.jpg | generated-media | 900x1200 | 81 | 48 |
| rack-3b.jpg | generated-media | 900x1200 | 147 | 105 |
| rack-4b.jpg | generated-media | 900x1200 | 80 | 43 |
| muse-1.jpg | generated-media | 900x1200 | 191 | 142 |
| muse-2.jpg | generated-media | 900x1200 | 143 | 93 |
| muse-3.jpg | generated-media (v2 regen) | 900x1200 | 149 | 93 |
| muse-4.jpg | generated-media (v2 regen) | 900x1200 | 188 | 137 |
| muse-5.jpg | generated-media | 900x1200 | 160 | 105 |
| muse-6.jpg | generated-media | 900x1200 | 156 | 96 |
| film-poster.jpg | generated-media | 1600x900 | 200 | 118 |
| reel-1.jpg | generated-media | 720x1280 | 165 | 116 |
| reel-2.jpg | generated-media | 720x1280 | 145 | 95 |
| reel-3.jpg | generated-media (v2 regen) | 720x1280 | 161 | 117 |
| reel-4.jpg | generated-media | 720x1280 | 188 | 146 |
| reel-5.jpg | generated-media | 720x1280 | 163 | 124 |
| bridal-1.jpg | generated-media | 900x1200 | 187 | 137 |
| bridal-2.jpg | generated-media | 900x1200 | 200 | 154 |
| bridal-3.jpg | generated-media | 900x1200 | 191 | 143 |
| bridal-4.jpg | generated-media | 900x1200 | 174 | 120 |
| bridal-5.jpg | generated-media | 900x1200 | 167 | 119 |
| detail-buttons.jpg | reused-v3 | 1200x800 | 190 | 148 |
| detail-embroidery.jpg | reused-v3 | 1200x800 | 229 | 187 |
| detail-jamdani.jpg | reused-v3 | 1200x800 | 178 | 140 |
| blog-eid.jpg | reused-v3 | 1200x800 | 227 | 184 |
| blog-jamdani.jpg | reused-v3 | 1200x800 | 185 | 143 |
| blog-fit.jpg | reused-v3 | 1200x800 | 186 | 139 |
| outlet.jpg | reused-v3 | 1200x800 | 204 | 155 |
| tailor-work.jpg | reused-v3 | 1200x800 | 129 | 81 |
| prod-noor.jpg | crop-derived(tight) | 900x1200 | 111 | 76 |
| prod-meher.jpg | crop-derived(tight) | 900x1200 | 86 | 52 |
| prod-shanti.jpg | crop-derived(full) | 900x1200 | 198 | 145 |
| prod-rupa.jpg | crop-derived(flip) | 900x1200 | 72 | 40 |
| prod-popcorn.jpg | crop-derived(tight) | 900x1200 | 142 | 86 |
| prod-mishti.jpg | crop-derived(full) | 900x1200 | 156 | 96 |
| prod-tanvi.jpg | crop-derived(tight) | 900x1200 | 153 | 99 |
| prod-shimul.jpg | crop-derived(tight) | 900x1200 | 76 | 45 |
| prod-aisha.jpg | crop-derived(tight) | 900x1200 | 144 | 89 |
| prod-selene.jpg | crop-derived(full) | 900x1200 | 62 | 30 |
| prod-aurora.jpg | crop-derived(full) | 900x1200 | 114 | 79 |
| prod-cleo.jpg | crop-derived(flip) | 900x1200 | 62 | 31 |
| prod-mira.jpg | crop-derived(tight) | 900x1200 | 71 | 34 |
| prod-maharani.jpg | crop-derived(tight) | 900x1200 | 151 | 99 |
| prod-aranya.jpg | crop-derived(tight) | 900x1200 | 179 | 130 |
| prod-pushpa.jpg | crop-derived(tight) | 900x1200 | 169 | 117 |
| prod-winter.jpg | reused-v3 | 900x1200 | 92 | 43 |
| prod-tote.jpg | reused-v3 | 900x1200 | 227 | 176 |
| prod-hijab.jpg | reused-v3 | 900x1200 | 161 | 113 |

## Cutouts

- rack-1.png (768, 1024) mode=RGBA alpha=(0, 255) 496KB
- rack-2.png (768, 1024) mode=RGBA alpha=(0, 255) 561KB
- rack-3.png (768, 1024) mode=RGBA alpha=(0, 255) 659KB
- rack-4.png (768, 1024) mode=RGBA alpha=(0, 255) 429KB
- rack-5.png (768, 1024) mode=RGBA alpha=(0, 255) 472KB
- rack-6.png (768, 1024) mode=RGBA alpha=(0, 255) 391KB
- rack-7.png (768, 1024) mode=RGBA alpha=(0, 255) 629KB
- rack-8.png (768, 1024) mode=RGBA alpha=(0, 255) 485KB
