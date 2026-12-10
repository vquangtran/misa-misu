// Firestore giả có lỗi: thay file SDK giả bằng bản sửa (vẫn chạy trong trang, không gửi gì ra ngoài).
import { FAKE_FIRESTORE, FAKE_AUTH } from '../../../kiem-tra/firebase-gia.mjs';
const thay = (s, a, b) => { if (!s.includes(a)) throw new Error('không thấy đoạn cần thay: ' + a); return s.replace(a, b); };
const loiGhi = code => s => thay(thay(s, 'export async function setDoc(ref, data, o) {', `export async function setDoc(ref, data, o) { throw Object.assign(new Error('gia'), { code: '${code}' });`), 'export async function deleteDoc(ref) {', `export async function deleteDoc(ref) { throw Object.assign(new Error('gia'), { code: '${code}' });`);
export const KIEU = {
  cham: s => thay(s, 'setTimeout(() => subs.has(s) && next(snap(ref.path)), 0);', ''),
  cache: s => thay(s, 'metadata: { fromCache: false,', 'metadata: { fromCache: true,'),
  'quyen-ghi': loiGhi('permission-denied'), 'het-han-muc': loiGhi('resource-exhausted'), 'loi-ghi': loiGhi('unavailable'),
  'quyen-doc': s => thay(s, 'export function onSnapshot(ref, opt, next) { const s = { path: ref.path, next }; subs.add(s); setTimeout(() => subs.has(s) && next(snap(ref.path)), 0);', `export function onSnapshot(ref, opt, next, err) { const s = { path: ref.path, next }; setTimeout(() => err(Object.assign(new Error('gia'), { code: 'permission-denied' })), 0);`),
};
export async function giaLoi(ctx, kieu) {
  if (kieu === 'an-danh') return ctx.route('https://www.gstatic.com/firebasejs/**/firebase-auth.js', r => r.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', headers: { 'Access-Control-Allow-Origin': '*' }, body: `export function getAuth(app) { return { app }; }\nexport async function signInAnonymously() { throw Object.assign(new Error('gia'), { code: 'auth/operation-not-allowed' }); }\n` }));
  const body = KIEU[kieu](FAKE_FIRESTORE);
  await ctx.route('https://www.gstatic.com/firebasejs/**/firebase-firestore.js', r => r.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', headers: { 'Access-Control-Allow-Origin': '*' }, body }));
}
