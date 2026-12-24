// Asks the browser to keep a copy of the games (see sw.js). Pages can listen: 'hollow-offline' says 'saving', 'ready', 'later' or 'new'.
{
const here = document.currentScript.src, tell = s => { window.hollowOffline = s; dispatchEvent(new CustomEvent('hollow-offline', { detail: s })); };
if ('serviceWorker' in navigator && !window.claude && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  const sw = navigator.serviceWorker, had = !!sw.controller; if (had) tell('ready');
  sw.addEventListener('controllerchange', () => tell(had ? 'new' : 'ready'));
  addEventListener('load', async () => { try { const r = await sw.register(new URL('sw.js', here), { updateViaCache: 'none' }); if (r.active) { if (!had) tell('ready'); } else { tell('saving'); const w = r.installing || r.waiting; if (w) w.addEventListener('statechange', () => { if (w.state === 'redundant') tell('later'); }); }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); // asks the phone not to clear the saves
  } catch { if (!had) tell('later'); } });
}
}
