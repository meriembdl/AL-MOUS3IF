document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('cases-grid'); if (!grid) return;
  // 1) data/case-index.json lists the case files (rebuilt automatically by GitHub Actions).
  const paths = await SiteData.get('data/case-index.json', null);
  const indexFailed = !Array.isArray(paths);
  // 2) load every listed case file; skip files that are missing or not valid case objects.
  let cases = await Promise.all((indexFailed ? [] : paths).map(p => SiteData.get(`data/cases/${p}`, null)));
  cases = cases.filter(c => c && typeof c === 'object' && !Array.isArray(c) && c.name);
  cases.forEach((c, i) => { if (!Number.isFinite(Number(c.number))) c.number = Number((String(c.id||'').match(/\d+/)||[i+1])[0]); }); const search = document.getElementById('case-search'); const sort = document.getElementById('case-sort'); const count = document.getElementById('case-count'); const pagination = document.getElementById('case-pagination');
  // Number shown to visitors: the editable `displayNumber` text if filled in, otherwise the internal `number`.
  const shown = c => (String(c.displayNumber ?? '').trim() || String(c.number));
  // Sorting uses the shown number when it is numeric, otherwise the internal number.
  const key = c => { const m = String(shown(c)).match(/\d+(\.\d+)?/); const n = m ? parseFloat(m[0]) : NaN; return Number.isFinite(n) ? n : Number(c.number); };
  const ICON = {
    cross:'<svg viewBox="0 0 24 24"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/></svg>',
    eye:'<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    hand:'<svg viewBox="0 0 24 24"><path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/></svg>',
    ban:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>'
  };
  let page = 1; const perPage = 6;
  function render() {
    const q = search.value.trim().toLowerCase(); let filtered = cases.filter(c => [c.name, shown(c), ...(c.signs||[])].join(' ').toLowerCase().includes(q));
    if (sort.value === 'desc') filtered.sort((a,b)=>key(b)-key(a)); else if (sort.value === 'name') filtered.sort((a,b)=>a.name.localeCompare(b.name,'ar')); else filtered.sort((a,b)=>key(a)-key(b));
    const pages = Math.max(1,Math.ceil(filtered.length/perPage)); page = Math.min(page,pages); count.textContent = `${filtered.length} حالة إسعافية`;
    const pageItems = filtered.slice((page-1)*perPage,page*perPage);
    grid.innerHTML = pageItems.length ? pageItems.map((c,i) => {
      const list = (arr, tag, cls='') => (arr||[]).length ? `<${tag}${cls?` class="${cls}"`:''}>${arr.map(x=>`<li>${esc(x)}</li>`).join('')}</${tag}>` : '';
      const signs = list(c.signs,'ul'), steps = list(c.intervention,'ol','case-steps'), avoid = list(c.precautions,'ul');
      return `<article class="case-card tone-${i%4}"><div class="case-tab"><span>الحالة</span><b>${esc(shown(c))}</b></div><div class="case-body"><div class="case-head"><span class="case-plus" aria-hidden="true">${ICON.cross}</span><h2>${esc(c.name)}</h2></div>`
        + (signs ? `<section class="case-section"><h3><span class="case-ico" aria-hidden="true">${ICON.eye}</span>العلامات</h3>${signs}</section>` : '')
        + (steps ? `<section class="case-section"><h3><span class="case-ico" aria-hidden="true">${ICON.hand}</span>كيف نتدخل؟</h3>${steps}</section>` : '')
        + (avoid ? `<div class="case-warning"><h3><span class="case-ico" aria-hidden="true">${ICON.ban}</span>تجنّب</h3>${avoid}</div>` : '')
        + `</div></article>`;
    }).join('') : `<div class="empty-state">${indexFailed ? 'تعذّر تحميل مكتبة الحالات حاليًا. يرجى إعادة المحاولة لاحقًا.' : (cases.length ? 'لم نعثر على حالات تطابق بحثك.' : 'لا توجد حالات منشورة بعد.')}</div>`;
    pagination.innerHTML = pages > 1 ? `<button ${page===1?'disabled':''} data-page="${page-1}">السابق</button><span>${page} / ${pages}</span><button ${page===pages?'disabled':''} data-page="${page+1}">التالي</button>` : '';
  }
  function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  search.addEventListener('input',()=>{page=1;render()}); sort.addEventListener('change',()=>{page=1;render()}); pagination.addEventListener('click',e=>{const b=e.target.closest('button[data-page]');if(b){page=Number(b.dataset.page);render();window.scrollTo({top:grid.offsetTop-100,behavior:'smooth'});}}); render();
});
