document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('cases-grid'); if (!grid) return;
  // 1) data/case-index.json lists the case files (rebuilt automatically by GitHub Actions).
  const paths = await SiteData.get('data/case-index.json', null);
  const indexFailed = !Array.isArray(paths);
  // 2) load every listed case file; skip files that are missing or not valid case objects.
  let cases = await Promise.all((indexFailed ? [] : paths).map(p => SiteData.get(`data/cases/${p}`, null)));
  cases = cases.filter(c => c && typeof c === 'object' && !Array.isArray(c) && c.name);
  cases.forEach((c, i) => { if (!Number.isFinite(Number(c.number))) c.number = Number((String(c.id||'').match(/\d+/)||[i+1])[0]); }); const search = document.getElementById('case-search'); const sort = document.getElementById('case-sort'); const count = document.getElementById('case-count'); const pagination = document.getElementById('case-pagination');
  let page = 1; const perPage = 6;
  function render() {
    const q = search.value.trim().toLowerCase(); let filtered = cases.filter(c => [c.name, ...(c.signs||[])].join(' ').toLowerCase().includes(q));
    if (sort.value === 'desc') filtered.sort((a,b)=>b.number-a.number); else if (sort.value === 'name') filtered.sort((a,b)=>a.name.localeCompare(b.name,'ar')); else filtered.sort((a,b)=>a.number-b.number);
    const pages = Math.max(1,Math.ceil(filtered.length/perPage)); page = Math.min(page,pages); count.textContent = `${filtered.length} حالة إسعافية`;
    const shown = filtered.slice((page-1)*perPage,page*perPage);
    grid.innerHTML = shown.length ? shown.map(c => `<article class="case-card"><div class="case-card-top"><span class="case-number">الحالة ${c.number}</span><span class="case-plus">✚</span></div><h2>${esc(c.name)}</h2><div class="case-section"><h3>العلامات</h3><ul>${(c.signs||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div class="case-section"><h3>كيف نتدخل؟</h3><ol>${(c.intervention||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div><div class="case-warning"><b>تجنّب</b><ul>${(c.precautions||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></article>`).join('') : `<div class="empty-state">${indexFailed ? 'تعذّر تحميل مكتبة الحالات حاليًا. يرجى إعادة المحاولة لاحقًا.' : (cases.length ? 'لم نعثر على حالات تطابق بحثك.' : 'لا توجد حالات منشورة بعد.')}</div>`;
    pagination.innerHTML = pages > 1 ? `<button ${page===1?'disabled':''} data-page="${page-1}">السابق</button><span>${page} / ${pages}</span><button ${page===pages?'disabled':''} data-page="${page+1}">التالي</button>` : '';
  }
  function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  search.addEventListener('input',()=>{page=1;render()}); sort.addEventListener('change',()=>{page=1;render()}); pagination.addEventListener('click',e=>{const b=e.target.closest('button[data-page]');if(b){page=Number(b.dataset.page);render();window.scrollTo({top:grid.offsetTop-100,behavior:'smooth'});}}); render();
});
