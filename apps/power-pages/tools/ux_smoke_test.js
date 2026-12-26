const { chromium } = require('playwright');
// Usage: node ux_smoke_test.js <dir with patched index.html and assets> <screenshots dir>
// Runs the patched SPA in Chromium with a mocked portal user and delayed mocked Web API; fails on page errors.
const fs = require('fs'); const D = process.argv[2].replace(/\/?$/, '/'); const OUT = process.argv[3] || '.';
fs.mkdirSync(OUT, { recursive: true });
const delay = ms => new Promise(r => setTimeout(r, ms));
const reqs = Array.from({length: 4}, (_, i) => ({ al_requestid: `0000000${i}-0000-0000-0000-000000000000`, al_requestnumber: `CF-00${i+1}`, al_name: `Sample request ${i+1}`,
  '_al_requesttypeid_value@OData.Community.Display.V1.FormattedValue': 'Technical support', al_requeststatus: [120910000,120910001,120910003,120910010][i],
  al_submittedon: '2026-12-20T10:00:00Z', al_laststatuschangedon: '2026-12-25T09:30:00Z', al_description: 'Synthetic description.' }));
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = []; p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await p.addInitScript(() => { window.Microsoft = { Dynamic365: { Portal: { tenant: 't', User: { userName: 'applicant', firstName: 'Test', lastName: 'Applicant', contactId: '11111111-1111-1111-1111-111111111111' } } } }; });
  await p.route('**/*', async r => {
    const u = new URL(r.request().url());
    if (u.pathname === '/' || !u.pathname.startsWith('/_') && !u.pathname.startsWith('/assets/')) return r.fulfill({ body: fs.readFileSync(D + 'index.html'), contentType: 'text/html' });
    if (u.pathname.startsWith('/assets/')) { await delay(400); const f = u.pathname.slice(8); return r.fulfill({ body: fs.readFileSync(D + f), contentType: f.endsWith('.js') ? 'text/javascript' : 'text/css' }); }
    if (u.pathname === '/_layout/tokenhtml') return r.fulfill({ body: '<input name="__RequestVerificationToken" value="x">', contentType: 'text/html' });
    await delay(1500);
    if (r.request().method() === 'POST') return r.fulfill({ status: 204, headers: { 'OData-EntityId': `/_api/al_requests(${reqs[0].al_requestid})` } });
    if (u.pathname.startsWith('/_api/al_requesttypes')) return r.fulfill({ json: { value: [{ al_requesttypeid: '22222222-2222-2222-2222-222222222222', al_name: 'Technical support' }] } });
    if (/al_requests\(/.test(u.pathname)) return r.fulfill({ json: reqs[0] });
    return r.fulfill({ json: { value: reqs } });
  });
  const S = n => p.screenshot({ path: `${OUT}/${n}.png` });
  await p.goto('http://portal.test/'); await delay(150); await S('0_boot');
  await delay(900); await S('1_home');
  await p.click('nav a[href="/mis-solicitudes"]'); await delay(700); await S('2_list_loading');
  await delay(1600); await S('3_list');
  await p.click('nav a[href="/nueva-solicitud"]'); await delay(1800);
  await p.selectOption('#typeId', { index: 1 }); await p.fill('#subject', 'Synthetic subject'); await p.fill('#description', 'Synthetic description');
  await p.click('button[type=submit]'); await delay(500); await S('4_saving');
  await delay(2600); await S('5_detail');
  const spanish = /solicitud|sesión|Cargando|Guardar|Página/i.test(await p.innerText('body'));
  console.log('URL', p.url(), 'title', await p.title(), 'errors', JSON.stringify(errors), 'spanish', spanish);
  await b.close();
  if (errors.length || spanish) process.exit(1);
})();
