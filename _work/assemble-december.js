// Assembles DECEMBER/songs-data-december.js from the existing set data files
// (read only) and the new-song sheets (_work/new-songs.js).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const DEC = path.resolve(__dirname, '..');
const T = require(path.join(DEC, 'transpose.js'));
const NEW = require('./new-songs.js');
const load = rel => require(path.join(ROOT, rel));
const find = (rel, title) => {
  const s = load(rel).find(x => x.title === title);
  if (!s) throw new Error(title + ' not in ' + rel);
  return JSON.parse(JSON.stringify(s));
};
const SRC = {
  nov: 'NOVEMBER/songs-data-november.js',
  okt: 'Music Jam/Oktoberfest/songs-data-oktoberfest.js',
  dnb: 'Music Jam/DNB/songs-data-dnb.js',
  sep: 'SEPTEMBER/songs-data.js',
  s25: 'September-25-Songs/songs-data-september-25.js',
  set2: 'September-25-Songs/songs-data-set-2-sep-25.js'
};

function beer() {
  const m = find(SRC.nov, 'Careless Christmas with Beer');
  const i = m.sections.findIndex(s => s.label === 'Beer Intro');
  const secs = m.sections.slice(i);
  secs[0] = Object.assign({}, secs[0], { label: 'Intro' });
  return { title: 'Beer', artist: 'The Itchyworms', key: 'G', sections: secs };
}

const ORDER = [
  () => require('./the-best.js'),
  () => find(SRC.nov, 'Careless Christmas with Beer'),
  () => find(SRC.s25, 'Makita Kang Muli'),
  () => find(SRC.set2, 'Maling Akala'),
  () => find(SRC.nov, 'Jet Lag'),
  () => find(SRC.okt, 'Ulan'),
  () => find(SRC.okt, 'Narda'),
  () => find(SRC.okt, 'Sabot-Sabot'),
  () => NEW['Banyo Queen'],
  () => find(SRC.sep, 'Dancing Queen'),
  () => find(SRC.s25, 'Madonna Medley'),
  () => find(SRC.okt, 'This Love'),
  () => NEW['Huling Sayaw'],
  () => find(SRC.set2, 'Tadhana'),
  () => find(SRC.nov, 'Kahit Di Mo Alam'),
  () => find(SRC.nov, 'Mahal Magmahal'),
  () => find(SRC.s25, 'Beautiful Sunday'),
  () => find(SRC.dnb, 'Himala'),
  () => NEW['Sige']
];

// Re-spell flat chords as sharps (same length, so chords stay over lyrics),
// as in the November guide / Music Circle Songs build.
let respelled = 0;
function respell(line) {
  if (typeof line !== 'string' || line.startsWith('// ')) return line;
  if (T.classifyLine(line) !== 'chord') return line;
  return line.replace(/\S+/g, tok => {
    const m = /^(\(?)(.*?)(\)?)$/.exec(tok), core = m[2];
    if (!/^[A-G]b|\/[A-G]b/.test(core) || !T.isChordToken(core)) return tok;
    respelled++;
    return m[1] + T.transposeChordToken(core, 0, 'C') + m[3];
  });
}
const pick = k => { const i = T.keyIndex(k); return i === null ? k : T.KEY_LIST[i]; };

// User-requested key changes: chord lines re-written in the new key, each
// chord kept at its starting column (a longer chord only pushes the next
// one right if they would touch).
const RETUNE = { 'Makita Kang Muli': 'F#' };
function shiftLine(line, n, key) {
  if (typeof line !== 'string' || line.startsWith('// ') || T.classifyLine(line) !== 'chord') return line;
  let out = '';
  line.replace(/\S+/g, (tok, col) => {
    const m = /^(\(?)(.*?)(\)?)$/.exec(tok);
    const t = T.isChordToken(m[2]) ? m[1] + T.transposeChordToken(m[2], n, key) + m[3] : tok;
    if (out.length < col) out += ' '.repeat(col - out.length);
    else if (out.length) out += ' ';
    out += t;
  });
  return out;
}
function retune(s) {
  const to = RETUNE[s.title];
  if (!to) return s;
  const n = T.semitonesBetween(s.key, to);
  s.sections = s.sections.map(sec => Object.assign({}, sec, { lines: sec.lines.map(l => shiftLine(l, n, to)) }));
  s.note = (s.note ? s.note + ' ' : '') + 'Written in ' + to + ' for December (was ' + s.key + ' in the September 25 set).';
  s.key = to;
  return s;
}

// User edits made in the source .docx after the earlier set was built.
// Each: song, section label, the old line (must match exactly), the new line.
const LINE_EDITS = [
  // MADONNA MEDLEY.docx (saved 2026-12-03): A# removed before "And it feels like home".
  ['Madonna Medley', 'Like a Prayer — Verse', 'A#     F     C      Dm', '     F       C    Dm']
];
function applyEdits(s) {
  LINE_EDITS.filter(e => e[0] === s.title).forEach(([, label, from, to]) => {
    const sec = s.sections.find(x => x.label === label);
    const i = sec ? sec.lines.indexOf(from) : -1;
    if (i < 0) throw new Error('Edit not applied: ' + s.title + ' / ' + label + ' / ' + from);
    sec.lines[i] = to;
  });
  return s;
}

// Final check: no flat chord spellings anywhere in the chart lines.
function assertNoFlats(s) {
  s.sections.forEach(sec => sec.lines.forEach(l => {
    if (typeof l !== 'string' || l.startsWith('// ')) return;
    l.split(/\s+/).forEach(tok => {
      const core = tok.replace(/^\(|\)$/g, '');
      if (/^[A-G]b|\/[A-G]b/.test(core) && T.isChordToken(core)) throw new Error('Flat chord left: ' + s.title + ': ' + l);
    });
  }));
}

const songs = ORDER.map((f, i) => {
  const s = retune(f());
  const out = { number: i + 1 };
  Object.keys(s).forEach(k => { if (k !== 'number') out[k] = s[k]; });
  out.key = pick(out.key);
  out.sections = out.sections.map(sec => Object.assign({}, sec, { lines: sec.lines.map(respell) }));
  applyEdits(out);
  assertNoFlats(out);
  return out;
});

const header = fs.readFileSync(path.join(__dirname, 'data-header.txt'), 'utf8');
fs.writeFileSync(path.join(DEC, 'songs-data-december.js'),
  header + '(function (root) {\n  var SONGS = ' + JSON.stringify(songs, null, 2).replace(/\n/g, '\n  ') +
  ';\n  if (typeof module === "object" && module.exports) module.exports = SONGS;\n  else root.DECEMBER_SONGS = SONGS;\n})(typeof self !== "undefined" ? self : this);\n', 'utf8');
console.log('songs:', songs.length, 'respelled chords:', respelled);
songs.forEach(s => console.log(s.number, s.title, '-', s.artist, '| key', s.key, '| bpm', s.bpm || '-'));
