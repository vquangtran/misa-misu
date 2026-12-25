// Các cảnh kiểm tra kết quả: sau mỗi việc, số dư, dữ liệu, lời báo phải đúng như ghi ở đây (c.dung). Sai là lỗi ngay, không cần lần chạy trước để so.
// Cảnh ở canh.mjs đi qua mọi màn để so hình trước và sau khi sửa; cảnh ở đây giữ những điều không bao giờ được sai: tiền các ngày cũ, xoá rồi hoàn tác,
// sao lưu, mã PIN, mạng chậm, xoá cả con hay cả sổ. Sửa xong một lỗi thì thêm cảnh ở đây để lỗi đó không quay lại.
//
// c.dung(tên, f, phải là, tham số): f chạy trong trang, dùng đồ nghề T (xem DO_NGHE ở chay.mjs): T.so(con) số dư, T.du(nhóm, mã) dữ liệu, T.chu(sel) chữ trên màn,
// T.dem(sel) số chỗ khớp, T.bao() lời báo gần nhất, T.anh() mọi dữ liệu. c.lay(f, a): đọc giá trị để dùng tiếp. Số dư lúc đầu: Su 140.000đ, Sa -40.000đ.
import { webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { act, data, FAM, lopCode, MAIN, moDai, sua, X } from './canh.mjs';

const M = '#modal ';
const soDu = (c, ten, su, sa) => c.dung('số dư ' + ten, () => ({ su: T.so('k-su'), sa: T.so('k-sa') }), { su, sa });
const bao = (c, chu) => c.dung('lời báo', () => T.bao(), chu);
const coMuc = (c, ten, col, id, co) => c.dung(ten, ([col, id]) => !!T.du(col, id), co, [col, id]);
const anh = c => c.lay(() => T.anh());
// Bấm Hoàn tác trên lời báo; mọi dữ liệu phải y như trước (anh chụp trước khi làm).
async function hoanTac(c, truoc, label = 'bấm Hoàn tác') {
  await c.click('#toast button', { label });
  if (truoc) await c.dung('hoàn tác xong, mọi dữ liệu y như trước', t => T.lech(t), [], truoc);
}
// Nút xoá: bấm hai lần mới xoá.
async function bamHaiLan(c, sel, label) { await c.click(sel, { label: label + ': bấm lần 1' }); await c.click(sel, { label: label + ': bấm lần nữa' }); }
// Máy thử không có bộ nhớ tạm riêng cho từng trang: nhớ lại những gì app sao chép vào window.daChep. Gọi lại sau mỗi lần tải trang.
const ghiChep = c => c.eval(() => { window.daChep = []; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async t => { window.daChep.push(t); } } }); });
// Mã hoá như tools/ma-hoa.mjs, nhưng salt, iv cố định (n) để lần chạy nào cũng ra một kết quả, và ít vòng cho nhanh.
async function maHoa(json, pass, n) {
  const salt = new Uint8Array(16).fill(n), iv = new Uint8Array(12).fill(n), iter = 1000, b64 = u => Buffer.from(u).toString('base64');
  const base = await webcrypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  const key = await webcrypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  return JSON.stringify({ app: 'be-cham-ngoan', iter, salt: b64(salt), iv: b64(iv), ct: b64(new Uint8Array(await webcrypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(json))))) });
}
// Sổ Excel thử của cô Toán: 3 buổi đã học (6/10 bài đã nộp 8/10; 13/10 và 10/11 bài đã giao), 1 buổi kế hoạch 1/12.
const XLSX = { name: 'so-thu.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: readFileSync(new URL('./so-thu.xlsx', import.meta.url)) };
const TEP = c => c.lay(() => Object.keys(localStorage).filter(k => k.startsWith('misa-misu-tep:')).length);   // số file đang lưu trong các sổ
const ANH = n => ({ name: `trang${n}.png`, mimeType: 'image/png', buffer: PNG });   // ảnh bài làm con chụp
const CON = (ls, them = () => {}) => (pin => { const d = data(ls); d.paid.caidat = { ...d.paid.caidat, pin }; them(d, ls); ls[MAIN] = JSON.stringify(d); ls['be-cham-ngoan-role'] = JSON.stringify({ local: 'k-su' }); return ls; });   // máy của Su
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const file = (name, v, mimeType = 'application/json') => ({ name, mimeType, buffer: Buffer.from(typeof v === 'string' ? v : JSON.stringify(v)) });

export const CANH_DUNG = [
  // ---------- tiền các ngày đã qua đứng yên ----------
  // Sửa, xoá, đổi loại, thêm việc nhà, đổi mức thưởng: chỉ tính từ hôm nay. Tiền và chuỗi ngày của các ngày đã qua giữ nguyên, ngày cũ vẫn ghi đúng tên việc đã xoá.
  {
    ten: 'tien-ngay-cu',
    async chay(c) {
      await c.go('/#quy-dinh');
      await soDu(c, 'lúc đầu', 140000, -40000);
      const dau = await anh(c);
      await c.click(act('chore-form', { id: 'mau-gap-chan-don-giuong' }), { label: 'mở việc phải làm Gấp chăn' });
      await bamHaiLan(c, M + act('chore-del'), 'xoá Gấp chăn');
      await bao(c, 'Đã xoá việc.');
      await coMuc(c, 'việc đã xoá', 'chores', 'mau-gap-chan-don-giuong', false);
      await soDu(c, 'sau khi xoá một việc phải làm', 140000, -40000);
      await hoanTac(c, dau);
      await c.click(act('chore-form', { id: 'mau-thu-quan-ao' }), { label: 'mở việc được thưởng Thu quần áo' });
      await bamHaiLan(c, M + act('chore-del'), 'xoá Thu quần áo');
      await soDu(c, 'sau khi xoá một việc được thưởng con đã làm ba ngày', 140000, -40000);
      await c.hash('#tai-khoan');
      await c.dung('lịch sử còn tên việc đã xoá', () => T.chu('#app').includes('Thu quần áo'));
      // Việc phải làm đổi thành Việc được thưởng, và thêm một việc phải làm mới: chỉ tính từ hôm nay.
      await c.hash('#quy-dinh');
      await c.click(act('chore-form', { id: 'mau-danh-rang-rua-mat' }));
      await c.fill({ '#ckind': 'each', '#cmoney': '4000' }, 'đổi Đánh răng thành Việc được thưởng 4.000đ');
      await c.click(M + act('chore-save'));
      await soDu(c, 'sau khi đổi loại một việc', 140000, -40000);
      await c.click(act('page-add'));
      await c.click(M + act('chore-form', { kind: 'week' }));
      await c.fill({ '#cname': 'Tưới cây' });
      await c.click(M + act('chore-save'));
      await soDu(c, 'sau khi thêm một việc phải làm', 140000, -40000);
      // Đổi mức thưởng ngày đủ việc của Su.
      await c.hash('#gia-dinh');
      await c.click(act('kid-form', { id: 'k-su' }));
      await c.fill({ '#kdb': '50000' }, 'thưởng ngày đủ việc 50.000đ');
      await c.click(M + act('kid-save'));
      await soDu(c, 'sau khi đổi mức thưởng', 140000, -40000);
      await c.hash('#hom-nay');
      await c.dung('chuỗi ngày của Su vẫn là 3', () => T.L.streakOf('k-su'), 3);
      await c.reload('tải lại: tiền vẫn thế');
      await soDu(c, 'sau khi tải lại', 140000, -40000);
    },
  },

  // ---------- sao lưu ----------
  // Nhập bản sao lưu là gộp: xem trước đúng số dư sẽ có, chỉ thêm thứ đang thiếu, không đè mục nào trừ khi bố mẹ bật nhóm thay, không bao giờ lấy mã PIN; hoàn tác được.
  {
    ten: 'nhap-sao-luu',
    sua: sua((d) => { d.paid.caidat = { ...d.paid.caidat, tienThu: 1 }; }),
    async chay(c, { diem, pinHash }) {
      const D = data(diem.ls);
      D.ledger['l-cu'] = { kid: 'k-su', amount: 30000, kind: 'bonus', note: 'Bà ngoại cho', icon: '⭐', at: '2026-11-17T05:00:00.000Z' };
      D.ledger['l-cu2'] = { kid: 'k-sa', amount: -5000, kind: 'spend', note: 'Mua tẩy', icon: '', at: '2026-11-17T06:00:00.000Z' };
      D.ledger['l1'] = { ...D.ledger.l1, amount: 999000 };                      // mục đang có mà trong file khác: giữ bản đang dùng
      (D.done['2026-11-17']['k-su'])['mau-xep-bat-vao-may'] = 10000;            // một dấu nhà mình chưa có
      D.done['2026-11-22']['k-su']['mau-doc-sach-30-phut'] = 99000;             // dấu đang có mà khác tiền: giữ bản đang dùng
      D.chores['mau-lau-ban'] = { ...D.chores['mau-lau-ban'], money: 2500 };    // giá đang khác: chỉ thay khi bật nhóm Thay
      D.chores['viec-rieng'] = { name: 'Gấp tất', icon: '🧦', money: 1000, kids: ['k-su'], days: [0, 6], kind: 'must', slot: '', order: 90, since: '2026-11-16' };
      D.paid.caidat = { ...D.paid.caidat, pin: pinHash('9999'), pinMa: 'x' };
      const F = { app: 'be-cham-ngoan', version: 1, exportedAt: '2026-11-22T10:00:00.000Z', data: D };
      await c.go('/#gia-dinh');
      const dau = await anh(c);
      await c.files('#import-file', [file('hong.json', '{"kids":')], 'chọn một file hỏng');
      await bao(c, 'File này không phải bản sao lưu của Misa Misu.');
      await c.files('#import-file', [file('khac.json', { data: { x: 1 } })], 'chọn một file JSON khác');
      await bao(c, 'File này không phải bản sao lưu của Misa Misu.');
      await c.files('#import-file', [file('sao-luu.json', F)], 'chọn bản sao lưu: xem trước');
      await c.dung('xem trước chưa ghi gì', t => T.lech(t), [], dau);
      await c.dung('số dư sau khi nhập ghi trên form', () => T.chu('#modal .fv-val'), '140.000đ → 180.000đ | −40.000đ → −45.000đ');
      await c.dung('các nhóm có gì', () => [...document.querySelectorAll('#modal [data-im]')].map(x => x.dataset.im + (x.querySelector('input').checked ? '' : ' tắt')), ['chores', 'done', 'ledger', 'thay tắt']);
      await c.check('#im-ledger', false, 'tắt nhóm Sổ tài khoản');
      await c.dung('tắt sổ tài khoản thì chỉ còn dấu việc', () => T.chu('#modal .fv-val'), '140.000đ → 150.000đ | −40.000đ, giữ nguyên');
      await c.check('#im-ledger', true, 'bật lại Sổ tài khoản');
      await c.click(M + act('import-go'), { label: 'bấm Nhập' });
      await soDu(c, 'sau khi nhập', 180000, -45000);
      await coMuc(c, 'việc trong file được thêm', 'chores', 'viec-rieng', true);
      await c.dung('mục đang khác thì giữ bản đang dùng', () => [T.du('ledger', 'l1').amount, T.du('done', '2026-11-22')['k-su']['mau-doc-sach-30-phut'], T.du('chores', 'mau-lau-ban').money], [50000, 10000, 2000]);
      await c.dung('không lấy mã PIN trong file, cài đặt đang có còn nguyên', () => { const x = T.du('paid', 'caidat'); return [x.pin ?? null, x.pinMa ?? null, x.tienThu]; }, [null, null, 1]);
      await hoanTac(c, dau);
      await soDu(c, 'sau khi hoàn tác', 140000, -40000);
      // Bật nhóm Thay: giá việc theo file, mọi thứ khác như trên.
      await c.files('#import-file', [file('sao-luu.json', F)], 'chọn lại bản sao lưu');
      for (const g of ['chores', 'done', 'ledger']) await c.check('#im-' + g, false, 'tắt nhóm ' + g);
      await c.check('#im-thay', true, 'bật nhóm Thay mục đang khác');
      await c.click(M + act('import-go'), { label: 'chỉ nhập nhóm Thay' });
      await c.dung('giá việc đổi theo file, sổ tài khoản giữ nguyên', () => [T.du('chores', 'mau-lau-ban').money, T.du('ledger', 'l1').amount, !!T.du('ledger', 'l-cu')], [2500, 50000, false]);
      await soDu(c, 'đổi giá một việc thì tiền ngày cũ giữ nguyên', 140000, -40000);
      // Nhập đúng dữ liệu đang có thì không có gì để thêm.
      const nay = JSON.parse(await c.lay(() => JSON.stringify(T.L.S)));
      await c.files('#import-file', [file('hom-nay.json', { app: 'be-cham-ngoan', version: 1, exportedAt: '2026-11-23T10:00:00.000Z', data: nay })], 'chọn bản sao lưu vừa tải');
      await bao(c, 'Mọi thứ trong file nhà mình đều có rồi, không có gì để thêm.');
      await c.dung('không mở form nhập', () => document.getElementById('modal').hidden);
    },
  },
  // Xoá một con là xoá mọi thứ của con đó, con kia không đổi một đồng; hoàn tác thì về y như trước, kể cả sổ học của các cô. Nhập lại bản sao lưu cũng đưa con về.
  {
    ten: 'xoa-con',
    async chay(c) {
      await c.go('/#gia-dinh');
      const dau = await anh(c), F = { app: 'be-cham-ngoan', version: 1, exportedAt: '2026-11-23T10:00:00.000Z', data: JSON.parse(await c.lay(() => JSON.stringify(T.L.S))) };
      await c.click(act('kid-form', { id: 'k-sa' }));
      await c.click(M + act('kid-del'), { label: 'Xoá con: hiện những thứ sẽ mất' });
      await c.dung('chưa xoá gì', t => T.lech(t), [], dau);
      await c.click(M + act('kid-del-ok'), { label: 'bấm Xoá Sa' });
      await bao(c, 'Đã xoá Sa.');
      await c.dung('không còn gì của Sa', () => [JSON.stringify(T.L.S).includes('k-sa'), Object.keys(localStorage).filter(k => k.startsWith('misa-misu-so:') && Object.values(JSON.parse(localStorage.getItem(k))).some(x => Object.keys(x).length)).length], [false, 2]);
      await c.dung('Su không đổi', () => T.so('k-su'), 140000);
      await hoanTac(c, dau);
      await soDu(c, 'sau khi hoàn tác', 140000, -40000);
      await c.click(act('kid-form', { id: 'k-sa' }));
      await c.click(M + act('kid-del'));
      await c.click(M + act('kid-del-ok'), { label: 'xoá Sa lần nữa' });
      await c.reload('tải lại, nhà còn một con');
      await c.files('#import-file', [file('sao-luu.json', F)], 'nhập lại bản sao lưu có Sa');
      await c.dung('form mời thêm Sa', () => T.chu('#modal .fv-val'), '140.000đ, giữ nguyên | con mới, −40.000đ');
      await c.click(M + act('import-go'), { label: 'bấm Nhập' });
      await soDu(c, 'sau khi nhập lại Sa', 140000, -40000);
      await c.dung('việc nhà lại giao cho cả hai con', () => T.du('chores', 'mau-don-ban-hoc').kids.length, 2);
    },
  },
  // ---------- mã PIN, ảnh, lịch lưu sẵn ----------
  // Quên mã PIN: mã khôi phục hiện một lần lúc đặt mã; gõ đúng trên máy nào thì máy đó thành máy của bố mẹ rồi đặt mã mới. Dữ liệu chỉ lưu bản đã băm. Enter và Escape dùng được.
  {
    ten: 'ma-khoi-phuc',
    async chay(c, { pinHash }) {
      await c.go('/#gia-dinh');
      await ghiChep(c);
      const cai = await c.lay(() => Object.keys(T.du('paid', 'caidat')).sort());
      await c.click(act('pin-set'));
      await c.key('body', 'Escape', 'Escape đóng form');
      await c.dung('form đã đóng', () => document.getElementById('modal').hidden);
      await c.click(act('pin-set'));
      await c.fill({ '#pin': '12' });
      await c.click(M + act('pin-ok'));
      await bao(c, 'Mã PIN gồm 4 đến 8 chữ số.');
      await c.fill({ '#pin': '2468' });
      await c.key('#pin', 'Enter', 'Enter ở ô mã PIN: lưu rồi hiện mã khôi phục');
      const ma = await c.lay(() => document.querySelector('#modal [data-ma]').dataset.ma);
      await c.dung('mã khôi phục có 8 ký tự, không có chữ dễ nhầm', ma => /^[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/.test(ma), true, ma);
      await c.dung('chỉ lưu bản đã băm', ([ma, h]) => { const x = T.du('paid', 'caidat'); return [x.pin === h, JSON.stringify(T.L.S).includes(ma), /^[0-9a-f]{64}$/.test(x.pinMa)]; }, [true, false, true], [ma, pinHash('2468')]);
      await c.click(M + act('pin-ma-copy'));
      await bao(c, 'Đã sao chép mã khôi phục.');
      await c.dung('đã chép đúng mã', () => window.daChep, [ma]);
      await c.click(X);
      await c.click(act('role-kid', { kid: 'k-su' }));
      await c.click(M + act('role-kid-ok'), { label: 'máy này thành máy của Su' });
      await c.dung('máy của Su', () => T.L.deviceRole(), 'k-su');
      await c.click('#km ' + act('role-parent'));
      await c.fill({ '#pin': '1111' });
      await c.key('#pin', 'Enter', 'gõ sai mã PIN');
      await bao(c, 'Mã PIN chưa đúng.');
      await c.click(M + act('pin-lost'), { label: 'Quên mã PIN?' });
      await c.fill({ '#pinma': 'ABCD-EFGH' });
      await c.click(M + act('pin-ma-ok'));
      await bao(c, 'Mã khôi phục chưa đúng.');
      await c.dung('vẫn là máy của Su', () => T.L.deviceRole(), 'k-su');
      await c.fill({ '#pinma': ma.toLowerCase().replace('-', ' ') }, 'gõ đúng mã, chữ thường, không gạch nối');
      await c.key('#pinma', 'Enter', 'Enter ở ô mã khôi phục');
      await bao(c, 'Đúng mã rồi. Đặt mã PIN mới nhé.');
      await c.dung('thành máy của bố mẹ', () => T.L.deviceRole(), 'parent');
      await c.fill({ '#pin': '13579' });
      await c.click(M + act('pin-ok'), { label: 'đặt mã PIN mới' });
      await bao(c, 'Đã đổi mã PIN. Mã khôi phục vẫn dùng được.');
      await c.dung('mã PIN mới', h => T.du('paid', 'caidat').pin === h, true, pinHash('13579'));
      await c.click(act('pin-menu'));
      await bamHaiLan(c, M + act('pin-ma'), 'tạo mã khôi phục mới');
      await c.dung('mã mới khác mã cũ', ma => { const m = document.querySelector('#modal [data-ma]')?.dataset.ma; return !!m && m !== ma; }, true, ma);
      await c.click(X);
      await c.click(act('pin-menu'));
      await bamHaiLan(c, M + act('pin-clear'), 'bỏ mã PIN');
      await c.dung('mã PIN và mã khôi phục đã bỏ, các cài đặt khác còn nguyên', () => Object.keys(T.du('paid', 'caidat')).sort(), cai);
    },
  },
  // Nhà đặt mã PIN từ trước khi có mã khôi phục: Quên mã PIN thì chỉ cách khác, dòng Mã PIN nhắc là chưa có mã khôi phục.
  {
    ten: 'chua-co-ma-khoi-phuc',
    sua: (ls, { pinHash, PIN }) => { const d = data(ls); d.paid.caidat = { ...d.paid.caidat, pin: pinHash(PIN) }; ls[MAIN] = JSON.stringify(d); ls['be-cham-ngoan-role'] = JSON.stringify({ local: 'k-su' }); return ls; },
    async chay(c) {
      await c.go('/');
      await c.click('#km ' + act('role-parent'));
      await c.click(M + act('pin-lost'), { label: 'Quên mã PIN khi chưa có mã khôi phục' });
      await c.dung('chỉ cách khác, không có ô gõ mã', () => [T.dem('#pinma'), T.chu('#modal .lead')], [0, 'Nhà mình chưa tạo mã khôi phục nên phải đặt lại mã PIN bằng cách khác.']);
      await c.click(X);
      await c.click('#km ' + act('role-parent'));
      await c.fill({ '#pin': '1234' });
      await c.key('#pin', 'Enter', 'Enter ở ô mã PIN: mở máy của bố mẹ');
      await c.hash('#gia-dinh');
      await c.dung('dòng Mã PIN nhắc chưa có mã khôi phục', () => T.chu('#app [data-act="pin-menu"]').includes('Chưa có mã khôi phục'));
      await c.click(act('pin-menu'));
      await c.click(M + act('pin-ma'), { label: 'tạo mã khôi phục: chưa có mã cũ nên không hỏi lại' });
      await c.dung('hiện mã khôi phục', () => T.dem('#modal [data-ma]'), 1);
    },
  },
  // Ảnh của con: chọn ảnh, chỉnh, lưu; bỏ ảnh thì về hình đại diện. File không phải ảnh thì báo.
  {
    ten: 'anh-con',
    async chay(c) {
      await c.go('/#gia-dinh');
      await c.click(act('kid-form', { id: 'k-su' }));
      await c.files('#kphoto', [{ name: 'ghi-chu.txt', mimeType: 'text/plain', buffer: Buffer.from('abc') }], 'chọn nhầm một file chữ');
      await bao(c, 'Hãy chọn một file ảnh nhé.');
      await c.files('#kphoto', [{ name: 'su.png', mimeType: 'image/png', buffer: PNG }], 'chọn ảnh của Su');
      await c.fill({ '#pzoom': '3', '#px': '0.2', '#py': '0.8' }, 'kéo các thanh chỉnh ảnh');
      await c.click(M + act('kid-save'));
      await c.dung('ảnh đã lưu, thu nhỏ còn 320 điểm', async () => { const p = T.du('kids', 'k-su').photo || '', i = new Image(); i.src = p; await i.decode().catch(() => {}); return [p.startsWith('data:image/jpeg;base64,'), i.naturalWidth]; }, [true, 320]);
      await c.click(act('kid-form', { id: 'k-su' }));
      await c.click(M + act('photo-del'), { label: 'Bỏ ảnh' });
      await c.click(M + act('kid-save'));
      await c.dung('không còn ảnh', () => 'photo' in T.du('kids', 'k-su'), false);
      await soDu(c, 'không đổi', 140000, -40000);
    },
  },
  // Lịch lưu sẵn (data/gia-dinh.enc.json): sai mật khẩu thì báo; đúng thì xem trước rồi mới nạp; lịch có bản mới thì máy đã nhớ mật khẩu tự thêm phần còn thiếu,
  // không đè buổi đang dùng, không đụng tới việc nhà, dấu và tiền.
  {
    ten: 'lich-ma-hoa',
    async chay(c, { diem }) {
      const D = data(diem.ls), goi = (sua, ngay) => { const d = JSON.parse(JSON.stringify(D)); sua(d); return { app: 'be-cham-ngoan', version: 1, exportedAt: ngay + 'T10:00:00.000Z', data: d }; };
      let ban = await maHoa(goi(d => { d.lessons['ls-ve'] = { kid: 'k-su', day: 6, s: '09:00', e: '10:30', name: 'Vẽ', hw: false }; }, '2026-11-20'), 'nha minh 2026', 1);
      await c.page.route('**/data/gia-dinh.enc.json', r => r.fulfill({ status: 200, contentType: 'application/json', body: ban }));
      await c.go('/#gia-dinh');
      const dau = await anh(c);
      await c.click(act('seed-form'));
      await c.fill({ '#seedpass': 'sai mat khau' });
      await c.click(M + act('seed-load'));
      await bao(c, 'Sai mật khẩu. Thử lại nhé.');
      await c.fill({ '#seedpass': 'Nha Minh 2026' }, 'gõ đúng mật khẩu, chữ hoa cũng được');
      await c.key('#seedpass', 'Enter', 'Enter ở ô mật khẩu: xem trước');
      await c.dung('xem trước: chưa ghi gì, chỉ thiếu một buổi học thêm', t => [T.lech(t), T.chu('#modal .toggle')], [[], 'Buổi học thêm 1 mục: Vẽ T7'], dau);
      await c.click(M + act('import-go'), { label: 'bấm Nạp' });
      await coMuc(c, 'đã thêm buổi Vẽ', 'lessons', 'ls-ve', true);
      // Bản mới: thêm một buổi, đổi giờ một buổi đang có, thêm một việc nhà và một khoản tiền.
      ban = await maHoa(goi(d => { d.lessons['ls-co'] = { kid: 'k-sa', day: 0, s: '08:00', e: '09:00', name: 'Cờ vua', hw: false }; d.lessons['ls-ve'] = { kid: 'k-su', day: 6, s: '14:00', e: '15:30', name: 'Vẽ', hw: false };
        d.chores['viec-la'] = { name: 'Việc lạ', icon: '✅', money: 1000, kids: ['k-su'], days: [1], kind: 'must', slot: '', order: 99 }; d.ledger['l-la'] = { kid: 'k-su', amount: 77000, kind: 'bonus', note: 'Khoản lạ', at: '2026-11-20T05:00:00.000Z' }; }, '2026-11-23'), 'nha minh 2026', 2);
      await c.reload('mở lại app khi lịch lưu sẵn có bản mới');
      await bao(c, 'Lịch gia đình có bản mới: đã thêm 1 mục, 1 mục khác bản đang dùng. Muốn đổi thì vào Gia đình, bấm Nạp lịch gia đình.');
      await c.dung('chỉ thêm phần lịch còn thiếu', () => [!!T.du('lessons', 'ls-co'), T.du('lessons', 'ls-ve').s, !!T.du('chores', 'viec-la'), !!T.du('ledger', 'l-la')], [true, '09:00', false, false]);
      await soDu(c, 'không đổi khi tự nạp lịch', 140000, -40000);
      await c.click('#toast button', { label: 'Hoàn tác phần tự nạp' });
      await coMuc(c, 'buổi Cờ vua vừa tự thêm đã bỏ', 'lessons', 'ls-co', false);
      await c.click(act('seed-forget'), { label: 'Quên mật khẩu' });
      await bao(c, 'Máy này không còn nhớ mật khẩu.');
      await c.reload('mở lại: không tự nạp nữa');
      await coMuc(c, 'không tự nạp khi đã quên mật khẩu', 'lessons', 'ls-co', false);
    },
  },
  // ---------- học tập ----------
  // Xoá bài tập, mốc, thời khoá biểu, buổi học thêm: bấm hai lần mới xoá, hoàn tác được. Sửa thời khoá biểu: bỏ tiết, học thứ Bảy, không nghỉ trưa, điền sẵn theo mẫu.
  {
    ten: 'hoc-tap-xoa',
    async chay(c) {
      await c.go('/#lich-hoc');
      const dau = await anh(c);
      await c.click(act('task-form', { id: 't3' }));
      await bamHaiLan(c, M + act('task-del'), 'xoá bài tập');
      await bao(c, 'Đã xoá bài tập.');
      await coMuc(c, 'bài đã xoá', 'tasks', 't3', false);
      await hoanTac(c, dau);
      await c.check('input[name="truong"][value="moc"]');
      await c.click(act('event-form', { id: 'ev-3' }));
      await bamHaiLan(c, M + act('event-del'), 'xoá mốc');
      await bao(c, 'Đã xoá mốc.');
      await coMuc(c, 'mốc đã xoá', 'events', 'ev-3', false);
      await hoanTac(c, dau);
      await c.check('input[name="truong"][value="tkb"]');
      await c.click(act('tkb-form', { kid: 'k-su' }));
      await bamHaiLan(c, M + act('tkb-del'), 'xoá thời khoá biểu');
      await bao(c, 'Đã xoá thời khoá biểu.');
      await coMuc(c, 'thời khoá biểu đã xoá', 'timetables', 'k-su', false);
      await hoanTac(c, dau);
      await c.click(act('tkb-form', { kid: 'k-sa' }));
      await c.check('#tsat', true, 'học cả thứ Bảy');
      await c.click(M + act('tkb-row-del', { i: '6' }), { label: 'bỏ tiết 7' });
      await c.click(M + act('tkb-row-del', { i: '0' }), { label: 'bỏ tiết 1: nghỉ trưa dời theo' });
      await c.dung('còn 5 tiết, nghỉ trưa sau tiết 3', () => [T.dem('#modal tr[data-r]'), document.querySelector('#tlunch').value], [5, '3']);
      await c.fill({ '#tlunch': '0' }, 'không nghỉ trưa');
      await c.click(M + act('tkb-save'));
      await c.dung('thời khoá biểu của Sa sau khi sửa', () => { const t = T.du('timetables', 'k-sa'); return [t.rows.length, t.lunch, t.days, t.rows[0].s]; }, [5, 0, [1, 2, 3, 4, 5, 6], '08:20']);
      await c.click(act('tkb-form', { kid: 'k-sa' }));
      await c.click(M + act('tkb-sample'), { label: 'Điền sẵn theo mẫu' });
      await c.click(M + act('tkb-save'));
      await c.dung('đủ tiết và môn theo mẫu', () => { const t = T.du('timetables', 'k-sa'); return [t.rows.length > 5, t.rows.every(r => Object.keys(r.d).length > 0)]; }, [true, true]);
      await c.click(act('learn-kid', { kid: 'k-su' }));
      await c.click(act('tkb-print', { kid: 'k-su' }), { label: 'in thời khoá biểu của Su' });
      await c.dung('bản in có tên con và các tiết', () => { const x = document.getElementById('print-area').textContent; return [x.includes('Su'), x.includes('Mĩ thuật')]; }, [true, true]);
      await c.click(act('learn-tab', { v: 'hoc-them' }));
      await c.click(act('lesson-form', { id: 'ls-9' }), { nth: 0, label: 'mở buổi Bóng rổ' });
      await c.click(M + act('who-fill', { t: 'lback' }), { nth: 1, label: 'chọn nhanh người đón' });
      const ai = await c.lay(() => document.querySelector('#lback').value);
      await c.click(M + act('lesson-save'));
      await c.dung('người đón đã lưu, người đưa giữ nguyên', () => [T.du('lessons', 'ls-9').go, T.du('lessons', 'ls-9').back], ['Bố', ai]);
      await c.dung('nút chọn nhanh có tên người', ai => ai.length > 0 && ai !== 'Bố', true, ai);
      const giua = await anh(c);
      await c.click(act('lesson-form', { id: 'ls-9' }), { nth: 0 });
      await bamHaiLan(c, M + act('lesson-del'), 'xoá buổi học thêm');
      await bao(c, 'Đã xoá buổi học thêm.');
      await coMuc(c, 'buổi đã xoá', 'lessons', 'ls-9', false);
      await hoanTac(c, giua);
      await soDu(c, 'không đổi', 140000, -40000);
    },
  },
  // Việc chuẩn bị cho hôm sau tính riêng từng con: chỉ Su nghỉ ngày mai thì tối nay Su không phải nộp bài, soạn sách, còn Sa vẫn phải; buổi học thêm không cần chuẩn bị cũng vậy.
  {
    ten: 'chuan-bi-hom-sau',
    async chay(c) {
      const can = ten => c.lay(() => { const f = k => T.L.mustFor(k, T.L.UI.date).filter(x => x.prep).map(x => x.id.replace('mau-chuan-bi-sach-vo-cho-buoi-hoc-them-hom-sau', 'soan-sach')).sort(); return { su: f('k-su'), sa: f('k-sa') }; });
      const dung = async (ten, su, sa) => c.dung('việc chuẩn bị tối nay ' + ten, v => v, { su, sa }, await can());
      const DU = ['hw-lesson', 'hw-school', 'soan-sach'];
      await c.go('/');
      await dung('lúc đầu: mai cả hai đi học và học thêm', DU, DU);
      const dau = await anh(c);
      await c.click(act('today-kid', { kid: 'k-su' }), { optional: true });
      await c.click(act('day', { n: '1' }), { optional: true, label: 'sang ngày mai' });
      await moDai(c);
      await c.click(act('day-set', { d: '2026-11-24' }), { label: 'xem ngày mai, thứ Ba 24/11' });
      await c.click(act('today-menu'));
      await c.click(M + act('dayoff-form'), { label: 'menu: Su nghỉ học' });
      await c.fill({ '#ename': 'Su nghỉ ốm' });
      await c.click(M + act('event-save'));
      await c.dung('ngày nghỉ chỉ của Su, nghỉ cả hai', () => { const e = Object.values(T.du('events')).find(x => x.name === 'Su nghỉ ốm'); return e && [e.kind, e.kids, e.off, e.from]; }, ['holiday', ['k-su'], 'both', '2026-11-24']);
      await c.click(act('day-set', { d: '2026-11-23' }), { label: 'về hôm nay' });
      await dung('khi mai Su nghỉ', [], DU);
      await c.dung('ngày mai Sa vẫn đi học', () => { const d = new Date(2026, 10, 24); return [T.L.schoolOn('k-su', d), T.L.schoolOn('k-sa', d)].map(Boolean); }, [false, true]);
      await c.lay(cu => { const e = Object.entries(T.du('events')).find(([, x]) => x.name === 'Su nghỉ ốm'); T.L.del('events', e[0]); }, dau);
      await c.cho(3000, 'bỏ ngày nghỉ');
      // Buổi tối thứ Ba của Su không cần chuẩn bị gì: chỉ còn việc cho hôm sau đi học.
      await c.hash('#lich-hoc');
      await c.click(act('learn-tab', { v: 'hoc-them' }));
      await c.click(act('lesson-form', { id: 'ls-4' }), { nth: 0, label: 'mở buổi Tiếng Việt tối thứ Ba' });
      await c.check('#lhw', false, 'tắt Cần chuẩn bị tối hôm trước');
      await c.click(M + act('lesson-save'));
      await c.hash('#hom-nay');
      await dung('khi buổi học thêm mai không cần chuẩn bị', ['hw-school'], DU);
      // Tên môn thể thao, năng khiếu thì form tự tắt sẵn công tắc này.
      await c.hash('#lich-hoc');
      await c.click(act('page-add'));
      await c.click(M + act('lesson-form'));
      await c.fill({ '#lname': 'Bơi' }, 'gõ tên buổi học là Bơi');
      await c.dung('tự tắt Cần chuẩn bị', () => document.querySelector('#lhw').checked, false);
      await c.fill({ '#lname': 'Tiếng Pháp' }, 'gõ tên buổi học là Tiếng Pháp');
      await c.dung('tự bật lại', () => document.querySelector('#lhw').checked, true);
    },
  },
  // Quá số bước cho phép thì báo, không tự cắt bớt: bài tập tối đa 15 bước, việc nhà tối đa 12 mục con.
  {
    ten: 'qua-nhieu-buoc',
    async chay(c) {
      const dong = n => Array.from({ length: n }, (_, i) => 'Bước ' + (i + 1)).join('\n');
      await c.go('/#lich-hoc');
      await c.click(act('task-form', { id: 't1' }));
      await c.fill({ '#tsteps': dong(16) }, 'gõ 16 bước');
      await c.click(M + act('task-save'));
      await bao(c, 'Mỗi bài tối đa 15 bước, đang có 16. Gộp bớt rồi lưu nhé.');
      await c.dung('chưa lưu, form còn mở', () => [T.du('tasks', 't1').steps.length, document.getElementById('modal').hidden], [3, false]);
      await c.fill({ '#tsteps': 'Bài 1\n' + dong(14) }, 'gõ 15 bước, giữ Bài 1 đã xong');
      await c.click(M + act('task-save'));
      await c.dung('lưu đủ 15 bước, bước đã xong vẫn xong', () => [T.du('tasks', 't1').steps.length, T.du('tasks', 't1').steps[0]], [15, { t: 'Bài 1', done: true }]);
      await c.hash('#quy-dinh');
      await c.click(act('chore-form', { id: 'mau-checklist-truoc-khi-di-ngu' }));
      await c.fill({ '#csteps': dong(13) }, 'gõ 13 mục con');
      await c.click(M + act('chore-save'));
      await bao(c, 'Mỗi việc tối đa 12 mục con, đang có 13. Gộp bớt rồi lưu nhé.');
      await c.dung('chưa lưu', () => T.du('chores', 'mau-checklist-truoc-khi-di-ngu').steps.length, 6);
    },
  },
  // ---------- sổ học của cô ----------
  // Màn của cô: ghi ngày nghỉ, xoá buổi, xoá bài đều hoàn tác được; buổi Đã học không nhận ngày chưa tới; đính kèm rồi Huỷ thì file không còn nằm lại trong sổ.
  {
    ten: 'co-xoa',
    // Sổ Tiếng Việt của Sa thiếu buổi thứ Tư 11/11, ngày có lịch học.
    sua: ls => { const k = 'misa-misu-so:lop-' + data(ls).paid['lop-k-sa-2'].code, so = JSON.parse(ls[k]); delete so.sessions['kh-2026-11-11']; ls[k] = JSON.stringify(so); return ls; },
    async chay(c, { diem }) {
      const tv = lopCode(diem, 'lop-k-su-0'), sa = lopCode(diem, 'lop-k-sa-2');
      await c.go('/?lop=' + sa);
      const thieu = await anh(c);
      await c.click(act('so-off', { d: '2026-11-11' }), { label: 'thứ Tư 11/11 nghỉ' });
      await bao(c, 'Đã ghi Thứ 4 11/11 là ngày nghỉ.');
      await c.dung('ngày nghỉ đã ghi, không còn nhắc điền ngày đó', k => [JSON.parse(localStorage.getItem(k)).info.off, T.dem('[data-act="so-off"]')], [{ '2026-11-11': 1 }, 0], 'misa-misu-so:lop-' + sa);
      await hoanTac(c, thieu);
      await c.dung('hoàn tác thì lại nhắc điền', () => T.dem('[data-act="so-off"][data-d="2026-11-11"]'), 1);
      await c.go('/?lop=' + tv);
      const dau = await anh(c), so = f => c.lay(f, 'misa-misu-so:lop-' + tv);
      // Bấm vào phần nội dung của một buổi đang mở thì buổi vẫn mở.
      await c.click(act('sess-toggle', { key: `ss-${tv}-xl-10` }), { label: 'mở buổi 15/11' });
      await c.click('.sess-body[data-act="none"]:not([hidden])', { label: 'bấm vào nội dung buổi học đang mở' });
      await c.dung('buổi học vẫn mở', () => T.dem('.sess-body[data-act="none"]:not([hidden])'), 1);
      await c.click(act('sess-form', { id: 'xl-12' }), { nth: 0, label: 'điền buổi 22/11' });
      await c.check('#modal input[name="sstate"][value="done"]');
      await c.fill({ '#sdate': '2026-12-22', '#scontent': 'Ôn tập', '#snote': 'Tốt' }, 'gõ nhầm sang tháng 12');
      await c.click(M + act('sess-save'));
      await bao(c, 'Buổi Thứ 3 22/12 chưa tới ngày. Xem lại ngày học, hoặc để Chưa học nhé.');
      await c.dung('buổi chưa lưu', t => T.lech(t), [], dau);
      await c.click(X);
      await c.click(act('sess-form', { id: 'xl-10' }), { nth: 0, label: 'mở buổi 15/11' });
      await bamHaiLan(c, M + act('sess-del'), 'xoá buổi học');
      await bao(c, 'Đã xoá buổi học.');
      await c.dung('buổi đã xoá', k => 'xl-10' in JSON.parse(localStorage.getItem(k)).sessions, false, 'misa-misu-so:lop-' + tv);
      await hoanTac(c, dau);
      await c.click(act('t-tab', { v: 'bai' }));
      await c.click(act('hw-form', { id: 'xl-h6' }), { nth: 0, label: 'mở bài của buổi 31/10' });
      await bamHaiLan(c, M + act('hw-del'), 'xoá bài tập');
      await bao(c, 'Đã xoá bài tập.');
      await hoanTac(c, dau);
      // File đính kèm: Huỷ thì bỏ file vừa tải; bỏ một file rồi Lưu thì chỉ còn file kia; xem file.
      await c.click(act('hw-form', { id: 'xl-h6' }), { nth: 0 });
      await c.files('#att-file', [{ name: 'de-bai.png', mimeType: 'image/png', buffer: PNG }], 'đính kèm một ảnh');
      await c.dung('file đã tải lên', n => n, 1, await TEP(c));
      await c.click(X, { label: 'bấm Huỷ' });
      await c.dung('huỷ thì không còn file nào nằm lại', n => n, 0, await TEP(c));
      await c.click(act('hw-form', { id: 'xl-h6' }), { nth: 0 });
      await c.files('#att-file', [{ name: 'de-bai.png', mimeType: 'image/png', buffer: PNG }, { name: 'phieu.txt', mimeType: 'text/plain', buffer: Buffer.from('Phiếu bài tập') }], 'đính kèm hai file');
      await c.click(M + act('att-del'), { nth: 1, label: 'bỏ file thứ hai' });
      await c.click(M + act('hw-due', { v: 'next' }), { label: 'hạn nộp: Buổi học tới' });
      await c.dung('buổi học tới là thứ Ba 24/11', () => document.querySelector('#hdue').value, '2026-11-24');
      await c.click(M + act('hw-save'));
      const h6 = await so(k => JSON.parse(localStorage.getItem(k)).tasks['xl-h6']);
      await c.dung('bài có một file, đúng hạn mới', x => [x.files.map(f => f.name), x.due], [['de-bai.png'], '2026-11-24'], h6);
      await c.dung('file đã bỏ không còn trong sổ', n => n, 1, await TEP(c));
      await c.click(act('hw-form', { id: 'xl-h6' }), { nth: 0 });
      await c.click(M + act('file-open'), { nth: 0, label: 'xem ảnh đính kèm' });
      await c.dung('ảnh mở ra xem', () => [T.chu('.fv-bar b'), T.dem('.fv-body img')], ['de-bai.png', 1]);
      await c.key('body', 'Escape', 'Escape đóng ảnh, form vẫn mở');
      await c.dung('ảnh đóng, form còn', () => [T.dem('.fv'), document.getElementById('modal').hidden], [0, false]);
      await c.click(X);
    },
  },
  // Con nộp bài có ảnh, cô tải file về; bài có file đính kèm thì con nhờ bố mẹ in, bố mẹ gửi file in.
  {
    ten: 'nop-in',
    sua: (ls, { pinHash, PIN }) => {
      const d = data(ls); d.paid.caidat = { ...d.paid.caidat, pin: pinHash(PIN) }; ls[MAIN] = JSON.stringify(d); ls['be-cham-ngoan-role'] = JSON.stringify({ local: 'k-su' });
      const code = d.paid['lop-k-su-1'].code, k = 'misa-misu-so:lop-' + code, so = JSON.parse(ls[k]);
      so.tasks = { ...(so.tasks || {}), 'hw-in': { title: 'Phiếu số 4', notes: '', due: '2026-11-26', steps: [], links: ['https://example.com/phieu-4'], files: [{ id: 'f-phieu', n: 1, name: 'phieu-4.png', type: 'image/png', size: PNG.length }], at: '2026-11-23T03:00:00.000Z' } };
      ls[k] = JSON.stringify(so); ls['misa-misu-tep:lop-' + code + ':f-phieu'] = PNG.toString('base64'); return ls;
    },
    async chay(c, { diem }) {
      const toan = lopCode(diem, 'lop-k-su-1');
      // Máy có bảng chia sẻ (điện thoại): nhớ lại những gì app gửi đi.
      const chiaSe = () => c.eval(() => { window.daGui = []; navigator.canShare = () => true; navigator.share = async x => { window.daGui.push([x.text, x.files.map(f => f.name)]); }; });
      await c.go('/');
      await chiaSe();
      await c.check('#km input[name="kmtab"][value="learn"]');
      await c.click('#km ' + act('learn-tab', { v: 'hoc-them' }));
      await c.click('#km [data-act="hw-view"][data-id$="~hw-in"]', { nth: 0, label: 'con mở bài có file' });
      await c.click(M + act('print-ask'), { label: 'Nhờ bố mẹ in' });
      await bao(c, 'Đã gửi cho bố mẹ.');
      await c.dung('gửi đúng lời nhắn và file', () => window.daGui, [['Bố mẹ in hộ con với ạ\nhttps://example.com/phieu-4', ['phieu-4.png']]]);
      await c.files('#sub-file', [{ name: 'trang1.png', mimeType: 'image/png', buffer: PNG }, { name: 'trang2.png', mimeType: 'image/png', buffer: PNG }], 'con tải lên 2 trang');
      await c.click(M + act('task-done'), { label: 'Nộp bài (2 file)' });
      await c.go('/?lop=' + toan, 'cô mở sổ');
      await c.click(act('t-tab', { v: 'bai' }));
      await c.dung('bài nằm ở nhóm chờ cô nhận', () => T.chu('#app').includes('Con báo đã làm xong, chờ cô nhận'));
      await c.click(act('hw-form', { id: 'hw-in' }), { nth: 0 });
      const tai = []; c.page.on('download', d => tai.push(d.suggestedFilename()));
      await c.click(M + act('sub-dl'), { label: 'cô tải cả 2 file con nộp' });
      await bao(c, 'Đã tải 2 file về máy.');
      await c.dung('đủ hai file', x => x, ['trang1.png', 'trang2.png'], tai);
      await c.click(X);
      // Máy bố mẹ không có bảng chia sẻ (máy tính): tải file về, chép sẵn lời nhắn.
      await c.eval(() => localStorage.removeItem('be-cham-ngoan-role'));
      await c.eval(() => localStorage.setItem('be-cham-ngoan-role', JSON.stringify({ local: 'parent' })));
      await c.go('/#lich-hoc/so/lop-k-su-1', 'bố mẹ mở sổ');
      await ghiChep(c);
      await c.eval(() => { navigator.canShare = undefined; });
      await c.click('[data-act="hw-view"][data-id$="~hw-in"]', { nth: 0 });
      await c.click(M + act('print-ask', { who: 'send' }), { label: 'Gửi file in' });
      await bao(c, 'Đã tải file về máy và chép lời nhắn. Mở Zalo, gửi file và dán lời nhắn cho người nhận nhé.');
      await c.dung('lời nhắn ghi đúng bài', () => window.daChep, ['In giúp bài “Phiếu số 4” của Su (Toán · Cô Trang, hạn Thứ 5 26/11).\nhttps://example.com/phieu-4']);
    },
  },
  // Xoá cả sổ của một cô rồi hoàn tác; link cho cô; nhập sổ từ file Excel: buổi đã có thì bỏ qua, bài quá hạn là bài cũ, tháng trước đánh dấu đã đóng học phí.
  {
    ten: 'so-xoa-nhap',
    async chay(c, { diem }) {
      await c.go('/#lich-hoc/so/lop-k-su-0');
      await ghiChep(c);
      const dau = await anh(c);
      await c.click(act('so-menu'));
      await c.click(M + act('cls-form'));
      await bamHaiLan(c, M + act('cls-del'), 'xoá cả sổ');
      await bao(c, 'Đã xoá sổ học.');
      await c.dung('sổ và mọi buổi, bài đã xoá, về tab Học thêm', code => [!!T.du('paid', 'lop-k-su-0'), Object.values(JSON.parse(localStorage.getItem('misa-misu-so:lop-' + code) || '{}')).some(x => Object.keys(x).length), location.hash], [false, false, '#lich-hoc'], lopCode(diem, 'lop-k-su-0'));
      await hoanTac(c, dau);
      await c.click(act('cls-links'));
      await c.click(M + act('cls-copy', { who: 'Cô Thảo' }));
      await bao(c, 'Đã sao chép link của Cô Thảo. Dán vào Zalo gửi cho cô.');
      await c.click(M + act('cls-copy', { who: '' }), { label: 'sao chép cả bốn link' });
      await bao(c, 'Đã sao chép tất cả link kèm tên từng cô.');
      await c.dung('link đúng sổ, danh sách có đủ bốn cô', code => [window.daChep[0].endsWith('?lop=' + code), (window.daChep[1].match(/\?lop=/g) || []).length], [true, 4], lopCode(diem, 'lop-k-su-0'));
      await c.click(X);
      await c.hash('#lich-hoc/so/lop-k-su-1');
      c.choPhep = /not-xlsx/;
      await c.click(act('so-menu'));
      await c.chonFile(M + act('so-import'), [{ name: 'khac.xlsx', mimeType: XLSX.mimeType, buffer: Buffer.from('không phải Excel') }], 'chọn nhầm file');
      await bao(c, 'Không đọc được buổi học nào trong file này. File cần có hàng tiêu đề với cột Buổi và Ngày học.');
      await c.click(act('so-menu'));
      await c.chonFile(M + act('so-import'), [XLSX], 'chọn sổ Excel: xem trước');
      await c.dung('xem trước: 3 buổi đã học, 1 kế hoạch, 3 bài', () => T.chu('#modal .fv-val'), '3 | 1 | 3');
      await c.click(M + act('so-import-go'), { label: 'bấm Nhập' });
      await bao(c, 'Đã nhập 4 buổi và 3 bài tập vào sổ. Đã đánh dấu đóng học phí tháng 10.');
      await c.dung('học phí tháng 10 là 2 buổi, đóng ngày 1/11', () => T.lop('lop-k-su-1').info.paid, { '2026-10': { at: '2026-11-01', amount: 440000 } });
      await c.dung('bài đã nộp thì cô đã nhận kèm điểm; bài quá hạn là bài cũ, không nhắc con', async () => [T.lop('lop-k-su-1').tasks['xl-h1'].score, (await import('/js/hoc-tap.js')).openTasks('k-su').map(t => t.title).filter(t => t.startsWith('Phiếu'))], ['8/10', ['Phiếu phân số 3']]);
      const sau = await anh(c);
      await c.click(act('so-menu'));
      await c.chonFile(M + act('so-import'), [XLSX], 'chọn lại đúng file đó');
      await c.dung('mọi buổi đã có, bỏ qua hết', () => [T.chu('#modal .fv-val'), document.querySelector('#modal [data-act="so-import-go"]').disabled], ['0 | 0 | 0 | 4', true]);
      await c.click(X);
      await c.dung('không ghi gì thêm', t => T.lech(t), [], sau);
      await soDu(c, 'không đổi', 140000, -40000);
    },
  },
  // Học phí: bố mẹ đã chuyển rồi mà cô ghi thêm buổi thì báo còn thiếu, chuyển nốt được; đổi mức học phí thì các tháng trước giữ mức cũ.
  {
    ten: 'hoc-phi-doi',
    gio: '2026-12-02T09:00:00+07:00',
    async chay(c, { diem }) {
      const tv = lopCode(diem, 'lop-k-su-0'), dong = () => T.lop('lop-k-su-0').info.paid, thang = mk => c.lay(mk => [...document.querySelectorAll('.fee-row')].find(x => x.textContent.includes(mk))?.textContent.replace(/\s+/g, ' ').trim(), mk);
      const T10 = { '2026-10': { at: '2026-11-01', amount: 1200000 } };
      await c.go('/#lich-hoc/so/lop-k-su-0');
      await c.click(act('fee-paid', { mk: '2026-11' }), { label: 'xác nhận đã chuyển tháng 11' });
      await c.dung('tháng 11 đã đóng 4 buổi', dong, { ...T10, '2026-11': { at: '2026-12-02', amount: 800000 } });
      await c.go('/?lop=' + tv, 'cô mở sổ, ghi thêm buổi 17/11 đã dạy');
      await c.click(act('sess-form', { id: 'xl-11' }));
      await c.check('#modal input[name="sstate"][value="done"]');
      await c.fill({ '#snote': 'Con hiểu bài', '#shw-list .hw-in': 'Viết đoạn văn có so sánh' });
      await c.click(M + act('sess-save'));
      await c.go('/#lich-hoc', 'bố mẹ mở lại app');
      await c.click(act('learn-tab', { v: 'hoc-them' }));
      const the = `.set.fee ${act('fee-paid', { id: 'lop-k-su-0', mk: '2026-11' })}`;
      await c.dung('thẻ học phí: còn thiếu đúng một buổi', s => { const x = document.querySelector(s).closest('.set').textContent.replace(/\s+/g, ' '); return ['200.000đ', 'Tháng 11, 2026 còn thiếu', '5 buổi', 'Học phí 1.000.000đ, đã đóng 800.000đ ngày 2/12'].filter(y => !x.includes(y)); }, [], the);
      await c.click(the, { label: 'chuyển nốt 200.000đ' });
      await bao(c, 'Đã xác nhận đóng học phí tháng 11, 2026 cho Cô Thảo.');
      await c.dung('đóng đủ 5 buổi, thẻ mất', s => [T.lop('lop-k-su-0').info.paid['2026-11'].amount, T.dem(s)], [1000000, 0], the);
      // Đổi mức học phí: hỏi mức mới tính từ tháng nào, mặc định từ tháng này.
      await c.hash('#lich-hoc/so/lop-k-su-0');
      await c.click(act('so-menu'));
      await c.click(M + act('cls-form'));
      await c.dung('chưa đổi mức thì chưa hỏi', () => document.querySelector('#modal .clfrom-f').hidden);
      await c.fill({ '#clfee': '250000' }, 'học phí mới 250.000đ');
      await c.dung('đổi mức thì hỏi tính từ tháng nào', () => [document.querySelector('#modal .clfrom-f').hidden, document.querySelector('#clfeefrom').value], [false, 'nay']);
      await c.click(M + act('cls-save'));
      await c.click(X, { optional: true });
      await c.dung('tháng 10, 11 vẫn tính mức cũ, không báo thiếu', t => t.filter(x => /còn thiếu|thừa/.test(x)), [], [await thang('Tháng 10'), await thang('Tháng 11')]);
      await c.dung('mức cũ giữ tới hết tháng 11', () => T.du('paid', 'lop-k-su-0').feeLog, [{ to: '2026-11', fee: 200000, feeOn: 0, feeBy: 'buoi' }]);
      await c.click(act('so-menu'));
      await c.click(M + act('cls-form'));
      await c.fill({ '#clfee': '210000', '#clfeefrom': 'het' }, 'học phí 210.000đ cho mọi tháng');
      await c.click(M + act('cls-save'));
      await c.click(X, { optional: true });
      await c.dung('mọi tháng tính mức mới: tháng 11 còn thiếu 50.000đ', t => t.includes('còn thiếu 50.000đ') && t.includes('Đã chuyển nốt'), true, await thang('Tháng 11'));
      await c.click(act('fee-unpaid', { mk: '2026-11' }), { label: 'huỷ xác nhận tháng 11' });
      await bao(c, 'Đã huỷ xác nhận.');
      await c.dung('chỉ còn tháng 10', dong, T10);
    },
  },
  // Bài cũ: hạn nộp trước ngày bắt đầu nhắc thì không nhắc con; đổi ngày thì nhắc lại. Bài nhập từ Excel lúc đã quá hạn luôn là bài cũ, nhưng mở từ sổ vẫn báo đã làm xong được.
  {
    ten: 'bai-cu',
    async chay(c, { diem }) {
      const mo = (ten, can) => c.dung(ten, async () => (await import('/js/hoc-tap.js')).openTasks('').filter(t => t.cls).map(t => [t.kid, t.due]), can);
      const nhacTu = async (id, ngay, label) => {
        await c.hash('#lich-hoc/so/' + id); await c.click(act('so-menu')); await c.click(M + act('cls-form'));
        await c.fill({ '#clhwfrom': ngay }, label); await c.click(M + act('cls-save')); await c.click(X, { optional: true });
      };
      await c.go('/#lich-hoc');
      await mo('các bài quá hạn từ trước 22/11 không nhắc con', []);
      await nhacTu('lop-k-sa-2', '2026-11-01', 'nhắc Sa các bài từ 1/11');
      await mo('bài hạn 8/11 của Sa lại nhắc con', [['k-sa', '2026-11-08']]);
      await nhacTu('lop-k-sa-2', '2026-11-10', 'nhắc Sa các bài từ 10/11');
      await mo('bài hạn 8/11 thành bài cũ', []);
      await nhacTu('lop-k-sa-2', '', 'để trống: nhắc mọi bài');
      await mo('để trống thì nhắc mọi bài', [['k-sa', '2026-11-08']]);
      await nhacTu('lop-k-su-0', '2026-10-01', 'nhắc Su các bài từ 1/10');
      await mo('hai bài của Su nhập từ Excel lúc đã quá hạn thì không nhắc', [['k-sa', '2026-11-08']]);
      await c.click('[data-act="hw-view"][data-id$="~xl-h6"]', { nth: 0, optional: true });
      await c.click(M + act('close'), { nth: 0, optional: true });
      await c.go('/?lop=' + lopCode(diem, 'lop-k-su-0'), 'cô xem tab Bài tập');
      await c.click(act('t-tab', { v: 'bai' }));
      await c.dung('nhóm Bài cũ có hai bài', () => [...document.querySelectorAll('#app .slot')].filter(x => x.textContent.includes('Bài cũ, không nhắc con')).map(x => x.querySelectorAll('.item').length), [2]);
      await c.click(act('hw-form', { id: 'xl-h6' }), { nth: 0 });
      await c.fill({ '#hdue': '2026-11-29' }, 'cô đổi hạn sang 29/11');
      await c.click(M + act('hw-save'));
      await c.go('/#lich-hoc', 'nhà mở lại app');
      await mo('đổi hạn sang ngày tới thì con lại thấy bài', [['k-sa', '2026-11-08'], ['k-su', '2026-11-29']]);
    },
  },

  // ---------- quy định ----------
  // Xoá một mục của bảng mẫu thì app không mời thêm lại; Thêm từ bảng mẫu chỉ thêm mục đang bật; mọi bước hoàn tác được.
  {
    ten: 'quy-dinh-mau',
    async chay(c) {
      await c.go('/#quy-dinh');
      const dau = await anh(c), moi = () => T.chu('#app').includes('Bảng mẫu còn');
      await c.dung('bảng mẫu chưa có gì để mời', moi, false);
      await c.click(act('price-form', { id: 'gia-noi-tuc' }));
      await bamHaiLan(c, M + act('price-del'), 'xoá lỗi Nói tục');
      await bao(c, 'Đã xoá mục này.');
      await coMuc(c, 'lỗi đã xoá', 'rewards', 'gia-noi-tuc', false);
      await c.dung('app không mời thêm lại', moi, false);
      await hoanTac(c, dau);
      // Xoá hẳn hai mục rồi thêm lại một mục từ menu ⋯.
      await c.click(act('price-form', { id: 'gia-noi-tuc' }));
      await bamHaiLan(c, M + act('price-del'), 'xoá lại Nói tục');
      await c.click(act('chore-form', { id: 'mau-lau-ban' }));
      await bamHaiLan(c, M + act('chore-del'), 'xoá việc Lau bàn');
      const hai = await anh(c);
      await c.click(act('price-menu'));
      await c.click(M + act('mau-form'));
      await c.dung('hai mục đã xoá, để tắt sẵn', () => ['m-gia-noi-tuc', 'm-mau-lau-ban'].map(x => document.getElementById(x)?.checked), [false, false]);
      const con = await c.lay(() => T.dem('#modal input[type="checkbox"]'));
      await c.eval(() => document.querySelectorAll('#modal input[type="checkbox"]').forEach(x => { x.checked = false; }));
      await c.click(M + act('mau-add'), { label: 'bấm Thêm khi chưa bật mục nào' });
      await bao(c, 'Bật mục muốn thêm, hoặc bấm Không cần mục nào.');
      await c.check('#m-mau-lau-ban');
      await c.click(M + act('mau-add'));
      await bao(c, 'Đã thêm 1 mục của bảng mẫu.');
      await c.dung('chỉ Lau bàn có lại, tính từ hôm nay', () => [T.du('chores', 'mau-lau-ban').since, T.du('rewards', 'gia-noi-tuc')], ['2026-11-23', null]);
      await hoanTac(c, hai);
      await c.click(act('price-menu'));
      await c.click(M + act('mau-form'));
      await c.click(M + act('mau-skip'));
      await bao(c, 'App không mời thêm các mục này nữa.');
      await c.dung('menu ⋯ vẫn mở lại được đủ các mục', async n => { const q = await import('/js/quy-dinh.js'); return [q.sampleAdds().length, q.sampleAdds(true).length === n]; }, [0, true], con);
      await soDu(c, 'không đổi', 140000, -40000);
    },
  },
  // Form việc nhà và mục giá: đổi loại thì chỉ còn dòng của loại đó, hai lựa chọn trái nhau không cùng bật, chọn hình khác.
  {
    ten: 'quy-dinh-form',
    async chay(c) {
      const hien = ids => c.lay(ids => ids.filter(id => { const x = document.getElementById(id); return x && !x.closest('[hidden]'); }), ids);
      await c.go('/#quy-dinh');
      await c.click(act('price-form', { kind: 'penalty' }));
      const O = ['pprice', 'pagain', 'pall', 'pweek', 'pnote', 'pskip'];
      await c.dung('lỗi bị phạt', x => x, ['pprice', 'pagain', 'pall', 'pweek'], await hien(O));
      await c.check('#pweek');
      await c.dung('mất tiền cả tuần thì không có ô số tiền', x => x, ['pall', 'pweek'], await hien(O));
      await c.check('#pall');
      await c.dung('hai cách trừ trái nhau không cùng bật', () => [document.querySelector('#pall').checked, document.querySelector('#pweek').checked], [true, false]);
      await c.fill({ '#pkind': 'gift' }, 'đổi sang phiếu thưởng');
      await c.dung('phiếu thưởng', x => x, ['pprice', 'pnote', 'pskip'], await hien(O));
      await c.fill({ '#pkind': 'fee' }, 'đổi sang phí sử dụng');
      await c.dung('phí sử dụng chỉ có giá', x => x, ['pprice'], await hien(O));
      await c.click(M + act('ico-toggle'), { label: 'mở bảng chọn hình' });
      await c.dung('bảng hình mở', () => document.querySelector('#modal .ico-pick').hidden, false);
      const hinh = await c.lay(() => [...document.querySelectorAll('#modal input[name="pico"]')].find(x => !x.checked).value);
      await c.check(`#modal input[name="pico"][value="${hinh}"]`, true, 'chọn hình khác');
      await c.fill({ '#pname': 'Đi bơi', '#pprice': '30000' });
      await c.click(M + act('price-save'));
      await c.dung('mục mới đúng loại, giá, hình; không dính lựa chọn của loại khác', () => { const x = Object.values(T.du('rewards')).find(r => r.name === 'Đi bơi'); return [x.kind, x.price, x.icon, 'all' in x, 'week' in x]; }, ['fee', 30000, hinh, false, false]);
      // Việc nhà: loại việc, chuẩn bị cho học chính hay học thêm, ai làm.
      await c.click(act('chore-form', { kind: 'each' }));
      const V = ['cmoney', 'cslot', 'cimp', 'cunlock', 'cclaim', 'cshared', 'cprep', 'cprepsch'];
      const each = await hien(V);
      await c.check('#cclaim'); await c.check('#cshared');
      await c.check('#cprep'); await c.check('#cprepsch');
      await c.dung('mỗi cặp chỉ bật một', () => ['cclaim', 'cshared', 'cprep', 'cprepsch'].map(x => document.getElementById(x).checked), [false, true, false, true]);
      await c.click(M + act('chore-save'), { label: 'lưu khi chưa có tên' });
      await bao(c, 'Nhập tên việc nhé.');
      await c.fill({ '#cname': 'Soạn sách', '#cmoney': '' });
      await c.click(M + act('chore-save'), { label: 'Việc được thưởng chưa ghi tiền' });
      await bao(c, 'Nhập số tiền mỗi lần, hoặc chọn Loại việc là Việc phải làm.');
      await c.fill({ '#cmoney': '3000', '#cslot': 'toi' });
      await c.check('#modal input[name="cday"][value="0"]', false, 'bỏ Chủ nhật');
      await c.click(M + act('chore-save'));
      await c.dung('việc lưu đúng', () => { const x = Object.values(T.du('chores')).find(r => r.name === 'Soạn sách'); return [x.kind, x.money, x.slot, x.days, x.prep, !!x.shared, !!x.claim]; }, ['must', 3000, 'toi', [1, 2, 3, 4, 5, 6], 'school', true, false]);
      await c.click(act('chore-form', { kind: 'fun' }));
      const fun = await hien(V);
      await c.dung('việc thích làm không có ô tiền', x => [x[0].includes('cmoney'), x[1].includes('cmoney')], [true, false], [each, fun]);
    },
  },
  // Nhà mới chưa có việc nào: thêm bảng mẫu bằng một nút. Nhà dùng bảng cũ: gợi ý bản mới, bỏ qua được, hoàn tác được; việc có tiền chuyển sang việc phải làm.
  {
    ten: 'bang-mau-moi',
    sua: ls => { const d = data(ls); Object.assign(d, { chores: {}, rewards: {}, done: {}, ledger: {} }); ls[MAIN] = JSON.stringify(d); return ls; },
    async chay(c) {
      await c.go('/');
      const dau = await anh(c);
      await c.click('#app ' + act('seed'), { nth: 0, label: 'thêm việc nhà mẫu' });
      await bao(c, 'Đã thêm việc nhà và các mục thưởng, phạt mẫu.');
      await c.dung('đủ bảng mẫu', async () => { const q = await import('/js/quy-dinh.js'); return [q.sampleAdds(true).length, Object.keys(T.du('chores')).length > 15, Object.keys(T.du('rewards')).length >= 15]; }, [0, true, true]);
      await hoanTac(c, dau);
    },
  },
  {
    ten: 'bang-mau-cu',
    sua: ls => {
      const d = data(ls); for (const k of Object.values(d.kids)) { k.tableVer = 1; delete k.tableFull; }
      for (const [id, x] of Object.entries(d.chores)) if (x.kind === 'must' && !(x.money > 0)) { if (id === 'mau-gap-chan-don-giuong') x.money = 2000; else delete d.chores[id]; }
      ls[MAIN] = JSON.stringify(d); return ls;
    },
    async chay(c) {
      await c.go('/#quy-dinh');
      const dau = await anh(c), so = await c.lay(() => [T.so('k-su'), T.so('k-sa')]);
      await c.click(act('table-update'), { label: 'Xem thay đổi' });
      await bamHaiLan(c, M + act('table-skip'), 'không dùng bản này');
      await bao(c, 'Đã bỏ qua bản này, quy định giữ nguyên.');
      await c.dung('gợi ý mất, việc nhà như cũ', () => [T.dem(`[data-act="table-update"]`), Object.values(T.du('kids')).map(k => k.tableVer)], [0, [2, 2]]);
      await hoanTac(c, dau);
      await c.dung('gợi ý hiện lại', () => T.dem(`[data-act="table-update"]`), 1);
      await c.click(act('weekly-convert'), { label: 'chuyển sang việc phải làm' });
      await bao(c, 'Đã chuyển 1 việc sang việc phải làm.');
      await c.dung('Gấp chăn thành việc phải làm: các ngày cũ giữ nguyên, riêng Sa hôm nay đã gấp chăn nên đủ việc, +15.000đ', () => [T.du('chores', 'mau-gap-chan-don-giuong').money, [T.so('k-su'), T.so('k-sa')]], [0, [so[0], so[1] + 15000]]);
    },
  },
  // ---------- tài khoản ----------
  // Mục tiêu tiết kiệm: chưa đủ tiền thì chưa mua được; mua thì trừ đúng giá; đưa về thì trả lại tiền; đang âm thì phần nợ tính vào phần còn thiếu.
  {
    ten: 'muc-tieu',
    async chay(c) {
      await c.go('/#tai-khoan');
      await c.dung('Su chưa đủ 500.000đ thì chưa có nút Mua', () => T.dem('[data-act="goal-buy"]'), 0);
      await c.click(act('goal-form', { id: 'g1' }));
      await c.fill({ '#gprice': '100000' }, 'giá còn 100.000đ');
      await c.click(M + act('goal-save'));
      const du = await anh(c), mua = () => bamHaiLan(c, act('goal-buy', { id: 'g1' }), 'mua Bộ Lego');
      await c.click(act('goal-buy', { id: 'g1' }), { label: 'bấm Mua một lần' });
      await soDu(c, 'bấm một lần thì chưa mua', 140000, -40000);
      await c.click(act('goal-buy', { id: 'g1' }), { label: 'bấm lần nữa: mua' });
      await bao(c, 'Su đã đạt mục tiêu “Bộ Lego”!');
      await soDu(c, 'sau khi mua', 40000, -40000);
      await hoanTac(c, du);
      await bao(c, 'Đã hoàn tác. Su vẫn còn 140.000đ.');
      await mua();
      await c.click(act('sec-toggle', { key: 'goal-done' }));
      await c.click(act('goal-done', { id: 'g1' }));
      await c.click(M + act('goal-back'));
      await bao(c, '“Bộ Lego” lại là mục tiêu đang để dành.');
      await soDu(c, 'đưa về thì trả lại tiền', 140000, -40000);
      await mua();
      await c.click(act('goal-done', { id: 'g1' }));
      await c.click(M + act('goal-drop'));
      await bao(c, 'Đã xoá “Bộ Lego” khỏi danh sách Đã đạt.');
      await coMuc(c, 'mục tiêu đã xoá', 'goals', 'g1', false);
      await soDu(c, 'khoản mua vẫn còn', 40000, -40000);
      await c.click('#toast button', { label: 'hoàn tác xoá khỏi danh sách' });
      // Huỷ khoản mua ở Lịch sử thì mục tiêu cũng về đang để dành.
      const lid = await c.lay(() => T.du('goals', 'g1').lid);
      await bamHaiLan(c, act('ledger-undo', { id: lid }), 'huỷ khoản mua ở Lịch sử');
      await bao(c, 'Đã huỷ mục này, “Bộ Lego” lại là mục tiêu đang để dành.');
      await soDu(c, 'huỷ khoản mua thì trả lại tiền', 140000, -40000);
      await c.click(act('acct-kid', { kid: 'k-sa' }));
      await c.dung('Sa đang âm 40.000đ: Sách truyện 150.000đ còn thiếu 190.000đ', () => T.chu('.goal').includes('Còn thiếu 190.000đ'));
      const truoc = await anh(c);
      await c.click(act('goal-form', { id: 'g3' }));
      await bamHaiLan(c, M + act('goal-del'), 'xoá mục tiêu Hộp bút');
      await bao(c, 'Đã xoá mục tiêu.');
      await coMuc(c, 'mục tiêu đã xoá', 'goals', 'g3', false);
      await hoanTac(c, truoc);
    },
  },
  // Ghi cho con: không cho con mua khi chưa đủ tiền, mỗi mục mỗi ngày tối đa 1 giờ, phiếu nghỉ chỉ cho hôm nay hoặc ngày sau, phạt mất tiền cả tuần khi tuần chưa kiếm được gì.
  {
    ten: 'ghi-cho-con',
    async chay(c) {
      await c.go('/#tai-khoan');
      const dau = await anh(c);
      await c.check('input[name="akind"][value="spend"]');
      await c.fill({ '#amins': '30' }, 'mua 30 phút');
      await c.click(act('acct-preset', { id: 'gia-xem-tv' }), { label: 'Su mua Xem TV 30 phút' });
      await bao(c, 'Đã trừ 25.000đ của Su (Xem TV 30 phút). Còn 115.000đ.');
      await c.fill({ '#amins': '60' }, 'mua thêm 1 giờ');
      await c.click(act('acct-preset', { id: 'gia-xem-tv' }), { label: 'Su mua thêm 1 giờ' });
      await bao(c, 'Hôm nay Su chỉ còn mua được 30 phút Xem TV (mỗi ngày tối đa 1 giờ).');
      await soDu(c, 'chỉ trừ lần đầu', 115000, -40000);
      const id = await c.lay(() => Object.entries(T.du('ledger')).find(([, l]) => l.note === 'Xem TV 30 phút' && l.at.startsWith('2026-11-23'))[0]);
      await bamHaiLan(c, act('ledger-undo', { id }), 'huỷ ở Lịch sử');
      await bao(c, 'Đã huỷ mục này.');
      await c.dung('huỷ xong, mọi dữ liệu y như đầu', t => T.lech(t), [], dau);
      // Phiếu nghỉ việc nhà.
      await c.click(act('acct-preset', { id: 'gia-mot-ngay-khong-lam-viec-nha' }), { label: 'đổi phiếu nghỉ việc nhà' });
      await c.fill({ '#askip': '2026-11-22' }, 'gõ nhầm hôm qua');
      await c.click(M + act('acct-preset', { go: '1' }));
      await bao(c, 'Phiếu nghỉ chỉ dùng cho hôm nay hoặc một ngày sau.');
      await soDu(c, 'chưa trừ', 140000, -40000);
      await c.fill({ '#askip': '2026-11-24' }, 'phiếu cho ngày mai');
      await c.click(M + act('acct-preset', { go: '1' }));
      await soDu(c, 'đã đổi phiếu 20.000đ', 120000, -40000);
      await c.dung('ngày mai Su được miễn việc phải làm', () => T.L.skipOn('k-su', T.L.S && new Date(2026, 10, 24)), true);
      await hoanTac(c, dau);
      // Sa đang âm tiền.
      await c.click(act('acct-kid', { kid: 'k-sa' }));
      await c.fill({ '#amins': '30' });
      await c.click(act('acct-preset', { id: 'gia-xem-tv' }), { label: 'Sa mua Xem TV khi đang âm' });
      await bao(c, 'Sa chỉ còn −40.000đ, chưa đủ để mua Xem TV 30 phút (25.000đ).');
      await c.fill({ '#aamt': '5000', '#anote': 'Mua bút' });
      await c.click(act('acct-custom'));
      await bao(c, 'Sa chỉ còn −40.000đ, chưa đủ để chi 5.000đ.');
      await c.check('input[name="akind"][value="penalty"]');
      await c.click(act('acct-preset', { id: 'gia-danh-nhau' }), { label: 'phạt mất tiền cả tuần' });
      await bao(c, 'Tuần này Sa chưa kiếm được đồng nào, không có gì để trừ.');
      await c.dung('không ghi gì', t => T.lech(t), [], dau);
      // Dòng chờ bố duyệt ở Tài khoản dẫn sang đầu màn Hôm nay của con đó.
      await c.click(act('acct-kid', { kid: 'k-su' }));
      await c.click('#app ' + act('tin-kid', { kid: 'k-su' }), { label: 'bấm 2 mục chờ bố duyệt' });
      await c.dung('sang Hôm nay, có nút Duyệt', () => [location.hash, T.dem('[data-act="merit-ok"]') > 0], ['#hom-nay', true]);
    },
  },
  // Lịch sử dài: 30 dòng đầu, Xem thêm hiện hết; bấm một dòng để đọc đủ chữ.
  {
    ten: 'lich-su-dai',
    sua: ls => { const d = data(ls); for (let i = 0; i < 40; i++) d.ledger['dai' + i] = { kid: 'k-su', amount: i % 2 ? 1000 : -1000, kind: i % 2 ? 'bonus' : 'spend', note: 'Khoản thử số ' + i, at: `2026-11-1${6 + (i % 3)}T0${i % 10}:00:00.000Z` }; ls[MAIN] = JSON.stringify(d); return ls; },
    async chay(c) {
      await c.go('/#tai-khoan');
      await soDu(c, 'không đổi vì cộng trừ bằng nhau', 140000, -40000);
      await c.dung('30 dòng đầu', () => T.dem('[data-act="hist-row"]'), 30);
      const n = await c.lay(async () => (await import('/js/tai-khoan.js')).statement?.('k-su').length);
      await c.click(act('hist-all'));
      await c.dung('hiện hết', () => [T.dem('[data-act="hist-row"]'), T.dem('[data-act="hist-all"]')], [n ?? 51, 0]);
      await c.click(act('hist-row'), { nth: 3, label: 'bấm một dòng' });
      await c.dung('dòng đó mở ra', () => T.dem('[data-act="hist-row"][aria-expanded="true"]'), 1);
      await c.click(act('hist-row'), { nth: 3, label: 'bấm lần nữa' });
      await c.dung('dòng đó gập lại', () => T.dem('[data-act="hist-row"][aria-expanded="true"]'), 0);
    },
  },

  // ---------- con xin, thêm nhanh, vuốt ----------
  // Con huỷ yêu cầu việc thích làm; bố bấm Không rồi hoàn tác; con chỉ xoá được bài do mình ghi.
  {
    ten: 'con-xin-huy',
    sua: (ls, { pinHash, PIN }) => { const d = data(ls); d.paid.caidat = { ...d.paid.caidat, pin: pinHash(PIN) }; ls[MAIN] = JSON.stringify(d); ls['be-cham-ngoan-role'] = JSON.stringify({ local: 'k-su' }); return ls; },
    async chay(c) {
      await c.go('/');
      const dau = await anh(c);
      await c.click('#km ' + act('fun-form', { ask: 'xin-a1' }), { nth: 0, label: 'con mở yêu cầu đã gửi' });
      await bamHaiLan(c, M + act('fun-cancel', { id: 'xin-a1' }), 'con huỷ yêu cầu');
      await bao(c, 'Đã huỷ yêu cầu.');
      await coMuc(c, 'yêu cầu đã huỷ', 'paid', 'xin-a1', false);
      await hoanTac(c, dau);
      // Mã PIN: Enter để gửi, gõ sai thì vẫn là máy của con.
      await c.click('#km ' + act('role-parent'));
      await c.fill({ '#pin': '9999' });
      await c.key('#pin', 'Enter', 'mã sai rồi Enter');
      await c.dung('vẫn là máy của con', () => T.L.deviceRole(), 'k-su');
      await c.fill({ '#pin': '1234' });
      await c.key('#pin', 'Enter', 'mã đúng rồi Enter');
      await c.dung('thành máy bố mẹ', () => T.L.deviceRole(), 'parent');
      await c.reload('máy bố mẹ mở lại app');
      const bo = await anh(c);
      await c.click(act('fun-no', { id: 'xin-a1' }));
      await bao(c, 'Không duyệt “Đọc truyện tranh” của Su.');
      await coMuc(c, 'yêu cầu đã bỏ', 'paid', 'xin-a1', false);
      await hoanTac(c, bo);
      await bao(c, 'Đã hoàn tác, mục này lại chờ duyệt.');
      // Thêm nhanh bằng phím Enter; vuốt dải ngày; Escape đóng form.
      await c.click(act('quick-add'), { nth: 0 });
      await c.fill({ '#qname': 'Gấp khăn tắm' });
      await c.key('#qname', 'Enter', 'Enter để thêm');
      await c.dung('việc mới có trong hôm nay', () => Object.values(T.du('chores')).filter(x => x.name === 'Gấp khăn tắm').map(x => x.since), ['2026-11-23']);
      await hoanTac(c, bo);
      await bao(c, 'Đã bỏ việc vừa thêm.');
      await moDai(c);
      const dai = () => T.chu('[data-swipe]'), nay = await c.lay(dai);
      await c.vuot('[data-swipe]', 90, 'vuốt sang phải: tuần trước');
      await c.dung('dải ngày của tuần 16/11 tới 22/11', nay => { const x = T.chu('[data-swipe]'); return [x !== nay, x.includes('16'), x.includes('22'), x.includes('23')]; }, [true, true, true, false], nay);
      await c.vuot('[data-swipe]', -90, 'vuốt sang trái: về tuần này');
      await c.dung('lại là tuần này', dai, nay);
      await c.fill({ '#day-pick': '2026-11-20' }, 'chọn ngày 20/11');
      await c.dung('màn của ngày 20/11', () => [T.L.UI.date.getDate(), T.chu('#app .day-head').includes('20')], [20, true]);
      await c.click(act('page-add'), { optional: true });
      await c.key('body', 'Escape', 'Escape đóng form');
      await c.dung('form đã đóng', () => document.getElementById('modal').hidden);
    },
  },
  // ---------- các lỗi đã sửa ở Hôm nay ----------
  // Việc phải làm "3 lần mỗi tuần": hôm nay chưa làm thì ngày vẫn đủ việc, vì cuối tuần còn kịp.
  {
    ten: 'lan-moi-tuan',
    sua: sua(d => { const m = d.done['2026-11-23']['k-su'] = { ...d.done['2026-11-23']['k-su'] }; for (const [id, x] of Object.entries(d.chores)) if (x.kind === 'must' && !x.money && x.kids.includes('k-su') && x.days.includes(1)) m[id] = 0.5; }),
    async chay(c) {
      await c.go('/#quy-dinh');
      await soDu(c, 'hôm nay Su đủ việc, thêm 15.000đ', 155000, -40000);
      await c.click(act('page-add'));
      await c.click(M + act('chore-form', { kind: 'week' }));
      await c.fill({ '#cname': 'Chạy bộ', '#cpw': '3' });
      await c.check('#modal input[name="ckid"][value="k-sa"]', false, 'chỉ giao cho Su');
      await c.click(M + act('chore-save'));
      await soDu(c, 'thêm việc 3 lần mỗi tuần', 155000, -40000);
      await c.gio('2026-11-24T08:00:00+07:00', 'sang thứ Ba');
      await soDu(c, 'thứ Hai vẫn là ngày đủ việc', 155000, -40000);
      await c.gio('2026-11-29T21:00:00+07:00', 'tối Chủ nhật, cả tuần chưa chạy buổi nào');
      await soDu(c, 'thứ Hai lúc đó còn kịp nên vẫn đủ việc', 155000, -40000);
    },
  },
  // Xem cả tuần: việc đọc sách hỏi đã đọc gì rồi mới tính tiền; lùi về tuần trước thì chữ nói về tuần đó.
  {
    ten: 'xem-ca-tuan',
    async chay(c) {
      await c.go('/#hom-nay');
      await c.click(act('today-menu'));
      await c.click(M + act('today-mode', { v: 'week' }));
      const truoc = await anh(c);
      await c.click(act('grid-tick', { kid: 'k-su', chore: 'mau-doc-sach-30-phut', d: '2026-11-23' }), { label: 'bấm ô Đọc sách của Su' });
      await c.dung('hỏi đã đọc gì, chưa tính', t => [T.dem('#rwhat'), T.lech(t)], [1, []], truoc);
      await c.fill({ '#rwhat': 'Dế Mèn phiêu lưu ký', '#rpages': '999' });
      await c.click(M + act('num-step', { t: 'rpages', n: '1' }), { label: 'bấm + khi đã 999 trang' });
      await c.dung('số trang dừng ở 999, đúng số sẽ lưu', () => document.querySelector('#rpages').value, '999');
      await c.fill({ '#rpages': '10' });
      await c.click(M + act('read-save'));
      await soDu(c, 'đọc sách được 10.000đ', 150000, -40000);
      await c.dung('nhớ đọc gì, bao nhiêu trang', () => T.du('done', '2026-11-23')['k-su']['mau-doc-sach-30-phut~r'], { what: 'Dế Mèn phiêu lưu ký', pages: 10 });
      await c.click(act('grid-week', { n: '-7' }), { label: 'lùi về tuần trước' });
      await c.dung('tuần trước ghi Tuần đó, không ghi Tuần này', () => { const x = T.chu('#app .slots, #app .wgrid, #app .wk-sum, #app .card'); return [x.includes('Tuần đó') || x.includes('tuần đó'), /tuần này kiếm|Tuần này \d/.test(x)]; }, [true, false]);
    },
  },
  // … nghỉ học ở menu ⋯ theo đúng con đang xem; ngày nghỉ không ghi lý do gọi đúng tên.
  {
    ten: 'nghi-hoc-dung-con',
    sua: sua(d => { d.events['ev-sa'] = { name: 'Sa nghỉ ốm', icon: '🏖️', kind: 'holiday', from: '2026-11-26', kids: ['k-sa'] }; }),
    async chay(c) {
      await c.go('/#hom-nay');
      await moDai(c);
      await c.click(act('day-set', { d: '2026-11-26' }));
      await c.click(act('today-menu'));
      await c.dung('dòng menu ghi tên Su', () => T.chu('#modal [data-act="dayoff-form"] .t'), 'Thứ 5 26/11 Su nghỉ học');
      await c.click(M + act('dayoff-form'));
      await c.dung('form ngày nghỉ mới của Su, không phải ngày nghỉ của Sa', () => [document.querySelector('#ename').value, [...document.querySelectorAll('#modal input[name=ekid]:checked')].map(x => x.value)], ['', ['k-su']]);
      await c.fill({ '#eoff': 'both' });
      await c.click(M + act('event-save'));
      await c.dung('ngày nghỉ của Sa còn nguyên, Su có ngày nghỉ riêng', () => [T.du('events', 'ev-sa').kids, Object.values(T.du('events')).filter(e => e.kind === 'holiday' && e.from === '2026-11-26' && e.kids?.join() === 'k-su').map(e => e.off)], [['k-sa'], ['both']]);
      await c.dung('gọi đúng tên Nghỉ cả hai', () => T.chu('#app').includes('Nghỉ cả hai'));
    },
  },
  // Môn ở trường trùng tên buổi học thêm (Sa: Toán): hạn nộp theo tiết ở trường; chỉ nghỉ học thêm thì bài ở trường vẫn phải nộp.
  {
    ten: 'mon-trung-ten',
    sua: sua(d => { d.events.nghit = { name: 'Cô gia sư bận', icon: '🏖️', kind: 'holiday', off: 'lessons', from: '2026-11-25', kids: ['k-sa'] }; }),
    async chay(c) {
      await c.go('/#lich-hoc');
      await c.click(act('learn-kid', { kid: 'k-sa' }));
      await c.click(act('page-add'));
      await c.fill({ '#ttitle': 'Bài tập Toán SGK trang 30' });
      await c.click(M + act('task-subj', { v: 'Toán' }));
      const thu = await c.lay(() => { const h = document.querySelector('#tdue').value, t = T.du('timetables', 'k-sa'); return [h, t.rows.some(r => r.d[new Date(h + 'T00:00').getDay()] === 'Toán')]; });
      await c.dung('hạn nộp rơi vào ngày có tiết Toán ở trường', x => x[1], true, thu);
      await c.fill({ '#tdue': '2026-11-25' });
      await c.click(M + act('task-save'));
      await c.dung('ngày chỉ nghỉ học thêm: bài ở trường không bị mờ', () => [...document.querySelectorAll('.item.task')].filter(e => e.textContent.includes('Toán SGK')).map(e => e.classList.contains('off')), [false]);
    },
  },
  // Để app mở qua đêm: sang ngày mới thì màn sang ngày mới, sáng thì mở bản tin, ngày hôm qua được chốt; đang gõ dở form thì không chen ngang.
  {
    ten: 'qua-dem',
    async chay(c) {
      await c.go('/#hom-nay');
      await c.gio('2026-11-24T00:10:00+07:00', 'quá nửa đêm');
      await c.dung('màn sang 24/11, chưa mở bản tin', () => [T.L.UI.date.getDate(), T.L.UI.todayMode], [24, 'day']);
      await c.dung('ngày 23/11 đã chốt việc phải làm', () => ['k-su', 'k-sa'].map(k => Array.isArray(T.du('done', '2026-11-23')?.[k]?.['~need'])), [true, true]);
      await soDu(c, 'qua đêm', 140000, -40000);
      await c.click(act('quick-add'), { nth: 0, label: 'đang gõ dở form' });
      await c.fill({ '#qname': 'Tưới cây' });
      await c.gio('2026-11-24T06:30:00+07:00', 'sáng ra, form còn mở');
      await c.dung('không chen ngang form', () => [document.getElementById('modal').hidden, document.querySelector('#qname').value], [false, 'Tưới cây']);
      await c.key('#qname', 'Escape', 'đóng form');
      await c.gio('2026-11-24T06:31:00+07:00', 'đóng form rồi');
      await c.dung('bản tin sáng tự mở', () => T.L.UI.todayMode, 'tin');
    },
  },
  // Máy của con buổi sáng: bấm Bố mẹ rồi Huỷ thì bản tin vẫn đóng được; số Tuần này ở bản tin và ở Tài khoản là một.
  {
    ten: 'ban-tin-con-pin',
    gio: '2026-11-24T07:15:00+07:00',
    sua: (ls, { pinHash, PIN }) => CON(ls, d => { d.ledger['l-thuong'] = { kid: 'k-su', amount: 30000, kind: 'bonus', note: 'Giúp bà nấu cơm', icon: '⭐', at: '2026-11-23T04:00:00.000Z' }; })(pinHash(PIN)),
    async chay(c) {
      const tuan = sel => c.lay(sel => (/(\+[\d.]+đ)\s*Tuần này|Tuần này\s*(\+[\d.]+đ)/.exec(T.chu(sel)) || []).slice(1).find(Boolean), sel);
      await c.go('/');
      await c.dung('bản tin của con tự mở', () => T.dem('#km .km-tin'), 1);
      const tin = await tuan('#km .tin-money-k');
      await c.click('#km ' + act('role-parent'));
      await c.click(M + act('close'), { nth: 0, label: 'bấm Huỷ ở form mã PIN' });
      await c.click('#km ' + act('km-tin-close'), { nth: 0, optional: true, label: 'đóng bản tin' });
      await c.dung('về tab Hôm nay', () => [T.dem('#km .km-tin'), T.dem('#km [data-act="tick"]') > 0], [0, true]);
      await c.check('#km input[name="kmtab"][value="acct"]');
      await c.dung('Tuần này ở hai chỗ là một', x => x[0] === x[1] && x[0], '+30.000đ', [tin, await tuan('#km .stat2')]);
    },
  },
  // Nhà một con: đang xem bản tin mà giữ nút thoát Chế độ cho bé, lần sau vào lại là tab Hôm nay, không phải bản tin.
  {
    ten: 'mot-con',
    sua: sua(d => { delete d.kids['k-sa']; }),
    async chay(c) {
      await c.go('/#hom-nay');
      await c.click(act('today-menu'));
      await c.click(M + act('km-open'));
      await c.dung('nhà một con thì vào thẳng màn của con', () => [document.getElementById('km').hidden, T.dem('#km [data-act="tick"]') > 0], [false, true]);
      await c.click('#km ' + act('km-tin'), { nth: 0, label: 'mở bản tin của con' });
      await c.hold('#km [data-hold]', 1400, 'giữ nút thoát');
      await c.dung('đã thoát', () => document.getElementById('km').hidden);
      await c.click(act('today-menu'));
      await c.click(M + act('km-open'));
      await c.dung('vào lại là tab Hôm nay', () => T.dem('#km .km-tin'), 0);
    },
  },
  // Nút bấm hai lần: lần bấm đầu của con này không tính cho con khác, của file này không tính cho file khác, hết 4 giây thì chữ trên nút trở lại.
  {
    ten: 'bam-hai-lan',
    sua: sua(d => { for (const k of ['k-su', 'k-sa']) d.ledger['tuan-' + k] = { kid: k, amount: 30000, kind: 'bonus', note: 'Thưởng thêm', icon: '⭐', at: '2026-11-23T04:00:00.000Z' }; }),
    async chay(c) {
      await c.go('/#tai-khoan');
      const dau = await anh(c), nut = act('acct-preset', { id: 'gia-danh-nhau' }), chu = () => T.chu('[data-act="acct-preset"][data-id="gia-danh-nhau"]');
      const goc = await c.lay(chu);
      await c.click(nut, { label: 'Su: bấm phạt lần 1' });
      await c.dung('nút hỏi lại, ghi tên Su', () => T.chu('[data-act="acct-preset"][data-id="gia-danh-nhau"]').startsWith('Bấm lần nữa: Su mất'));
      await c.click(act('acct-kid', { kid: 'k-sa' }));
      await c.click(nut, { label: 'Sa: bấm phạt lần 1' });
      await c.dung('chưa trừ ai', t => T.lech(t), [], dau);
      await c.nghi(4300);
      await c.dung('hết 4 giây, nút trở lại như cũ', chu, goc);
      await c.click(nut, { label: 'bấm lại, là lần 1' });
      await c.dung('vẫn chưa trừ', t => T.lech(t), [], dau);
      // Phiếu miễn phí vẫn đổi được khi đang âm tiền.
      await c.check('input[name="akind"][value="spend"]');
      await c.click(act('acct-preset', { id: 'gia-moi-ban-den-choi' }), { label: 'Sa đổi phiếu miễn phí khi đang âm' });
      await bao(c, 'Đã đổi “Mời bạn đến chơi” cho Sa, miễn phí.');
      await soDu(c, 'phiếu miễn phí không trừ tiền', 170000, -10000);
    },
  },
  // Con nộp tối đa 10 file mỗi bài; bấm × ở file này rồi × ở file khác thì không mất file nào; cô xoá bài thì file của con cũng xoá.
  {
    ten: 'nop-nhieu-file',
    sua: (ls, { pinHash, PIN }) => CON(ls, (d, ls) => {
      const k = 'misa-misu-so:lop-' + d.paid['lop-k-su-1'].code, so = JSON.parse(ls[k]);
      so.tasks = { ...(so.tasks || {}), 'hw-thu': { title: 'Bài tập trang 12, 13', notes: '', due: '2026-11-26', steps: [], links: [], files: [], at: '2026-11-23T03:00:00.000Z' } }; ls[k] = JSON.stringify(so);
    })(pinHash(PIN)),
    async chay(c, { diem }) {
      const sub = () => T.lop('lop-k-su-1').tasks['hw-thu'].sub.length;
      await c.go('/');
      await c.check('#km input[name="kmtab"][value="learn"]');
      await c.click('#km ' + act('learn-tab', { v: 'hoc-them' }));
      await c.click('#km [data-act="hw-view"][data-id$="~hw-thu"]', { nth: 0 });
      await c.files('#sub-file', [1, 2, 3, 4, 5, 6, 7, 8].map(ANH), 'tải lên 8 ảnh');
      await c.click(M + act('sub-del'), { nth: 0, label: 'bấm × ở ảnh 1' });
      await c.click(M + act('sub-del'), { nth: 1, label: 'bấm × ở ảnh 2' });
      await c.dung('mỗi ảnh mới bấm một lần nên còn đủ', sub, 8);
      await c.files('#sub-file', [9, 10, 11, 12].map(ANH), 'thêm 4 ảnh nữa');
      await bao(c, 'Mỗi bài nộp tối đa 10 file: đã nhận 2 file, còn 2 file chưa thêm được.');
      await c.dung('con thấy đúng 10 ảnh, sổ có 10 ảnh', () => [T.dem('#modal .sub-thumb'), T.lop('lop-k-su-1').tasks['hw-thu'].sub.length], [10, 10]);
      await c.click(M + act('task-done'));
      await c.go('/?lop=' + lopCode(diem, 'lop-k-su-1'), 'cô mở sổ');
      await c.click(act('t-tab', { v: 'bai' }));
      await c.click(act('hw-form', { id: 'hw-thu' }), { nth: 0 });
      await bamHaiLan(c, M + act('hw-del'), 'cô xoá bài');
      await c.dung('còn bấm Hoàn tác được thì file còn', n => n, 10, await TEP(c));
      await c.reload('cô đóng app rồi mở lại');
      await c.dung('bài và mọi file đã xoá', async n => [Object.keys(JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => k.startsWith('misa-misu-so:') && k.includes(location.search.slice(5))))).tasks || {}).length, n], [0, 0], await TEP(c));
    },
  },
  // Sổ bật học phí mà chưa ghi mức học phí: không chỗ nào báo chưa đóng.
  {
    ten: 'chua-ghi-hoc-phi',
    gio: '2026-11-24T07:15:00+07:00',
    sua: ls => { const d = data(ls), k = 'misa-misu-so:lop-' + d.paid['lop-k-su-0'].code, so = JSON.parse(ls[k]); delete so.info.paid; ls[k] = JSON.stringify(so); d.paid['lop-k-su-0'].fee = 0; ls[MAIN] = JSON.stringify(d); return ls; },
    async chay(c) {
      const co = () => /Chưa đóng HP|Còn thiếu HP|chưa đóng/i.test([...document.querySelectorAll('#app .so-today, #app .due, #app .tin-need')].filter(x => x.textContent.includes('Cô Thảo')).map(x => x.textContent).join(' '));
      await c.go('/');
      await c.dung('bản tin không báo chưa đóng học phí cô Thảo', co, false);
      await c.click('.tin-go', { nth: 0, optional: true, label: 'sang Hôm nay' });
      await c.dung('Hôm nay cũng không', co, false);
      await c.go('/#lich-hoc');
      await c.click(act('learn-tab', { v: 'hoc-them' }));
      await c.dung('Học thêm cũng không', co, false);
    },
  },

  // ---------- bản in ----------
  // Đếm trang giấy thật (in ra PDF): kế hoạch tuần mỗi con một trang, thời khoá biểu kể cả khi học thêm nhiều một trang, bảng giá một trang.
  {
    ten: 'in-mot-trang',
    sua: sua(d => {
      const t = d.timetables['k-su']; while (t.rows.length < 9) t.rows.push({ ...t.rows[t.rows.length - 1] });
      for (let i = 0; i < 6; i++) d.lessons['them' + i] = { kid: 'k-su', name: 'Môn thêm ' + (i + 1), day: i + 1, s: '17:00', e: '18:30', where: 'Nhà cô giáo ở đầu phố' };
    }),
    async chay(c) {
      await c.go('/#hom-nay');
      await c.click(act('today-menu'));
      await c.click(M + act('sheet-open'));
      await c.click(M + act('print'), { nth: 0, label: 'in kế hoạch tuần của hai con' });
      await c.dung('hai con là hai trang', n => n, 2, await c.soTrang());
      await c.click(X, { optional: true });
      await c.hash('#lich-hoc');
      await c.click(act('learn-kid', { kid: 'k-su' }));
      await c.check('input[name="truong"][value="tkb"]');
      await c.click(act('tkb-print', { kid: 'k-su' }), { nth: 0 });
      await c.dung('thời khoá biểu 9 tiết và lịch học thêm kín tuần: một trang', n => n, 1, await c.soTrang());
      await c.hash('#quy-dinh');
      await c.click(act('price-menu'));
      await c.click(M + act('prices-print'));
      await c.dung('bảng giá: một trang', n => n, 1, await c.soTrang());
    },
  },

  // ---------- mạng, mở gia đình ----------
  // Mạng chậm hay không kết nối được: nói rõ và có Thử lại, không bao giờ hiện thành nhà trống có nút Thêm con.
  {
    ten: 'mang-cham',
    fb: ({ diem, firestoreFromLs }) => firestoreFromLs(diem.ls, FAM), loi: 'cham',
    async chay(c) {
      const man = () => [T.chu('#app h2'), T.dem('[data-setup="retry"]'), T.dem('[data-act="kid-form"]')];
      await c.go(`/?gd=${FAM}#gia-dinh`);
      await c.dung('mấy giây đầu: màn chờ', man, ['Đang mở Misa Misu…', 0, 0]);
      await c.nghi(10200, 'quá 10 giây chưa có dữ liệu');
      await c.dung('nói rõ là mạng chậm', man, ['Mạng chậm, chưa tải được dữ liệu của nhà', 1, 0]);
      await c.firebase();
      await c.click('[data-setup="retry"]', { label: 'mạng tốt lại, bấm Thử lại' });
      await c.cho(6000);
      await c.dung('nhà mở ra đủ hai con', () => Object.keys(T.du('kids')).sort(), ['k-sa', 'k-su']);
    },
  },
  {
    ten: 'mang-loi',
    fb: ({ diem, firestoreFromLs }) => firestoreFromLs(diem.ls, FAM), ls: { 'be-cham-ngoan-family': FAM }, loi: 'tai',
    async chay(c) {
      const man = () => [T.chu('#app h2'), T.dem('[data-setup="retry"]'), T.dem('[data-setup="new"]'), localStorage.getItem('be-cham-ngoan-family')];
      c.choPhep = /ERR_FAILED|dynamically imported module|Error: gia|permission-denied|FirebaseError/;
      await c.go('/', 'mở app lúc không tải được Firebase');
      await c.dung('máy vẫn ở nhà mình, có Thử lại, không mời tạo gia đình mới', man, ['Chưa kết nối được', 1, 0, FAM]);
      await c.firebase('an-danh');
      await c.click('[data-setup="retry"]', { label: 'Firebase chưa bật đăng nhập ẩn danh' });
      await c.dung('nói đúng lý do', man, ['Chưa đăng nhập được Firebase', 1, 0, FAM]);
      await c.firebase('quyen-doc');
      await c.click('[data-setup="retry"]', { label: 'Firestore từ chối đọc' });
      await c.dung('nói đúng lý do', man, ['Chưa đọc được dữ liệu của nhà', 1, 0, FAM]);
      await c.firebase();
      await c.click('[data-setup="retry"]', { label: 'mọi thứ bình thường lại' });
      await c.cho(6000);
      await c.dung('nhà mở ra đủ hai con', () => Object.keys(T.du('kids')).sort(), ['k-sa', 'k-su']);
    },
  },
  // Firestore từ chối ghi: nói rõ là chưa lưu, số liệu trên màn về như cũ, và app không tự ghi đi ghi lại (chốt ngày cũ, sửa sổ học) làm treo máy, hết hạn mức.
  {
    ten: 'khong-ghi-duoc',
    fb: ({ diem, firestoreFromLs }) => { const d = firestoreFromLs(diem.ls, FAM), k = `families/${FAM}/done/2026-11-22`; for (const kid of ['k-su', 'k-sa']) delete d[k][kid]['~need']; return d; }, loi: 'quyen-ghi',
    async chay(c, { diem }) {
      const hong = () => window.__ghiHong || 0;
      c.choPhep = /Error: gia|permission-denied|resource-exhausted|unavailable/;
      await c.go(`/?gd=${FAM}#hom-nay`);
      await c.nghi(1500);
      await c.dung('mỗi thứ chỉ thử ghi một lần rồi thôi', n => n < 10, true, await c.lay(hong));
      const truoc = await c.lay(hong);
      await c.nghi(1500);
      await c.dung('để yên thì không ghi thêm lần nào', hong, truoc);
      for (const [kieu, loi] of [['quyen-ghi', 'Không có quyền lưu. Kiểm tra Firestore Rules (xem README).'], ['het-han-muc', 'Đã hết hạn mức miễn phí hôm nay của Firebase.'], ['loi-ghi', 'Chưa lưu được. Kiểm tra mạng rồi thử lại.']]) {
        await c.firebase(kieu);
        await c.reload(kieu);
        const dau = await anh(c), nhuCu = ten => c.dung(ten + ': không lưu được thì mọi dữ liệu trên màn về như cũ', t => T.lech(t), [], dau);
        await c.hash('#hom-nay');
        await c.click(act('tick', { kid: 'k-su', chore: 'mau-don-ban-hoc' }), { nth: 0 });
        await bao(c, loi);
        await nhuCu('đóng dấu');
        await c.hash('#quy-dinh');
        await c.click(act('chore-form', { id: 'mau-gap-chan-don-giuong' }));
        await bamHaiLan(c, M + act('chore-del'), 'xoá một việc (ghi nhiều mục một lô)');
        await bao(c, loi);
        await nhuCu('xoá việc');
      }
      await soDu(c, 'không đổi', 140000, -40000);
      // Sổ của cô cũng vậy: ghi không được thì báo và về như cũ.
      await c.firebase('quyen-ghi');
      await c.go('/?lop=' + lopCode(diem, 'lop-k-sa-3'), 'cô mở sổ');
      const so = await c.lay(() => T.chu('#app'));
      await c.click(act('sess-form'), { nth: 0 });
      await c.fill({ '#scontent': 'Phân số', '#snote': 'Làm bài tốt', '#shw-list .hw-in': 'Bài tập trang 12' });
      await c.click(M + act('sess-save'));
      await bao(c, 'Không có quyền lưu. Kiểm tra Firestore Rules (xem README).');
      await c.dung('sổ về như cũ', () => T.chu('#app'), so);
      await c.nghi(1000);
      await c.dung('màn của cô không tự ghi lại', n => n < 5, true, await c.lay(hong));
    },
  },
  // Máy chỉ có bản lưu tạm (mở app lúc chưa nối được máy chủ): xem và đóng dấu được, có dòng báo; việc cần đủ dữ liệu mới (chốt ngày cũ, nhập sao lưu) thì chờ có mạng.
  {
    ten: 'ban-luu-tam',
    fb: ({ diem, firestoreFromLs }) => { const d = firestoreFromLs(diem.ls, FAM), k = `families/${FAM}/done/2026-11-22`; for (const kid of ['k-su', 'k-sa']) delete d[k][kid]['~need']; return d; }, loi: 'cache',
    async chay(c, { diem }) {
      const chot = () => ['k-su', 'k-sa'].map(k => Array.isArray(T.du('done', '2026-11-22')[k]['~need'])), dong = () => T.chu('#app .topbar');
      await c.go(`/?gd=${FAM}#hom-nay`);
      await soDu(c, 'từ bản lưu tạm', 140000, -40000);
      await c.nghi(3300, 'quá 3 giây vẫn là bản lưu tạm');
      await c.dung('có dòng báo đang offline', dong, 'Đang offline, sẽ đồng bộ sau');
      await c.dung('chưa chốt ngày hôm qua', chot, [false, false]);
      await c.click(act('tick', { kid: 'k-su', chore: 'mau-don-ban-hoc' }), { nth: 0 });
      await c.dung('dấu vẫn đóng được', () => T.du('done', '2026-11-23')['k-su']['mau-don-ban-hoc'], 0.5);
      await c.hash('#gia-dinh');
      await c.files('#import-file', [file('sao-luu.json', { app: 'be-cham-ngoan', version: 1, exportedAt: '2026-11-23T10:00:00.000Z', data: data(diem.ls) })], 'chọn bản sao lưu');
      await bao(c, 'Đang offline. Có mạng rồi hãy nhập, để app biết nhà mình đang có những gì.');
      await c.firebase();
      await c.reload('có mạng lại');
      await c.nghi(3300, 'dữ liệu mới từ máy chủ');
      await c.dung('dòng báo mất', dong, '');
      await c.dung('ngày hôm qua được chốt', chot, [true, true]);
      await c.dung('dấu lúc offline còn nguyên', () => T.du('done', '2026-11-23')['k-su']['mau-don-ban-hoc'], 0.5);
      await soDu(c, 'không đổi', 140000, -40000);
      // Máy mới mở link mời lúc chưa có mạng: Firestore báo một nhà trống từ bản lưu tạm, app chưa tin.
      await c.firebase('cache');
      await c.go(`/?gd=${FAM.replace(/1$/, '3')}`, 'máy mới, chưa có mạng');
      await c.dung('màn chờ, không có nút Thêm con', () => [T.chu('#app h2'), T.dem('[data-act="kid-form"]')], ['Đang mở Misa Misu…', 0]);
    },
  },
  // Link mời lệch một ký tự: hỏi lại, máy vẫn nhớ nhà đang dùng và về được; link sai dạng, link của cô, chữ không phải link thì nói rõ.
  {
    ten: 'link-sai',
    fb: ({ diem, firestoreFromLs }) => firestoreFromLs(diem.ls, FAM),
    async chay(c) {
      const nha = () => [Object.keys(T.du('kids')).sort(), localStorage.getItem('be-cham-ngoan-family')], minh = [['k-sa', 'k-su'], FAM], lech = FAM.replace(/1$/, '2');
      await c.go(`/?gd=${FAM}`, 'nhà mình');
      await c.dung('nhà mình có hai con', nha, minh);
      await c.go(`/?gd=${lech}`, 'link mời lệch một ký tự');
      await c.dung('hỏi lại link, không mời thêm con', () => [T.chu('#app h2'), T.dem('[data-act="kid-form"]'), localStorage.getItem('be-cham-ngoan-family')], ['Chưa thấy dữ liệu của gia đình này', 0, FAM]);
      await c.click('[data-setup="back"]', { label: 'về nhà đang dùng' });
      await c.dung('lại là nhà mình', nha, minh);
      await c.go('/?gd=gia01-gia01', 'link bị cắt mất một đoạn');
      await bao(c, 'Link vừa mở bị sai nên app mở lại nhà đang dùng trên máy này.');
      await c.dung('mở nhà đang dùng', nha, minh);
      await c.go(`/?gd=${lech}`);
      await c.click('[data-setup="other"]', { label: 'dán link khác' });
      for (const [v, loi] of [['https://example.com/mot-link-khac-khong-phai-link-moi', 'Mã gia đình chưa đúng. Hãy dán cả link mời hoặc mã 23 ký tự.'], ['http://may-thu/?lop=abcde-abcde-abcde-abcde', 'Đây là link của cô dạy thêm. Mở thẳng link đó để vào sổ học.']]) {
        await c.fill({ '#famcode': v });
        await c.click('[data-setup="join"]');
        await bao(c, loi);
      }
      await c.eval(t => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { readText: async () => t } }), `Anh vào app nhà mình nhé: http://may-thu/?gd=${FAM} (gửi từ Zalo)`);
      await c.click('[data-setup="paste"]', { label: 'Dán link mời từ tin nhắn' });
      await c.cho(6000);
      await c.dung('vào đúng nhà', nha, minh);
      // Nhà mới thật thì vẫn bắt đầu được.
      await c.go(`/?gd=${lech}`);
      await c.click('[data-setup="fresh"]', { label: 'Đây là nhà mới' });
      await c.dung('mời thêm con', () => [T.dem('[data-act="kid-form"]') > 0, localStorage.getItem('be-cham-ngoan-family')], [true, lech]);
    },
  },
  // Máy của con mất mạng: màn của con nói rõ bố chưa nhận được, con vẫn đóng dấu được; có mạng lại thì dòng báo mất.
  {
    ten: 'con-mat-mang',
    fb: ({ diem, firestoreFromLs, pinHash, PIN }) => { const d = firestoreFromLs(diem.ls, FAM), k = `families/${FAM}/paid/caidat`; d[k] = { ...d[k], pin: pinHash(PIN) }; return d; },
    async chay(c) {
      const dong = () => T.chu('#km .topbar');
      c.choPhep = /ERR_INTERNET_DISCONNECTED/;
      await c.go(`/?gd=${FAM}&con=k-su`);
      await c.dung('có mạng thì không có dòng báo', dong, '');
      await c.mang(false);
      await c.dung('mất mạng: báo cho con', dong, 'Chưa có mạng. Con cứ làm, có mạng bố sẽ nhận được.');
      await c.click('#km ' + act('tick', { kid: 'k-su', chore: 'mau-don-ban-hoc' }));
      await c.dung('dấu vẫn đóng được', () => T.du('done', '2026-11-23')['k-su']['mau-don-ban-hoc'], 0.5);
      await c.mang(true);
      await c.dung('có mạng lại: dòng báo mất', dong, '');
    },
  },

  // ---------- nhà mới ----------
  // Tạo nhà mới rồi nhập bản sao lưu: mọi thứ giống hệt file (cách duy nhất để khôi phục y nguyên).
  {
    ten: 'khoi-phuc-nha-moi',
    sua: () => ({}),
    async chay(c, { diem }) {
      const D = data(diem.ls), F = { app: 'be-cham-ngoan', version: 1, exportedAt: '2026-11-23T10:00:00.000Z', data: D };
      await c.go('/#gia-dinh');
      await c.dung('nhà trống', () => Object.keys(T.du('kids')).length, 0);
      await c.files('#import-file', [file('sao-luu.json', F)], 'chọn bản sao lưu');
      await c.click(M + act('import-go'));
      await soDu(c, 'như trong file', 140000, -40000);
      await c.dung('mọi nhóm dữ liệu giống hệt file', D => T.lech(JSON.stringify({ nha: D, so: JSON.parse(T.anh()).so })), [], D);
    },
  },
  // Nhà đang dùng bản cũ mở bản mới lần đầu: số dư, chuỗi ngày và số việc của từng ngày cũ đúng như bản cũ đã tính, rồi được chốt lại.
  // Bản cũ coi buổi Bóng rổ thứ Bảy cũng phải soạn bài tối thứ Sáu, nên thứ Sáu 20/11 của Su là 9 việc (cách tính mới: 7 việc).
  {
    ten: 'cap-nhat-tu-ban-cu',
    sua: sua(d => { delete d.paid.caidat.chot; }),
    async chay(c) {
      const cu = () => { const m = T.du('done', '2026-11-20')['k-su']; return [m['~need'].length, m['~need'].some(x => x.split('|')[0] === 'hw-lesson'), T.L.streakOf('k-su')]; };
      await c.go('/#hom-nay');
      await soDu(c, 'mở bản mới lần đầu', 140000, -40000);
      await c.dung('cách tính mới bắt đầu từ hôm nay', () => T.du('paid', 'caidat').chot, '2026-11-23');
      await c.dung('thứ Sáu 20/11 chốt 9 việc như bản cũ, chuỗi 3 ngày còn nguyên', cu, [9, true, 3]);
      await c.hash('#lich-hoc');
      await c.click(act('learn-tab', { v: 'hoc-them' }));
      await c.click(act('lesson-form', { id: 'ls-9' }), { nth: 0, label: 'mở buổi Bóng rổ' });
      await bamHaiLan(c, M + act('lesson-del'), 'xoá buổi Bóng rổ');
      await c.dung('xoá buổi học hôm nay thì ngày cũ vẫn thế', cu, [9, true, 3]);
      await soDu(c, 'sau khi xoá buổi học thêm', 140000, -40000);
      await c.reload('mở lại app');
      await soDu(c, 'mở lại app', 140000, -40000);
    },
  },
  // Xoá bài, xoá sổ rồi đóng app ngay, chưa hết giờ bấm Hoàn tác: trang đóng thì lệnh xoá file không kịp lên máy chủ, nên lần mở app sau xoá nốt.
  // Bấm Hoàn tác thì file còn nguyên, mở lại app cũng không mất.
  {
    ten: 'xoa-roi-dong-app',
    fb: ({ diem, firestoreFromLs }) => {
      const d = firestoreFromLs(diem.ls, FAM), tep = (id, n) => ({ id, n, name: id + '.png', type: 'image/png', size: PNG.length });
      for (const [lop, bai] of [['lop-k-su-1', 'hw-a'], ['lop-k-su-1', 'hw-b'], ['lop-k-su-1', 'hw-c'], ['lop-k-sa-3', 'hw-d']]) {
        const so = 'families/lop-' + lopCode(diem, lop);
        d[`${so}/tasks/${bai}`] = { title: 'Phiếu ' + bai, notes: '', due: '2026-11-26', steps: [], links: [], files: [tep(bai + '-de', 1)], sub: [tep(bai + '-lam', 2)], at: '2026-11-23T03:00:00.000Z' };
        for (const f of [bai + '-de_0', bai + '-lam_0', bai + '-lam_1']) d[`${so}/paid/${f}`] = { d: { __bytes: [...PNG] } };
      }
      return d;
    },
    async chay(c, { diem }) {
      const TEN = f => [f + '-de_0', f + '-lam_0', f + '-lam_1'], con = (ten, bai) => c.dung(ten, () => [Object.keys(JSON.parse(window.__fsGiaDump())).filter(k => /^families\/lop-.*\/paid\//.test(k)).map(k => k.split('/').pop()).sort(), localStorage.getItem('misa-misu-file-xoa')], [bai.flatMap(TEN), null]);
      const xoaBai = async id => { await c.click(act('t-tab', { v: 'bai' }), { optional: true }); await c.click(act('hw-form', { id }), { nth: 0 }); await bamHaiLan(c, M + act('hw-del'), 'cô xoá bài'); };
      await c.go('/?lop=' + lopCode(diem, 'lop-k-su-1'), 'cô mở sổ');
      await xoaBai('hw-a');
      await c.nghi(8500, 'hết giờ bấm Hoàn tác');
      await con('file của bài đã xoá thì xoá theo', ['hw-b', 'hw-c', 'hw-d']);
      await xoaBai('hw-b');
      await c.reload('cô đóng app ngay rồi mở lại');
      await c.gio('2026-11-23T18:31:00+07:00', 'một phút sau');
      await c.reload('lần mở app sau');
      await con('file chưa kịp xoá đã được xoá nốt', ['hw-c', 'hw-d']);
      await xoaBai('hw-c');
      await hoanTac(c);
      await con('hoàn tác: file còn nguyên', ['hw-c', 'hw-d']);
      await c.go(`/?gd=${FAM}#lich-hoc/so/lop-k-sa-3`, 'bố mẹ mở sổ Toán của Sa');
      await c.click(act('so-menu'));
      await c.click(M + act('cls-form'));
      await bamHaiLan(c, M + act('cls-del'), 'bố mẹ xoá cả sổ');
      await c.reload('bố mẹ đóng app ngay rồi mở lại');
      await c.gio('2026-11-23T18:33:00+07:00', 'hai phút sau');
      await c.reload('lần mở app sau nữa');
      await con('sổ đã xoá thì file trong sổ cũng hết', ['hw-c']);
      await c.dung('sổ không còn gì trên máy chủ', so => Object.keys(JSON.parse(window.__fsGiaDump())).filter(k => k.startsWith(so)).length, 0, 'families/lop-' + lopCode(diem, 'lop-k-sa-3') + '/');
    },
  },
];
