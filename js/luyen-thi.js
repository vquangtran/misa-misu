// Làm bài thử của một môn thi: bộ câu hỏi ôn tập (data/on-tap/*.json) gắn với lịch thi bằng trường quiz ("<file>/<môn>", ví dụ "hk1-lop4/tv-doc").
// Mỗi bộ có các phần (một bài đọc, một chủ đề); mỗi câu là trắc nghiệm (c: các lựa chọn, đáp án đúng ghi đầu tiên, app tự xáo; có n thì n lựa chọn đầu
// đều đúng, con chọn hết các ý đúng rồi bấm Kiểm tra), câu gõ đáp số
// (dap: các đáp án được chấp nhận, so sau khi bỏ dấu cách, dấu chấm), hoặc câu tự luyện (loai: noi | viet | lam, mau: gợi ý) con tự đánh giá.
// Làm xong một lượt thì kết quả ghi vào lịch thi (thu: [{ d, p, n, of }], 20 lần gần nhất) để bố mẹ xem ở tab Thi. Con làm được trên máy của con.
import { esc, key, norm, parse, dm, today, toast, confetti } from './chung.js';
import { put, S, UI } from './du-lieu.js';
import { barCount } from './giao-dien.js';
import { openModal, setModalDirty } from './form.js';

// ---------- bộ câu hỏi ----------
const banks = {};
// Trường quiz của lịch thi: "<file>/<môn>". Chỉ nhận chữ thường, số và gạch ngang để không đọc file nào khác ngoài data/on-tap/.
export const quizRef = e => { const m = /^([a-z0-9-]+)\/([a-z0-9-]+)$/.exec(e?.quiz || ''); return m ? { file: m[1], sub: m[2] } : null; };
async function loadBank(file) {
  if (!banks[file]) banks[file] = fetch(`data/on-tap/${file}.json`, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null);
  const b = await banks[file]; if (!b) delete banks[file];
  return b;
}
const isSelf = q => !!q.loai;
const SELF_LBL = { noi: 'Luyện nói, đọc', viet: 'Luyện viết', lam: 'Thực hành' };
// Câu trả lời gõ vào: bỏ dấu cách, dấu chấm, viết thường.
const plain = v => norm(v).replace(/[\s.]/g, '');
function shuffle(a) { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; }

// ---------- nút ở tab Thi, màn Hôm nay ----------
// Lần làm thử gần nhất của một lịch thi.
export const quizLast = e => (Array.isArray(e?.thu) ? e.thu : []).filter(t => t && t.d && Number(t.of) > 0).slice(-1)[0] || null;
const whenTxt = dk => dk === key(today()) ? 'hôm nay' : dm(parse(dk));
export function quizBtn(e, cls = 'btn quiet sm') {
  if (!quizRef(e)) return '';
  const t = quizLast(e);
  return `<div class="quiz-go"><button class="${cls}" data-act="quiz-open" data-id="${esc(e.id)}">✍️ Làm bài thử</button>${t ? `<span class="s">Lần gần nhất: ${t.n}/${t.of} · ${esc(t.p || '')} · ${whenTxt(t.d)}</span>` : ''}</div>`;
}

// ---------- màn làm bài ----------
// UI.quiz: { id: lịch thi, file, sub, part: số thứ tự phần (-1: trộn ngẫu nhiên), qs: các câu của lượt này, i: câu đang làm, ans: câu trả lời của từng câu }.
export async function quizOpen(id) {
  const e = S.events[id], ref = quizRef(e); if (!ref) return;
  const bank = await loadBank(ref.file), sub = bank?.mon?.[ref.sub];
  if (!sub) return toast('Chưa tải được câu hỏi. Kiểm tra mạng rồi thử lại nhé.');
  UI.quiz = { id, ...ref, sub };
  quizHome();
}
const parts = () => UI.quiz?.sub?.phan || [];
const mixable = () => parts().filter(p => !p.doc).flatMap(p => p.cau.filter(q => !isSelf(q)));
function draw(html, keep) { openModal(`<h2>${esc(UI.quiz.sub.ten)}</h2><div class="quiz">${html}</div><div class="foot"><button class="btn quiet" data-act="close">Đóng</button></div>`, false, keep); setModalDirty(false); }

function quizHome() {
  const e = S.events[UI.quiz.id], ps = parts(), mix = mixable().length;
  const done = p => (Array.isArray(e?.thu) ? e.thu : []).filter(t => t.p === p.ten).slice(-1)[0];
  const row = (i, ic, t, sub) => `<button class="item nav" data-act="quiz-part" data-i="${i}"><span class="ico">${ic}</span><span class="txt"><span class="t">${esc(t)}</span><span class="s">${sub}</span></span></button>`;
  draw(`<p class="quiz-intro">Chọn một phần để làm. Làm sai thì xem lời giải rồi làm lại câu sai.</p>
    <div class="list menu">${mix > 10 ? row(-1, '🎲', 'Trộn ngẫu nhiên 10 câu', 'Câu trắc nghiệm và tính toán của mọi phần') : ''}
    ${ps.map((p, i) => { const t = done(p), self = p.cau.every(isSelf);
      return row(i, p.doc ? '📄' : self ? (p.cau[0].loai === 'viet' ? '✏️' : p.cau[0].loai === 'lam' ? '🖱️' : '🗣️') : '📝', p.ten,
        `${p.cau.length} ${self ? 'đề' : 'câu'}${p.sgk ? ` · ${esc(p.sgk)}` : ''}${t ? ` · lần trước ${t.n}/${t.of}` : ''}`); }).join('')}</div>`);
}

