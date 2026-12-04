// Writes simple dark placeholder PNGs so image() fields resolve before real media exists.
import { mkdirSync, existsSync } from 'node:fs';
import sharp from 'sharp';

const projects = {
  'fantasynation': 'FantasyNation',
  'radiant-elusion': 'Radiant Elusion',
  'vaettir': 'Vaettir',
  'bards-tale': "Bard's Tale",
  'shardfall': 'Pathfinder: Shardfall',
  'super-enucleation': 'Super Enucleation 3D PLUS',
  'under-the-cover-of-stars': 'Under the Cover of Stars',
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, '&#39;');
const svg = (w, h, label) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<rect width="100%" height="100%" fill="#211e1a"/>
<text x="50%" y="50%" fill="#5b5348" font-family="monospace" font-size="${Math.round(h / 12)}" text-anchor="middle" dominant-baseline="middle">${esc(label)}</text>
</svg>`;

for (const [slug, title] of Object.entries(projects)) {
  const dir = `src/assets/projects/${slug}`;
  mkdirSync(dir, { recursive: true });
  for (const [name, w, h] of [['thumb', 800, 450], ['hero', 1600, 900]]) {
    const file = `${dir}/${name}.png`;
    // PNG, not SVG: Astro's image pipeline resizes raster images but passes SVG through untouched.
    if (!existsSync(file)) await sharp(Buffer.from(svg(w, h, `${title}: ${name}`))).png().toFile(file);
  }
}
console.log('placeholders ready');
