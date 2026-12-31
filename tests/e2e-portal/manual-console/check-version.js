// Which portal build is this page running? Paste in DevTools on any CaseFlow page.
(async () => {
  const loaded = [...document.scripts].map(s => s.src).filter(s => /index-.*\.js/.test(s)).map(s => s.split('/').pop());
  const fresh = await (await fetch('/?v=' + Date.now(), { cache: 'no-store', credentials: 'same-origin' })).text();
  const served = (fresh.match(/index-[\w-]+\.js/g) || []);
  const newJs = await fetch('/index-D9RJa9MJ.js', { cache: 'no-store', credentials: 'same-origin' });
  console.table([
    { check: 'Script running in this page', value: loaded.join(', ') || 'none', ok: loaded.includes('index-D9RJa9MJ.js') },
    { check: 'Script referenced by a fresh copy of the page', value: served.join(', ') || 'none', ok: served.includes('index-D9RJa9MJ.js') },
    { check: 'New script reachable', value: String(newJs.status), ok: newJs.ok },
  ]);
})();
