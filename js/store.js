// Nơi lưu dữ liệu. Có 2 kiểu, cùng một giao diện:
//   - localStore: lưu trong trình duyệt của máy đang dùng (không đồng bộ).
//   - firebaseStore: lưu trên Cloud Firestore, đồng bộ giữa các máy cùng "mã gia đình".
//
// Dữ liệu gồm 12 nhóm (collection, xem COLS bên dưới), mỗi nhóm là { id: object }:
//   kids     các con        { name, avatar, birthday, weekBonus (đồng), wbLog: [{ from, amount, prev }] các lần đổi mức thưởng tuần, tint, order, since,
//                             dayBonus (đồng, thưởng mỗi ngày đủ việc), dayFrom: thứ Hai của tuần bắt đầu thưởng theo ngày, dbLog: như wbLog, tableVer: bản bảng mẫu đã xem }
//   chores   việc nhà       { name, icon, money (đồng), kind: must (money = 0 là Việc phải làm, quyết định thưởng ngày đủ việc hoặc thưởng đủ tuần; money > 0 là Việc được thưởng) | extra (Việc làm thêm) | fun (Việc thích làm),
//                             kids: [kidId], days: [0..6], order, since: ngày thêm việc, weeklyFrom: thứ Hai của tuần việc bắt đầu là Việc phải làm, claim: ai làm trước thì tính, cùng làm thì chia đều tiền;
//                             các trường khác xem phần việc nhà trong du-lieu.js }
//   rewards  mục giá        { name, icon, kind: merit|penalty|fee|gift (merit: thành tích học tập ở trường và ở lớp học thêm, con tự báo, bố duyệt), price (đồng; fee là đồng mỗi 30 phút), all: mất hết tiền, week: mất tiền cả tuần (tiền việc nhà và tiền thưởng từ thứ Hai tới lúc phạt),
//                             again (đồng): mức phạt từ lần thứ hai trong cùng tuần; mỗi lần phạt ghi ledger.rid = mã mục để đếm }
//   done     việc đã xong   id = "YYYY-MM-DD", { [kidId]: { [choreId]: số tiền nhận được (0 = chưa),
//                             [choreId + '~s']: các mục con đã tick (mặt nạ bit), [choreId + '~r']: { what, pages } con đã đọc gì, bao nhiêu trang,
//                             '~need': ["<mã việc>|c3/2", …] việc phải làm của con hôm đó, chốt lại khi sang ngày mới để sau này sửa việc, đổi lịch không làm đổi tiền của ngày cũ (xem lockPast trong du-lieu.js) } }
//   ledger   sổ tài khoản   { kid, amount (đồng), kind: bonus|penalty|fee|spend|reward, note, icon, at, skip: ngày được miễn việc, wipe: thứ Hai của tuần bị phạt mất tiền thưởng,
//                             khoản fee: rid = mã mục phí, mins = số phút mua; by: mã của con nếu con tự mua thời gian ở tab Tài khoản của con, added: lúc bố mẹ bấm Đã thêm (đã thêm thời gian trên máy cho con),
//                             pending: true = thành tích con báo đang chờ bố duyệt (amount = 0, số tiền sẽ cộng ở ask); duyệt xong thì amount = ask, có okAt;
//                             free: true = việc tự do con báo đã làm (không có trong lịch), chờ duyệt như thành tích, bố đổi được số tiền khi duyệt }
//   paid     những thứ thêm vào sau, để không phải dán lại Rules (tên nhóm là của một tính năng đã bỏ: tiền tiêu vặt đã trả theo tuần). Phân biệt bằng id:
//            "caidat": cài đặt của gia đình; "lop-<mã>": sổ học của cô; "xin-<mã>": điều con đang xin; "viec-cu": { [choreId]: { name, icon, money, kind } } tên của việc đã xoá, để ngày cũ và lịch sử vẫn gọi đúng tên.
//            Cài đặt "caidat": { pin: mã PIN bố mẹ đã băm, pinMa: mã khôi phục đã băm (dùng khi quên mã PIN), chot: ngày đầu tiên nhà dùng cách chốt việc phải làm (các ngày trước đó giữ cách tính cũ),
//                             khongMau: [mã mục của bảng mẫu mà nhà không cần, app không mời thêm lại], còn lại là cờ của các bước chỉ chạy một lần (mot-lan.js), ví dụ merit: 1 = đã thêm sẵn các mục thành tích, hw: 1 = đã thêm sẵn hai việc BTVN và mục phạt Thiếu BTVN, bottle: 1 = đã gắn "(mai đi học)" cho mục con tráng bình nước,
//                             nodone: 1 = đã bỏ mục con "Việc ngày hôm nay đã hoàn thành" }. Có PIN thì mỗi máy phải chọn là máy của bố mẹ hay của một con.
//   Dữ liệu cũ tính bằng sao (chores.stars, rewards.cost, ledger.delta, done < 100) được quy đổi 1 sao = 5.000đ.
//   timetables thời khoá biểu  id = kidId, { cls, year, days: [1..6], lunch, rows: [{ s, e, d: { [thứ]: môn } }] }
//   lessons  học thêm       { kid, day: 0..6, s: "HH:MM", e: "HH:MM", name, at, home, go, back, hw: tối hôm trước có cần chuẩn bị không (không ghi thì app đoán theo tên môn: thể thao, năng khiếu thì không) }
//   stays    các con ở đâu  id = thứ "0".."6", { day, night }
//   tasks    bài tập        { kid, title, kind: bt|on|da, subj, due, notes, steps: [{ t, done }], done, doneAt, by: mã của con nếu con tự thêm từ màn của con }
//   goals    mục tiêu tiết kiệm { kid, name, icon, price (đồng), order, done, doneAt, lid: mã khoản chi trong ledger lúc mua }
//   events   mốc năm học    { name, icon, kind: exam|holiday|meeting|event, from, to, kids: [] = cả nhà, off: nghỉ gì (holiday: school | lessons | both) }
//            Mốc kind exam là lịch thi (tab Thi), luôn của một con (kids có đúng một con), có thêm { subj: môn thi (không có = cả đợt), content: nội dung ôn tập, plan: [{ t, d: ngày ôn, done }] kế hoạch ôn tập,
//            quiz: bộ câu hỏi làm thử "<file>/<môn>" trong data/on-tap/, thu: [{ d, p: phần, n: số câu đúng, of: số câu }] các lần làm thử (luyen-thi.js) }
//   Sổ học của cô: danh sách lớp của nhà nằm trong nhóm `paid`, id "lop-<mã>": { lop: 1, kid, name (môn), book (tên sổ, trống = "Nhật ký học <môn>"), dur (7 số phút theo thứ, CN = 0), hwPen ({ mã bài: 1 } đã trừ tiền Thiếu BTVN), teacher, code (mã lớp), at,
//            fee, feeOn, feeBy, feeOff, feeLog (học phí, xem so-hoc.js), hwFrom: bài cô giao có hạn trước ngày này là bài cũ, không nhắc con }.
//   Cài đặt `caidat` có thêm so: 1 = đã tạo sẵn sổ học cho các cô của nhà; book: 1 = đã đổi tên sổ Tiếng Việt của Su; dur: 1 = đã ghi thời lượng theo thứ cho sổ đó.
//   Việc thích làm con xin thêm, xin sửa (chờ bố duyệt) cũng nằm trong nhóm `paid`, id "xin-<mã>": { xin: 'fun', kid, chore (mã việc xin sửa; không có = xin thêm), name, icon, minutes, slot, days, at }.
//   Việc làm thêm con xin thêm (chờ bố duyệt) cũng vậy: { xin: 'extra', kid, name, icon, money (đồng mỗi lần con muốn được), days, at }; duyệt xong thành chores kind 'extra' của riêng con đó.
//   Việc ngày cũ con quên đóng dấu, xin bố duyệt: id "xin-t-<ngày>-<mã con>-<mã việc>", { xin: 'tick', kid, chore, d: "YYYY-MM-DD", at, read: { what, pages } }; duyệt xong là đóng dấu việc đó cho ngày d.
//   Nội dung sổ (buổi học, bài cô giao, file đính kèm) nằm ở một nhánh riêng cho từng lớp, xem classStore ở cuối file.

