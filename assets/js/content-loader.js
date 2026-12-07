const DATA = {
  async get(path, fallback) {
    try { const response = await fetch(path, { cache: 'no-cache' }); if (!response.ok) throw new Error(`HTTP ${response.status}`); return await response.json(); }
    catch (error) { console.warn(`Could not load ${path}`, error); return fallback; }
  },
  text(selector, value) { const el = document.querySelector(selector); if (el && value != null) el.textContent = value; }
};
window.SiteData = DATA;
