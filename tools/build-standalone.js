/* Builds dist/sur.html: the whole app in one file (styles, fonts, icon, scripts, library.json inlined).
   Upload that one file to any website, or open it from disk. No dependencies: `node tools/build-standalone.js`
   The normal app does not need this step; index.html keeps working as it is. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const b64 = f => fs.readFileSync(path.join(root, f)).toString('base64');
const safeJs = s => s.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');

const fonts = read('fonts/mukta.css').replace(/url\(([^)]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${b64('fonts/' + f)})`);
const css = (fonts + '\n' + read('styles.css')).replace(/<\/style/gi, '<\\/style');
let lib = null;
try { const j = JSON.parse(read('library.json')); if ((j.songs || []).length) lib = { songs: j.songs }; } catch {}

let html = read('index.html');
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>\n?/g)];
if (!scripts.length) throw new Error('no scripts found in index.html');
const inline = `<script>window.SUR_SINGLE_FILE = true;${lib ? `\nwindow.SUR_LIBRARY = ${safeJs(JSON.stringify(lib))};` : ''}</script>\n`
  + scripts.map(m => `<script>/* ${m[1]} */\n${safeJs(read(m[1]))}\n</script>\n`).join('');
html = html
  .replace(/<link rel="stylesheet" href="fonts\/mukta.css">\n?/, '')
  .replace(/<link rel="stylesheet" href="styles.css">/, () => `<style>\n${css}\n</style>`)
  .replace(/<link rel="manifest"[^>]*>\n?/, '')
  .replace(/<link rel="apple-touch-icon"[^>]*>\n?/, '')
  .replace(/<link rel="icon"[^>]*>/, `<link rel="icon" href="data:image/svg+xml;base64,${b64('icon.svg')}" type="image/svg+xml">`)
  .replace(scripts.map(m => m[0]).join(''), () => inline);
if (/<script src=|href="styles.css"|fonts\/mukta.css/.test(html)) throw new Error('something was not inlined');

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist/sur.html'), html);
console.log(`dist/sur.html ${(html.length / 1024).toFixed(0)} KB${lib ? `, ${lib.songs.length} library songs` : ''}`);
