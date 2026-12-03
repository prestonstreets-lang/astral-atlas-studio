// Each visitor's workspace belongs to this site and browser.
(() => {
  const entries = window.ATLAS.projects;
  const key = 'astral-public-studio.v1.' + new URL('./', location.href).pathname;
  let available = true;
  let work = {};
  try { work = JSON.parse(localStorage.getItem(key) || '{}') || {}; }
  catch { available = false; }
  window.AtlasStore = {
    all: () => entries.map(p => ({...p, work: work[p.id] || {}})),
    get available() { return available; },
    update(id, patch) {
      if (!entries.some(p => p.id === id)) throw Error('Unknown project');
      work[id] = patch.work;
      try { localStorage.setItem(key, JSON.stringify(work)); }
      catch { available = false; }
      window.dispatchEvent(new Event('atlas:change'));
    }
  };
  window.addEventListener('storage', e => {
    if (e.key !== key && e.key !== null) return;
    try { work = JSON.parse(localStorage.getItem(key) || '{}') || {}; }
    catch { return; }
    window.dispatchEvent(new Event('atlas:change'));
  });
})();
