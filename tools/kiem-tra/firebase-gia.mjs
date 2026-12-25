// Firebase giả cho bộ kiểm tra: thay ba file SDK app tải từ www.gstatic.com bằng bản chạy ngay trong trang, giữ dữ liệu trong bộ nhớ.
// Nhờ vậy đường chạy bằng Firebase của app (màn mở đầu, mã gia đình, ?gd=, &con=, sổ học trên Firestore) được kiểm tra mà không
// gửi gì ra ngoài. Dữ liệu ban đầu đặt ở window.__FS_GIA__ = { 'families/<mã>/<nhóm>/<id>': {...} }.
// Chỉ có những hàm js/store.js dùng. Ghi xong thì báo cho các nơi đang nghe ở lượt sau (như Firestore thật, không báo ngay).

export const FAKE_CONFIG = 'export const firebaseConfig = { apiKey: "gia", authDomain: "gia.invalid", projectId: "gia", appId: "gia", localhost: true };\n';

export const FAKE_APP = 'export function initializeApp(config) { return { config }; }\n';

export const FAKE_AUTH = 'export function getAuth(app) { return { app }; }\nexport async function signInAnonymously() { return { user: { uid: "gia" } }; }\n';

export const FAKE_FIRESTORE = `
// Dữ liệu giữ trong sessionStorage của tab: tải lại trang vẫn còn, như Firestore thật.
const KEY = '__fs_gia__';
const revive = (k, x) => x && x.__bytes ? Bytes.fromArray(x.__bytes) : x;
const clone = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v, (k, x) => x && x.__bytes ? { __bytes: x.__bytes } : x), revive);
let saved = null; try { saved = sessionStorage.getItem(KEY); } catch (e) {}
const docs = new Map(Object.entries(saved ? JSON.parse(saved) : window.__FS_GIA__ || {}));
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(Object.fromEntries(docs), (k, x) => x && x.__bytes ? { __bytes: x.__bytes } : x)); } catch (e) {} };
window.__fsGiaDump = () => JSON.stringify(Object.fromEntries([...docs].sort((a, b) => a[0] < b[0] ? -1 : 1)), (k, x) => x && x.__bytes ? { __bytes: x.__bytes } : x);
const subs = new Set();
const isObj = v => v && typeof v === 'object' && !Array.isArray(v) && !v.__bytes;
const BO = '__bo_truong__';
export const deleteField = () => BO;
// Ghi gộp như Firestore thật: đối tượng thì gộp từng trường, riêng đối tượng rỗng {} thì thay hẳn cái đang có.
function merge(a, b) { const out = isObj(a) ? { ...a } : {}; for (const [k, v] of Object.entries(b)) if (v === BO) delete out[k]; else out[k] = isObj(v) && Object.keys(v).length ? merge(out[k], v) : v; return out; }
function snap(path) {
  const pre = path + '/', list = [];
  for (const [k, v] of docs) if (k.startsWith(pre) && !k.slice(pre.length).includes('/')) list.push({ id: k.slice(pre.length), data: () => clone(v) });
  list.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  return { docs: list, metadata: { fromCache: false, hasPendingWrites: false } };
}
let queued = new Set(), scheduled = false;
function changed(path) {
  save();
  queued.add(path.slice(0, path.lastIndexOf('/')));
  if (scheduled) return; scheduled = true;
  setTimeout(() => { scheduled = false; const q = queued; queued = new Set(); for (const s of [...subs]) if (q.has(s.path)) s.next(snap(s.path)); }, 0);
}
export const persistentMultipleTabManager = () => ({});
export const persistentLocalCache = o => o;
export const initializeFirestore = () => ({ db: 'gia' });
export const getFirestore = () => ({ db: 'gia' });
export const collection = (db, ...p) => ({ path: p.join('/') });
export const doc = (db, ...p) => ({ path: p.join('/') });
export function onSnapshot(ref, opt, next) { const s = { path: ref.path, next }; subs.add(s); setTimeout(() => subs.has(s) && next(snap(ref.path)), 0); return () => subs.delete(s); }
// Dữ liệu Firestore thật không nhận (__soat ở chay.mjs) thì hỏng ngay ở lệnh ghi, trước khi gửi đi, như SDK thật.
const soat = (ref, data) => { const e = window.__soat ? window.__soat(data, ref.path) : ''; if (e) throw new Error('Ghi sai kiểu dữ liệu: ' + e); };
export function setDoc(ref, data, o) { soat(ref, data); return ghi(ref, data, o); }
// Trang đang đóng thì lệnh ghi, lệnh xoá không kịp gửi lên máy chủ, như SDK thật.
let dong = false; addEventListener('pagehide', () => { dong = true; });
async function ghi(ref, data, o) { if (dong) return new Promise(() => {}); docs.set(ref.path, o && o.merge ? merge(docs.get(ref.path), clone(data)) : clone(data)); changed(ref.path); }
export async function deleteDoc(ref) { if (dong) return new Promise(() => {}); docs.delete(ref.path); changed(ref.path); }
export async function getDoc(ref) { const v = docs.get(ref.path); return { exists: () => v !== undefined, data: () => clone(v) }; }
export function writeBatch() { const ops = []; return { set: (ref, v, o) => { soat(ref, v); ops.push(() => ghi(ref, v, o)); }, delete: ref => ops.push(() => deleteDoc(ref)), commit: async () => { for (const f of ops) f(); } }; }
export const Bytes = { fromArray: a => ({ __bytes: a, toUint8Array() { return Uint8Array.from(this.__bytes); } }), fromUint8Array: u => Bytes.fromArray(Array.from(u)) };
`;