import { firebaseConfig as config } from './config.js';

export const COLS = ['kids', 'chores', 'rewards', 'done', 'ledger', 'paid', 'timetables', 'lessons', 'stays', 'events', 'tasks', 'goals'];
// Mở app ở localhost hay một địa chỉ trong mạng nhà là đang chạy thử mã: lưu trên trình duyệt, không đọc và ghi vào dữ liệu thật của gia đình.
// Muốn thử cả đường Firebase ở localhost thì thêm localhost: true vào cấu hình (bộ kiểm tra làm vậy với Firestore giả).
const THU = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\])|\.local$/;
export const firebaseConfig = config && (config.localhost || !THU.test(location.hostname)) ? config : null;
const FIREBASE_VERSION = '10.12.2';
const FB = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/`;

const empty = () => Object.fromEntries(COLS.map(c => [c, {}]));
// Ghi nhiều mục một lần (many ở hai kiểu lưu): [{ col, id, data, merge }]. data null là xoá cả mục, merge là gộp vào mục đang có (giữ những trường
// không nhắc tới), trong đó trường nào mang giá trị XOA thì bỏ trường đó đi.
export const XOA = Object.freeze({ xoa: 1 });
const isMap = v => !!v && typeof v === 'object' && !Array.isArray(v);
// Gộp b vào a như setDoc(…, { merge: true }) của Firestore: đối tượng lồng nhau thì gộp từng trường, mảng và giá trị đơn thì thay hẳn.
const deep = (a, b) => { const o = { ...(isMap(a) ? a : {}) }; for (const [k, v] of Object.entries(b)) if (v === XOA) delete o[k]; else o[k] = isMap(v) ? deep(o[k], v) : v; return o; };
export const applyOps = (S, ops) => { for (const { col, id, data, merge } of ops) if (data === null) delete S[col][id]; else S[col][id] = merge ? deep(S[col][id], data) : data; };
// Các mục cần ghi để dữ liệu về như trước khi ghi ops (nút Hoàn tác). Gọi trước khi ghi. Mục ghi kiểu gộp thì chỉ trả lại đúng những trường đã đụng tới,
// không đè lên thứ máy khác vừa ghi vào cùng mục đó.
const nguoc = (a, b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, !isMap(a) || !(k in a) ? XOA : v !== XOA && isMap(v) && isMap(a[k]) ? nguoc(a[k], v) : a[k]]));
export function undoOps(S, ops) {
  const T = Object.fromEntries(Object.entries(S).map(([c, m]) => [c, { ...m }])), out = [];
  for (const o of ops) {
    const cur = T[o.col][o.id];
    out.unshift(cur === undefined ? { col: o.col, id: o.id, data: null } : o.merge && o.data ? { col: o.col, id: o.id, data: nguoc(cur, o.data), merge: true } : { col: o.col, id: o.id, data: cur });
    applyOps(T, [o]);
  }
  return out;
}

export function localStore(onData) {
  const KEY = 'be-cham-ngoan-v1';
  const S = empty();
  try {
    const j = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (j) COLS.forEach(c => (S[c] = j[c] || {}));
  } catch (e) { /* bỏ qua dữ liệu hỏng */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const changed = () => { save(); onData(S, { fromCache: false }); };
  return {
    kind: 'local',
    start() { onData(S, { fromCache: false }); },
    async put(col, id, data) { S[col][id] = data; changed(); },
    async del(col, id) { delete S[col][id]; changed(); },
    async setDone(date, kid, chore, val) {
      const day = (S.done[date] = S.done[date] || {});
      (day[kid] = day[kid] || {})[chore] = val;
      changed();
    },
    async many(ops) { applyOps(S, ops); changed(); },
  };
}

// Firebase chỉ mở một lần, dùng chung cho nhánh của gia đình và các nhánh sổ học của cô.
let fbReady = null;
function fb(config) {
  fbReady = fbReady || (async () => {
    const [{ initializeApp }, auth, fs] = await Promise.all([
      import(FB + 'firebase-app.js'),
      import(FB + 'firebase-auth.js'),
      import(FB + 'firebase-firestore.js'),
    ]);
    const app = initializeApp(config);
    await auth.signInAnonymously(auth.getAuth(app));
    let db;
    try {
      db = fs.initializeFirestore(app, {
        localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }),
      });
    } catch (e) {
      db = fs.getFirestore(app);
    }
    return { fs, db };
  })();
  fbReady.catch(() => { fbReady = null; });
  return fbReady;
}

export async function firebaseStore(config, family, onData, onStatus) {
  const { fs, db } = await fb(config);

  const base = ['families', family];
  const S = empty();
  const got = new Set();
  const cached = new Set();
  const bad = new Set();   // các nhóm không đọc được

  return {
    kind: 'firebase',
    // Có nhóm không đọc được (ví dụ Rules cũ): dữ liệu trong máy đang thiếu, những việc cần đủ dữ liệu mới đúng (lockPast, autoAdds) thì không làm.
    get broken() { return bad.size > 0; },
    start() {
      for (const col of COLS) {
        fs.onSnapshot(
          fs.collection(db, ...base, col),
          { includeMetadataChanges: true },
          snap => {
            S[col] = Object.fromEntries(snap.docs.map(d => [d.id, d.data()]));
            got.add(col);
            snap.metadata.fromCache ? cached.add(col) : cached.delete(col);
            if (got.size === COLS.length) onData(S, { fromCache: cached.size > 0, noKids: bad.has('kids') });
          },
          err => {
            // Một nhóm lỗi (ví dụ Rules cũ chưa có nhóm mới) thì vẫn mở các nhóm còn lại. noKids: không đọc được cả nhóm các con, chưa thể mở app.
            bad.add(col); got.add(col);
            if (got.size === COLS.length) onData(S, { fromCache: cached.size > 0, noKids: bad.has('kids') });
            onStatus && onStatus(col, err);
          },
        );
      }
    },
    // Ghi gì cũng áp luôn vào S để đọc lại được ngay (số dư sau khi ghi, lần ghi thứ hai dựa trên lần ghi trước), không phải chờ Firestore báo về.
    // Firestore báo về thì S lại lấy theo đó; ghi không được thì Firestore cũng tự báo lại dữ liệu cũ.
    put(col, id, data) { applyOps(S, [{ col, id, data }]); return fs.setDoc(fs.doc(db, ...base, col, id), data); },
    del(col, id) { applyOps(S, [{ col, id, data: null }]); return fs.deleteDoc(fs.doc(db, ...base, col, id)); },
    setDone(date, kid, chore, val) {
      const data = { [kid]: { [chore]: val } }; applyOps(S, [{ col: 'done', id: date, data, merge: true }]);
      return fs.setDoc(fs.doc(db, ...base, 'done', date), data, { merge: true });
    },
    // Mỗi lô tối đa 400 mục (Firestore cho 500). Không chờ lô trước xong mới gửi lô sau: lúc mất mạng thì mọi lô đều đã nằm trong bộ nhớ
    // của máy, có mạng lại là gửi hết.
    many(ops) {
      applyOps(S, ops);
      const jobs = [], bo = v => v === XOA ? fs.deleteField() : isMap(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, bo(x)])) : v;
      for (let i = 0; i < ops.length; i += 400) {
        const b = fs.writeBatch(db);
        for (const { col, id, data, merge } of ops.slice(i, i + 400)) {
          const ref = fs.doc(db, ...base, col, id);
          if (data === null) b.delete(ref); else if (merge) b.set(ref, bo(data), { merge: true }); else b.set(ref, data);
        }
        jobs.push(b.commit());
      }
      return Promise.all(jobs);
    },
  };
}

// ---------- sổ học của cô ----------
// Mỗi lớp (một cô, một con, một môn) là một nhánh riêng families/lop-<mã lớp>/..., tách khỏi nhánh của gia đình.
// Cô chỉ có mã lớp (trong link riêng của cô) nên chỉ đọc/ghi được sổ của lớp đó: không thấy việc nhà, tiền hay
// dữ liệu khác của gia đình. Máy của nhà biết mã lớp nên đọc được sổ và đưa buổi vừa học, bài cô giao vào tab Học thêm của con.
// Nhánh lớp dùng lại tên các nhóm đã có trong Rules, nên không phải dán lại Rules:
//   info     (lưu ở nhóm kids)    id "lop": { name (môn), teacher, student (tên con), days: [{ day, s, e }] lịch học thêm của môn này,
//                                 fee (đồng), feeBy: buoi|gio: học phí mỗi buổi hoặc mỗi giờ, để tính học phí theo số buổi đã dạy trong tháng;
//                                 feeOn: mức riêng cho buổi Online (0 = như buổi thường); feeOff: tạm ẩn cả phần học phí;
//                                 feeLog: các mức cũ, mỗi mức dùng đến hết một tháng; hwFrom: bài có hạn trước ngày này là bài cũ }
//                                 id "bank": { bank, number, holder, note } tài khoản nhận học phí, cô tự ghi và sửa
//                                 id "paid": { "YYYY-MM": { at, amount } } các tháng bố mẹ đã xác nhận chuyển khoản học phí
//                                 id "fixes": cờ của các bước sửa sổ chỉ chạy một lần (mot-lan.js)
//   sessions (lưu ở nhóm events)  buổi học { date, state: done|plan, mode: on|off, mins, topic, content, src, note (nhận xét), next (mục tiêu buổi sau),
//                                 links: [url], files: [{ id, n, name, type, size }], at }
//   tasks    (lưu ở nhóm tasks)   bài cô giao { title, notes, due, session (mã buổi), steps: [{ t, done }], links, files, at,
//                                 done, doneAt: con báo đã làm xong; sub, subAt: file con nộp; got, gotAt: cô đã nhận bài; score, review: điểm và nhận xét bài làm;
//                                 chk, chkBy: kết quả cô chấm khi ghi buổi sau (đủ, thiếu…) và mã buổi đó }
//   file đính kèm (nhóm paid)     cắt thành khúc, id "<mã file>_<i>": { d: Bytes }. Không nghe thay đổi, chỉ tải khi mở file.
const CLASS_COLS = { info: 'kids', sessions: 'events', tasks: 'tasks' };
const FILE_COL = 'paid';
// Một tài liệu Firestore tối đa 1 MiB: mỗi khúc 900 KB.
const CHUNK = 900 * 1024;
const emptyClass = () => Object.fromEntries(Object.keys(CLASS_COLS).map(c => [c, {}]));
const timeout = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Object.assign(new Error('timeout'), { code: 'timeout' })), ms))]);

export async function firebaseClass(config, code, onData, onStatus) {
  const { fs, db } = await fb(config);
  const base = ['families', code], names = Object.keys(CLASS_COLS);
  const D = emptyClass(), got = new Set(), cached = new Set(), subs = [];
  const ref = (col, id) => fs.doc(db, ...base, CLASS_COLS[col], id);
  const part = (id, i) => fs.doc(db, ...base, FILE_COL, id + '_' + i);
  const range = n => Array.from({ length: Math.max(1, Number(n) || 1) }, (_, i) => i);
  return {
    kind: 'firebase',
    start() {
      for (const col of names) {
        subs.push(fs.onSnapshot(
          fs.collection(db, ...base, CLASS_COLS[col]),
          { includeMetadataChanges: true },
          snap => {
            D[col] = Object.fromEntries(snap.docs.map(d => [d.id, d.data()]));
            got.add(col);
            snap.metadata.fromCache ? cached.add(col) : cached.delete(col);
            if (got.size === names.length) onData(D, { fromCache: cached.size > 0 });
          },
          err => {
            got.add(col);
            if (got.size === names.length) onData(D, { fromCache: true });
            onStatus && onStatus(err);
          },
        ));
      }
    },
    stop() { subs.splice(0).forEach(off => off()); },
    put: (col, id, data) => fs.setDoc(ref(col, id), data),
    // Chỉ ghi các trường được đưa vào, giữ nguyên phần còn lại: cô chấm bài và con tick xong không ghi đè lên nhau.
    patch: (col, id, data) => fs.setDoc(ref(col, id), data, { merge: true }),
    del: (col, id) => fs.deleteDoc(ref(col, id)),
    // Tải file lên từng khúc, trả về số khúc. Phải có mạng: mỗi khúc chờ máy chủ nhận xong.
    async putFile(id, u8, onProgress) {
      const n = Math.max(1, Math.ceil(u8.length / CHUNK));
      for (let i = 0; i < n; i++) {
        await timeout(fs.setDoc(part(id, i), { d: fs.Bytes.fromUint8Array(u8.subarray(i * CHUNK, (i + 1) * CHUNK)) }), 60000);
        onProgress && onProgress((i + 1) / n);
      }
      return n;
    },
    async getFile(id, n) {
      const docs = await timeout(Promise.all(range(n).map(i => fs.getDoc(part(id, i)))), 60000);
      if (docs.some(d => !d.exists())) throw Object.assign(new Error('missing'), { code: 'not-found' });
      return docs.map(d => d.data().d.toUint8Array());
    },
    delFile: (id, n) => Promise.all(range(n).map(i => fs.deleteDoc(part(id, i)))),
  };
}

// Sổ học lưu trên trình duyệt (khi app không bật Firebase): cô và nhà phải dùng chung một trình duyệt, chủ yếu để dùng thử.
// Tab khác của cùng trình duyệt ghi gì thì tab này nhận được qua sự kiện storage.
export function localClass(code, onData) {
  const KEY = 'misa-misu-so:' + code, fkey = id => 'misa-misu-tep:' + code + ':' + id;
  let D = emptyClass();
  const load = () => {
    D = emptyClass();
    try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j) for (const c of Object.keys(D)) D[c] = j[c] || {}; } catch (e) { /* bỏ qua dữ liệu hỏng */ }
  };
  const changed = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} onData(D, { fromCache: false }); };
  const onStorage = e => { if (e.key === KEY) { load(); onData(D, { fromCache: false }); } };
  return {
    kind: 'local',
    start() { load(); window.addEventListener('storage', onStorage); onData(D, { fromCache: false }); },
    stop() { window.removeEventListener('storage', onStorage); },
    async put(col, id, data) { load(); D[col][id] = data; changed(); },
    async patch(col, id, data) { load(); D[col][id] = { ...(D[col][id] || {}), ...data }; changed(); },
    async del(col, id) { load(); delete D[col][id]; changed(); },
    async putFile(id, u8, onProgress) {
      let s = '';
      for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
      try { localStorage.setItem(fkey(id), btoa(s)); } catch (e) { throw Object.assign(new Error('quota'), { code: 'resource-exhausted' }); }
      onProgress && onProgress(1);
      return 1;
    },
    async getFile(id) {
      const b = localStorage.getItem(fkey(id));
      if (b == null) throw Object.assign(new Error('missing'), { code: 'not-found' });
      return [Uint8Array.from(atob(b), ch => ch.charCodeAt(0))];
    },
    async delFile(id) { localStorage.removeItem(fkey(id)); },
  };
}
