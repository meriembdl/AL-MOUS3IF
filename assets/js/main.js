// Keep multi-page navigation predictable: native links, no scripted page swaps.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('pageshow', () => { window.scrollTo(0, 0); });

document.addEventListener('DOMContentLoaded', async () => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  toggle?.addEventListener('click', () => { const open = nav.classList.toggle('is-open'); toggle.setAttribute('aria-expanded', String(open)); });
  document.querySelectorAll('.main-nav a').forEach(a => { if (a.dataset.page === document.body.dataset.page) a.classList.add('active'); });
  const year = document.getElementById('year'); if (year) year.textContent = new Date().getFullYear();
  const copy = await SiteData.get('data/site-content.json', null);
  if (copy) {
    document.querySelectorAll('[data-copy]').forEach(el => {
      const path = el.dataset.copy.split('.'); let value = copy; for (const key of path) value = value?.[key];
      if (typeof value === 'string') el.textContent = value;
    });
    document.querySelectorAll('[data-placeholder]').forEach(el => {
      const path = el.dataset.placeholder.split('.'); let value = copy; for (const key of path) value = value?.[key];
      if (typeof value === 'string') el.placeholder = value;
    });
  }
  const home = await SiteData.get('data/homepage.json', null);
  if (home) {
    document.querySelectorAll('[data-content]').forEach(el => {
      const path = el.dataset.content.split('.'); let value = home; for (const key of path) value = value?.[key];
      if (typeof value === 'string') el.textContent = value;
    });
    const objectives = document.getElementById('objectives-list');
    if (objectives && Array.isArray(home.objectives) && home.objectives.length) objectives.innerHTML = home.objectives.map((item, i) => `<article class="objective-card"><span>${String(i+1).padStart(2,'0')}</span><h3>${escapeHTML(item)}</h3><p>خطوة نحو مجتمع أكثر وعيًا واستعدادًا.</p></article>`).join('');
    const managerName = document.getElementById('manager-name');
    const managerRole = document.getElementById('manager-role');
    const managerImage = document.getElementById('manager-image');
    if (home.manager) {
      if (managerName && home.manager.name) managerName.textContent = home.manager.name;
      if (managerRole && home.manager.role) managerRole.textContent = home.manager.role;
      if (managerImage && home.manager.image) { managerImage.innerHTML = `<img src="${escapeHTML(imageURL(home.manager.image))}" alt="${escapeHTML(home.manager.name || 'مدير المشروع')}">`; managerImage.querySelector('img').addEventListener('error', e => e.target.remove()); }
    }
  }
  if (document.body.dataset.page === 'project') loadMembers();
  if (document.body.dataset.page === 'courses') loadCourses();
  if (document.body.dataset.page === 'contact') loadContacts();
});
function escapeHTML(value='') { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
// Resolve CMS image paths. The CMS stores "/uploads/x.jpg", but the files live in "public/uploads/"
// on this static site, so map it to a relative, URL-encoded path (handles spaces/special characters).
function imageURL(path='') {
  let p = String(path).trim();
  if (!p || /^(https?:)?\/\/|^data:/i.test(p)) return p;
  p = p.replace(/^\.?\/+/, '');
  if (p.startsWith('uploads/')) p = 'public/' + p;
  return p.split('/').map(part => encodeURIComponent((() => { try { return decodeURIComponent(part); } catch { return part; } })())).join('/');
}
// If an image fails to load, swap it for the placeholder instead of showing broken alt text.
function imageFallback(img, placeholderClass='member-placeholder') {
  const el = document.createElement('div'); el.className = placeholderClass; el.textContent = '✚'; img.replaceWith(el);
}
async function loadMembers() {
  const grid = document.getElementById('members-grid'); const members = await SiteData.get('data/members.json', []);
  if (!Array.isArray(members) || !members.length) { grid.innerHTML = '<div class="empty-state">سيتم الإعلان عن أعضاء المشروع قريبًا.</div>'; return; }
  grid.innerHTML = members.map(m => `<article class="member-card">${m.image ? `<img src="${escapeHTML(imageURL(m.image))}" alt="${escapeHTML(m.name)}" loading="lazy">` : '<div class="member-placeholder">✚</div>'}<h3>${escapeHTML(m.name)}</h3><p>${escapeHTML(m.role || '')}</p></article>`).join('');
  grid.querySelectorAll('.member-card img').forEach(img => img.addEventListener('error', () => imageFallback(img)));
}

async function loadCourses() {
  const grid = document.getElementById('courses-grid');
  const courses = await SiteData.get('data/courses.json', []);

  if (!Array.isArray(courses) || !courses.length) {
    const copy = await SiteData.get('data/site-content.json', {});
    const msg = copy?.courses?.emptyMessage ||
      'ستُعلن الدورات ومواعيد التسجيل قريبًا بإذن الله.';

    grid.innerHTML = `<div class="empty-state">${escapeHTML(msg)}</div>`;
    return;
  }

  grid.innerHTML = courses.map(c => {
    // Accept only valid HTTP or HTTPS links.
    let safeLink = '';

    try {
      const url = new URL(String(c.link || '').trim());

      if (url.protocol === 'https:' || url.protocol === 'http:') {
        safeLink = url.href;
      }
    } catch {
      safeLink = '';
    }

    // Show the button only when a valid link exists.
    const linkButton = safeLink
      ? `<a class="course-action"
            href="${escapeHTML(safeLink)}"
            target="_blank"
            rel="noopener noreferrer">
            اضغط هنا للتسجيل
         </a>`
      : '';

    return `
      <article class="course-card">
        <span class="course-symbol">◇</span>

        <h3>${escapeHTML(c.name)}</h3>

        <p>${escapeHTML(c.description || '')}</p>

        ${(Array.isArray(c.information) ? c.information : [])
          .map(x => `
            <div class="course-info">
              <b>${escapeHTML(x.title || '')}</b>
              <p>${escapeHTML(x.content || '')}</p>
            </div>
          `).join('')}

        ${linkButton}
      </article>
    `;
  }).join('');
}
async function loadContacts() {
  const box = document.getElementById('contact-list');
  if (!box) return;

  const data = await SiteData.get('data/settings.json', {});
  const kinds = [
    ['email', 'البريد الإلكتروني', '<i class="fa-solid fa-envelope"></i>', value => `mailto:${value}`],
    ['phone', 'الهاتف', '<i class="fa-solid fa-phone"></i>', value => `tel:${value}`],
    ['facebook', 'Facebook', '<i class="fa-brands fa-facebook-f"></i>', value => value],
    ['instagram', 'Instagram', '<i class="fa-brands fa-instagram"></i>', value => value],
    ['tiktok', 'TikTok', '<i class="fa-brands fa-tiktok"></i>', value => value]
  ];
  const socialPlatforms = ['facebook', 'instagram', 'tiktok'];

  const cards = kinds.flatMap(([key, label, icon, makeHref]) => {
    const values = Array.isArray(data[key]) ? data[key] : [];

    return values.filter(Boolean).map(value => {
      const isSocial = socialPlatforms.includes(key);
      // Keep the real URL as the destination, but never display it to visitors.
      const visibleText = isSocial
        ? (key === 'facebook' ? 'زيارة صفحتنا الرسمية' : `تابعونا على ${label}`)
        : value;
      const externalLinkAttributes = isSocial
        ? 'target="_blank" rel="noopener noreferrer"'
        : '';

      return `<a class="contact-card" href="${escapeHTML(makeHref(value))}" ${externalLinkAttributes}>
        <span class="contact-icon">${icon}</span>
        <span><small>${escapeHTML(label)}</small><b>${escapeHTML(visibleText)}</b></span>
        <span class="arrow" aria-hidden="true">←</span>
      </a>`;
    });
  });

  box.innerHTML = cards.length
    ? cards.join('')
    : '<div class="empty-state">سيتم إضافة وسائل التواصل الرسمية قريبًا.</div>';
}