function startRound(qs, part) {
  // Mỗi câu trắc nghiệm: xáo lựa chọn, nhớ vị trí đáp án đúng (đáp án đúng là c[0] trong file).
  UI.quiz.part = part;
  UI.quiz.qs = qs.map(q => q.c ? { ...q, opts: shuffle(q.c.map((t, k) => ({ t, ok: k < (q.n || 1) }))) } : { ...q });
  UI.quiz.i = 0; UI.quiz.ans = [];
  quizStep();
}
const partName = () => UI.quiz.part >= 0 ? parts()[UI.quiz.part]?.ten || '' : 'Trộn ngẫu nhiên';

function quizStep(keep) {
  const z = UI.quiz, q = z.qs[z.i], a = z.ans[z.i], n = z.qs.length, doc = z.part >= 0 ? parts()[z.part]?.doc : '';
  const head = `<div class="quiz-top"><span class="num">Câu ${z.i + 1}/${n}</span><span class="s">${esc(partName())}</span></div>${barCount(z.i + (a ? 1 : 0), n)}`;
  const passage = doc ? `<details class="quiz-doc" ${z.i === 0 || !a ? 'open' : ''}><summary>Bài đọc</summary>${doc.split('\n').map(x => `<p>${esc(x)}</p>`).join('')}</details>` : '';
  const why = q.g ? `<p class="quiz-why">💡 ${esc(q.g)}</p>` : '';
  const next = `<button class="btn primary quiz-next" data-act="quiz-next">${z.i + 1 < n ? 'Câu tiếp' : 'Xem kết quả'}</button>`;
  let body;
  if (q.opts && q.n) {
    // Chọn nhiều ý đúng: bấm để chọn, bỏ chọn; Kiểm tra thì tô xanh các ý đúng, tô đỏ ý chọn sai.
    const sel = a ? a.sel : z.sel || [];
    body = `<p class="s">Chọn tất cả các ý đúng (có ${q.n} ý đúng).</p><div class="quiz-opts">${q.opts.map((o, k) => `<button class="quiz-opt ${a ? (o.ok ? 'ok' : sel.includes(k) ? 'bad' : '') : sel.includes(k) ? 'on' : ''}" data-act="quiz-pick" data-k="${k}" aria-pressed="${sel.includes(k)}" ${a ? 'disabled' : ''}>${sel.includes(k) ? '☑' : '☐'} ${esc(o.t)}</button>`).join('')}</div>`
      + (a ? `<p class="quiz-res ${a.ok ? 'ok' : 'bad'}">${a.ok ? 'Đúng rồi! 🎉' : 'Chưa đúng. Các ý đúng được tô xanh.'}</p>${why}${next}` : '<button class="btn primary" data-act="quiz-check">Kiểm tra</button>');
  } else if (q.opts) {
    body = `<div class="quiz-opts">${q.opts.map((o, k) => `<button class="quiz-opt ${a ? (o.ok ? 'ok' : a.k === k ? 'bad' : '') : ''}" data-act="quiz-pick" data-k="${k}" ${a ? 'disabled' : ''}>${esc(o.t)}</button>`).join('')}</div>`
      + (a ? `<p class="quiz-res ${a.ok ? 'ok' : 'bad'}">${a.ok ? 'Đúng rồi! 🎉' : 'Chưa đúng. Đáp án đúng được tô xanh.'}</p>${why}${next}` : '');
  } else if (q.dap) {
    body = `<div class="qa-row quiz-in"><input id="quiz-in" class="input num" inputmode="${q.dap.every(x => /^\d+$/.test(x)) ? 'numeric' : 'text'}" autocomplete="off" enterkeyhint="done" placeholder="Gõ đáp số" value="${esc(a?.v || '')}" ${a ? 'disabled' : ''} aria-label="Đáp số">
      ${a ? '' : '<button class="btn primary" data-act="quiz-check">Kiểm tra</button>'}</div>`
      + (a ? `<p class="quiz-res ${a.ok ? 'ok' : 'bad'}">${a.ok ? 'Đúng rồi! 🎉' : `Chưa đúng. Đáp số: ${esc(q.g || q.dap[0])}`}</p>${a.ok ? why : ''}${next}` : '');
  } else {
    body = `<p class="s">${SELF_LBL[q.loai] || 'Tự luyện'}: làm xong thì xem gợi ý và tự chấm.</p>`
      + (z.show || a ? `<div class="quiz-mau"><div class="sb-l">Gợi ý</div>${String(q.mau || '').split('\n').map(x => `<p>${esc(x)}</p>`).join('')}</div>` : '<button class="btn quiet" data-act="quiz-hint">Xem gợi ý</button>')
      + (a ? next : z.show ? '<div class="row quiz-self"><button class="btn go" data-act="quiz-self" data-v="1">Mình làm được</button><button class="btn quiet" data-act="quiz-self" data-v="0">Cần luyện thêm</button></div>' : '');
  }
  draw(`${head}${passage}<div class="quiz-q">${esc(q.h)}</div>${body}`, keep);
  if (q.dap && !a) document.getElementById('quiz-in')?.focus();
}

