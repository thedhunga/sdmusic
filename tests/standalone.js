/* Website checks: library.json songs, embed mode, embed.js, and the one-file build.
   Needs Playwright. Builds dist/sur.html first: `node tests/standalone.js` */
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
execFileSync(process.execPath, [path.join(root, 'tools/build-standalone.js')], { stdio: 'inherit' });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const LIB = { songs: [{ id: 'site-test-song', title: 'Site <img src=x onerror=window.pwned=1> Song', artist: 'Test Band', category: 'other', key: 'G', chordpro: '[G] [C] | [D] [G]' }] };
let serveLib = false;
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/library.json' && serveLib) { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify(LIB)); }
  if (u.pathname === '/host.html') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(`<!doctype html><title>host</title><h1>My site</h1><script src="/embed.js" data-song="resham-firiri" data-height="600"></script>`); }
  const f = path.join(root, decodeURIComponent(u.pathname).replace(/\/$/, '/index.html'));
  if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
(async () => {
  await new Promise(r => server.listen(0, r));
  const origin = `http://localhost:${server.address().port}`;
  const b = await chromium.launch();
  let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.error('FAIL', m); } else console.log('ok  ', m); };
  const page = async () => {
    const ctx = await b.newContext({ serviceWorkers: 'block' }); const p = await ctx.newPage(); p.errs = []; p.external = [];
    p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => m.type() === 'error' && p.errs.push(m.text()));
    p.on('request', r => { if (!/^(http:\/\/localhost|file:|data:|blob:)/.test(r.url())) p.external.push(r.url()); });
    return p;
  };
  const clean = (p, what) => { ok(!p.errs.length, what + ': no console errors' + (p.errs.length ? ': ' + p.errs.join(' | ') : '')); ok(!p.external.length, what + ': no third-party requests' + (p.external.length ? ': ' + p.external.join(' ') : '')); };

  // 1. the shipped (empty) library.json loads quietly; a site library adds songs, escaped
  let p = await page();
  await p.goto(origin + '/index.html#library'); await p.waitForTimeout(500);
  ok(/Your songbook/.test(await p.innerText('#app')), 'library renders with the shipped library.json');
  clean(p, 'plain site');
  serveLib = true; p = await page();
  await p.goto(origin + '/index.html#library'); await p.waitForTimeout(600);
  ok(/Site <img src=x onerror=window.pwned=1> Song/.test(await p.innerText('#app')), 'library.json songs appear in the songbook, as text');
  ok(!(await p.evaluate(() => window.pwned)), 'library.json content is escaped');
  await p.goto(origin + '/index.html#song-site-test-song'); await p.waitForTimeout(400);
  ok(/Test Band/.test(await p.innerText('#app')), 'deep link to a library.json song');
  ok(!(await p.$('#del')), 'website songs cannot be deleted by visitors');
  serveLib = false;

  // 2. ?embed and ?song=
  p = await page();
  await p.goto(origin + '/index.html?embed=1&song=bardali'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.body.classList.contains('embed')), 'embed mode is on');
  ok(await p.isVisible('.nav a.full'), 'embed shows the Full app link');
  ok(/Bardali|बर्दली|बार्दली/i.test(await p.innerText('#app')) || p.url().includes('#song-bardali'), '?song= opens the song');
  p = await page();
  await p.goto(origin + '/index.html'); await p.waitForTimeout(300);
  ok(!(await p.isVisible('.nav a.full')), 'no embed bar on the normal site');

  // 3. embed.js on a host page
  p = await page();
  await p.goto(origin + '/host.html'); await p.waitForTimeout(1200);
  const fr = p.frames().find(f => f.url().includes('embed=1'));
  ok(!!fr, 'embed.js inserts the app frame');
  ok(fr && /रेशम फिरिरी/.test(await fr.innerText('#app')), 'embedded frame opens data-song');
  ok((await p.evaluate(() => document.querySelector('iframe').offsetHeight)) >= 590, 'embed honours data-height');
  clean(p, 'embed.js');

  // 4. one-file build, from disk and hosted
  for (const url of ['file://' + path.join(root, 'dist/sur.html') + '#song-wonderwall', origin + '/dist/sur.html#song-wonderwall']) {
    p = await page();
    await p.goto(url); await p.waitForTimeout(600);
    ok(/Wonderwall/.test(await p.innerText('#app')), 'sur.html renders a song (' + url.split(':')[0] + ')');
    ok(await p.evaluate(async () => (await document.fonts.load('700 16px Mukta', 'रेशम')).length > 0), 'sur.html has the Mukta font inlined');
    await p.goto(url.replace(/#.*/, '#learn')); await p.waitForTimeout(300);
    ok((await p.innerText('#app')).length > 50, 'sur.html Learn page renders');
    clean(p, 'sur.html ' + url.split(':')[0]);
  }
  await b.close(); server.close();
  console.log(fails ? `${fails} website check(s) failed` : 'Website checks passed');
  process.exit(fails ? 1 : 0);
})();
