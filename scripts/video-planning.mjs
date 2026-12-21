// Zet ingeplande video's op de site zodra hun tijd ("vanaf") voorbij is en ze op YouTube openbaar zijn.
// Daarna blijven er maximaal het aantal video's uit Beheer over (standaard 15): de onderste (oudste) gaan eruit.
// Draait in de GitHub-taak "Video's inplannen". Schrijft "veranderd=ja" naar GITHUB_OUTPUT als videos.js is aangepast.
import fs from 'node:fs';

const BESTAND = 'data/videos.js';
let INST = {};
try { INST = new Function(fs.readFileSync('data/instellingen.js', 'utf8') + ';return INST')() || {}; } catch (e) { /* geen instellingen: standaard */ }
const MAX = Number(INST.maxvideos) > 0 ? Number(INST.maxvideos) : 15; // in te stellen in Beheer, tab Video's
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

// Nooit meer dan MAX zichtbare video's: haal de onderste weg (ingeplande en nog wachtende tellen niet mee)
const wacht = v => !!v.vanaf;
let zichtbaar = VID.filter(v => !wacht(v)).length;
for (let i = VID.length - 1; i >= 0 && zichtbaar > MAX; i--) {
  if (wacht(VID[i])) continue;
  console.log(`Van de site gehaald (oudste): ${VID[i].titel || VID[i].url}`);
  VID.splice(i, 1);
  zichtbaar--;
  veranderd = true;
}

if (veranderd) fs.writeFileSync(BESTAND, 'const VID=' + JSON.stringify(VID, null, 1) + ';');
else console.log('Niets te doen.');
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `veranderd=${veranderd ? 'ja' : 'nee'}\n`);
