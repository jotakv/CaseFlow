// TC-02 — paste in DevTools on the portal in a private window, NOT signed in.
// Checks that the Web API returns no requests or resolutions without a session. Prints only statuses and counts.
(async () => {
  const out = [];
  for (const path of ['al_requests?$select=al_requestid', 'al_resolutions?$select=al_resolutionid']) {
    const r = await fetch('/_api/' + path, { credentials: 'same-origin', headers: { Accept: 'application/json' } });
    let n = 0; try { n = (await r.json()).value?.length ?? 0 } catch {}
    out.push({ id: 'TC-02', what: 'Anonymous GET ' + path.split('?')[0], expected: '401/403, 0 rows', got: `${r.status}, ${n} rows`,
      result: [401, 403].includes(r.status) && n === 0 ? 'PASS' : 'FAIL' });
  }
  console.log('Signed in:', !!window.Microsoft?.Dynamic365?.Portal?.User?.userName, '(must be false)');
  console.table(out);
})();
