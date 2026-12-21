// Zet ingeplande video's op de site zodra hun tijd ("vanaf") voorbij is en ze op YouTube openbaar zijn.
// De site toont daarna de bovenste video's tot het maximum uit Beheer; oudere blijven bewaard in Beheer.
// Draait in de GitHub-taak "Video's inplannen". Schrijft "veranderd=ja" naar GITHUB_OUTPUT als videos.js is aangepast.
import fs from 'node:fs';

const BESTAND = 'data/videos.js';
const nu = new Date();

const tekst = fs.readFileSync(BESTAND, 'utf8');
const VID = new Function(tekst + ';return VID')();
const ytId = u => { const m = String(u).match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : ''; };
const ingepland = v => v.vanaf && new Date(v.vanaf) > nu;

// Openbaar op YouTube? oEmbed geeft alleen bij een openbare (of niet-vermelde) video een antwoord.
async function youtubeInfo(id) {
  try {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent('https://www.youtube.com/watch?v=' + id)}`);
    return r.ok ? await r.json() : null;
  } catch (e) { return null; }
}

let veranderd = false;
for (const v of VID) {
  if (!v.vanaf || ingepland(v)) continue;
  const id = ytId(v.url);
  const info = id ? await youtubeInfo(id) : null;
  if (!info) { console.log(`Tijd is voorbij, maar nog niet openbaar op YouTube: ${v.url}`); continue; }
  delete v.vanaf;
  if (!v.titel && info.title) v.titel = info.title;
  console.log(`Nu op de site: ${v.titel || v.url}`);
  veranderd = true;
}

// Er wordt niets gewist: de site toont alleen de bovenste MAX video's (in te stellen in Beheer);
// de rest staat in Beheer onder "Niet meer op de site".

if (veranderd) fs.writeFileSync(BESTAND, 'const VID=' + JSON.stringify(VID, null, 1) + ';');
else console.log('Niets te doen.');
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `veranderd=${veranderd ? 'ja' : 'nee'}\n`);