function quizEnd() {
  const z = UI.quiz, n = z.qs.length, right = z.ans.filter(a => a?.ok).length, self = z.qs.every(isSelf);
  const wrong = z.qs.map((q, i) => ({ q, a: z.ans[i] })).filter(x => !x.a?.ok);
  // Ghi kết quả vào lịch thi (bố mẹ xem ở tab Thi). Giữ 20 lần gần nhất.
  const e = S.events[z.id];
  if (e) put('events', z.id, { ...e, thu: [...(Array.isArray(e.thu) ? e.thu : []), { d: key(today()), p: partName(), n: right, of: n }].slice(-20) });
  if (right === n) confetti();
  const pct = right / n, stars = pct === 1 ? '🌟🌟🌟' : pct >= .8 ? '⭐⭐⭐' : pct >= .5 ? '⭐⭐' : '⭐';
  const ans = q => q.opts ? q.opts.filter(o => o.ok).map(o => o.t).join('; ') : q.dap ? (q.g || q.dap[0]) : '';
  draw(`<div class="quiz-score"><div class="big num">${right}/${n}</div><div>${stars}</div><p>${self ? `Đã làm được ${right} trên ${n} đề.` : right === n ? 'Đúng hết! Giỏi quá!' : `Đúng ${right} câu, sai ${n - right} câu.`}</p></div>
    ${wrong.length && !self ? `<div class="sb-f"><div class="sb-l">Xem lại câu sai</div>${wrong.map(({ q }) => `<div class="quiz-wrong"><div>${esc(q.h)}</div><div class="s">Đáp án: <b>${esc(ans(q))}</b></div></div>`).join('')}</div>` : ''}
    <div class="row quiz-end">${wrong.length ? `<button class="btn primary" data-act="quiz-retry">${self ? 'Luyện lại phần chưa được' : 'Làm lại câu sai'}</button>` : ''}<button class="btn quiet" data-act="quiz-home">Chọn phần khác</button></div>`);
}

// ---------- nút bấm (gọi từ thao-tac.js) ----------
export function quizAct(a, b) {
  if (a === 'quiz-open') return quizOpen(b.dataset.id);
  const z = UI.quiz; if (!z?.sub) return;
  if (a === 'quiz-home') return quizHome();
  if (a === 'quiz-part') {
    const i = Number(b.dataset.i);
    if (i < 0) return startRound(shuffle(mixable()).slice(0, 10), -1);
    const p = parts()[i]; if (!p) return;
    // Bài đọc và đề của cô (giu) giữ thứ tự câu hỏi; phần khác xáo thứ tự câu.
    return startRound(p.doc || p.giu || p.cau.every(isSelf) ? p.cau : shuffle(p.cau), i);
  }
  const q = z.qs?.[z.i]; if (!q) return;
  z.show = a === 'quiz-hint' ? true : z.show;
  if (a === 'quiz-hint') return quizStep(true);
  if (a === 'quiz-pick' && q.n && !z.ans[z.i]) { const k = Number(b.dataset.k), sel = z.sel || []; z.sel = sel.includes(k) ? sel.filter(x => x !== k) : [...sel, k]; return quizStep(true); }
  if (a === 'quiz-check' && q.n && !z.ans[z.i]) {
    const sel = z.sel || []; if (!sel.length) return toast('Chọn ít nhất một ý nhé.');
    z.ans[z.i] = { sel, ok: q.opts.every((o, k) => o.ok === sel.includes(k)) }; return quizStep(true);
  }
  if (a === 'quiz-pick' && q.opts && !z.ans[z.i]) { const k = Number(b.dataset.k); z.ans[z.i] = { k, ok: !!q.opts[k]?.ok }; return quizStep(true); }
  if (a === 'quiz-check' && q.dap && !z.ans[z.i]) {
    const v = document.getElementById('quiz-in')?.value || ''; if (!v.trim()) return toast('Gõ đáp số trước nhé.');
    z.ans[z.i] = { v, ok: q.dap.some(x => plain(x) === plain(v)) }; return quizStep(true);
  }
  if (a === 'quiz-self' && isSelf(q)) { z.ans[z.i] = { ok: b.dataset.v === '1' }; return quizStep(true); }
  if (a === 'quiz-next') { z.show = false; z.sel = []; if (z.i + 1 < z.qs.length) { z.i++; return quizStep(); } return quizEnd(); }
  if (a === 'quiz-retry') { const again = z.qs.filter((x, i) => !z.ans[i]?.ok).map(x => (({ opts, ...r }) => r)(x)); return startRound(shuffle(again), z.part); }
}
