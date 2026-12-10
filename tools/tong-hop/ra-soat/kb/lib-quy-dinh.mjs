// Hàm dùng chung cho các script tái hiện của nhóm Quy định.
export const toast = async m => ((await m.chu()).split('--- #toast ---')[1] || '').trim();
export const viec = async (m, ten) => { const e = Object.entries((await m.du()).chores).find(([, x]) => x.name === ten); return e ? { id: e[0], ...e[1] } : null; };
export const gia = async (m, ten) => { const e = Object.entries((await m.du()).rewards).find(([, x]) => x.name === ten); return e ? { id: e[0], ...e[1] } : null; };
export const congTac = (m, ids) => m.page.evaluate(ids => Object.fromEntries(ids.map(id => [id, document.querySelector('#' + id)?.checked])), ids);
export const moHetBuoi = async c => { for (let i = 0; i < 8; i++) if (!(await c.click('#app [data-act="slot-toggle"][aria-expanded="false"]', { optional: true }))) break; };