// Dữ liệu ban đầu của Firestore giả từ các nhóm dữ liệu của một nhà ({ kids: {...}, chores: {...}, ... }).
export function firestoreFromData(data, family) {
  const out = {};
  for (const [col, items] of Object.entries(data)) for (const [id, v] of Object.entries(items || {})) out[`families/${family}/${col}/${id}`] = v;
  return out;
}
// Dữ liệu ban đầu của Firestore giả từ localStorage của điểm xuất phát: nhánh gia đình và nhánh sổ học của từng lớp.
export function firestoreFromLs(ls, family) {
  const out = {}, main = JSON.parse(ls['be-cham-ngoan-v1'] || '{}');
  for (const [col, items] of Object.entries(main)) for (const [id, v] of Object.entries(items || {})) out[`families/${family}/${col}/${id}`] = v;
  const CLASS = { info: 'kids', sessions: 'events', tasks: 'tasks' };
  for (const [k, v] of Object.entries(ls)) {
    const m = /^misa-misu-so:(lop-.+)$/.exec(k); if (!m) continue;
    const d = JSON.parse(v);
    for (const [col, fcol] of Object.entries(CLASS)) for (const [id, x] of Object.entries(d[col] || {})) out[`families/${m[1]}/${fcol}/${id}`] = x;
  }
  return out;
}

// Firebase giả có lỗi (vẫn chạy trong trang, không gửi gì ra ngoài). giaLoi(ctx, kiểu): từ lần tải trang sau, Firebase giả chạy kiểu đó; bỏ trống thì về bình thường.
// cham: không bao giờ trả dữ liệu về, ghi vẫn được; cache: chỉ có bản lưu tạm; quyen-doc, quyen-ghi, het-han-muc, loi-ghi: bị từ chối đọc hay ghi;
// tai: không tải được SDK (mất mạng lúc mở app); an-danh: Firebase chưa bật đăng nhập ẩn danh.
const thay = (s, a, b) => { if (!s.includes(a)) throw new Error('không thấy đoạn cần thay: ' + a); return s.replace(a, b); };
// Bị từ chối ghi: như Firestore thật, nơi đang nghe được báo lại dữ liệu cũ, rồi lời hứa của lệnh ghi mới báo lỗi. Cả lô (writeBatch) hỏng cùng lúc. window.__ghiHong đếm số lần ghi hỏng.
const loiGhi = code => s => { const nem = ` window.__ghiHong = (window.__ghiHong || 0) + 1; changed(ref.path); throw Object.assign(new Error('gia'), { code: '${code}' });`;
  return [['async function ghi(ref, data, o) {', nem], ['export async function deleteDoc(ref) {', nem], ['commit: async () => {', ' await Promise.all(ops.map(f => f()));']].reduce((s, [a, them]) => thay(s, a, a + them), s); };
export const KIEU_LOI = {
  cham: s => thay(s, 'setTimeout(() => subs.has(s) && next(snap(ref.path)), 0);', ''),
  cache: s => thay(s, 'metadata: { fromCache: false,', 'metadata: { fromCache: true,'),
  'quyen-ghi': loiGhi('permission-denied'), 'het-han-muc': loiGhi('resource-exhausted'), 'loi-ghi': loiGhi('unavailable'),
  'quyen-doc': s => thay(s, 'export function onSnapshot(ref, opt, next) { const s = { path: ref.path, next }; subs.add(s); setTimeout(() => subs.has(s) && next(snap(ref.path)), 0);', `export function onSnapshot(ref, opt, next, err) { const s = { path: ref.path, next }; setTimeout(() => err(Object.assign(new Error('gia'), { code: 'permission-denied' })), 0);`),
};
export async function giaLoi(ctx, kieu = '') {
  const chuaBat = `export function getAuth(app) { return { app }; }\nexport async function signInAnonymously() { throw Object.assign(new Error('gia'), { code: 'auth/operation-not-allowed' }); }\n`;
  const sdk = { 'firebase-app.js': FAKE_APP, 'firebase-auth.js': kieu === 'an-danh' ? chuaBat : FAKE_AUTH, 'firebase-firestore.js': KIEU_LOI[kieu] ? KIEU_LOI[kieu](FAKE_FIRESTORE) : FAKE_FIRESTORE };
  if (kieu && !KIEU_LOI[kieu] && !['tai', 'an-danh'].includes(kieu)) throw new Error('không có kiểu lỗi ' + kieu);
  for (const [ten, body] of Object.entries(sdk)) await ctx.route('https://www.gstatic.com/firebasejs/**/' + ten, r => kieu === 'tai' ? r.abort()
    : r.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', headers: { 'Access-Control-Allow-Origin': '*' }, body }));
}
