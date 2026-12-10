// Hàm phụ cho các script tái hiện của nhóm Tài khoản.
export * from '../thu.mjs';
export const so = m => m.page.evaluate(() => {
  const n = t => { const s = String(t || '').replace(/[^\d−\-]/g, '').replace('−', '-'); return s === '' || s === '-' ? 0 : Number(s); };
  const st = [...document.querySelectorAll('#app .stat2 .stat-n')].map(x => x.textContent.trim());
  const rows = [...document.querySelectorAll('#app .hist .item')].map(x => n(x.querySelector('.delta')?.textContent));
  return { dangCo: st[0], tuanNay: st[1], tongCacDongLichSuDangHien: rows.reduce((a, r) => a + r, 0), soDongDangHien: rows.length, nutXemThem: document.querySelector('#app [data-act="hist-all"]')?.textContent || '(không có)' };
});
export const toast = m => m.page.evaluate(() => { const t = document.getElementById('toast'); return t && !t.hidden ? t.innerText.trim().replace(/\n/g, ' | ') : ''; });
export const modal = m => m.page.evaluate(() => { const t = document.getElementById('modal'); return t && !t.hidden ? t.innerText.trim() : ''; });
export const lichSu = (m, k = 8) => m.page.evaluate(k => [...document.querySelectorAll('#app .hist .item')].slice(0, k).map(x => x.innerText.replace(/\n/g, ' | ')).join('\n'), k);
// Một đoạn chữ của màn, từ dòng có chữ a tới trước dòng có chữ b.
export const doan = async (m, a, b) => { const t = await m.chu(); const i = t.indexOf(a); if (i < 0) return '(không thấy "' + a + '")'; const j = b ? t.indexOf(b, i + a.length) : -1; return t.slice(i, j < 0 ? i + 600 : j).trim(); };
