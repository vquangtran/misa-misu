// Nhập bản sao lưu vào nhà đang dùng: dấu đóng sau lúc sao lưu của ngày trùng bị mất (tiền giảm), mã PIN đặt sau lúc sao lưu bị gỡ, thông báo ghi "2 con mới" dù không có con mới.
import { mo, act, M, dong } from '../thu.mjs';
const m = await mo({ kho: 390 }); const c = m.c;
const so = async () => { await c.go('/#tai-khoan'); await c.click(act('acct-kid', { kid: 'k-sa' })); return (await m.chu()).split('\n').slice(3, 5).join(' '); };
await c.go('/#gia-dinh');
const [dl] = await Promise.all([m.page.waitForEvent('download'), c.click(act('export'))]);
const f = await dl.path();
console.log('1. Tải bản sao lưu:', dl.suggestedFilename());
await c.go('/#hom-nay'); await c.click(act('today-kid', { kid: 'k-sa' }));
await c.click(act('tick', { kid: 'k-sa', chore: 'mau-xep-bat-vao-may' }));
await c.go('/#gia-dinh'); await c.click(act('pin-set')); await c.fill({ '#pin': '1234' }); await c.click(M + act('pin-ok'));
let d = await m.du();
console.log('2. Sau đó Sa đóng dấu Xếp bát vào máy (+10.000đ), bố đặt mã PIN. Dấu hôm nay:', JSON.stringify(d.done['2026-11-23']), '| có PIN:', !!d.paid.caidat.pin, '| số dư', await so());
await c.go('/#gia-dinh'); await c.files('#import-file', [f]); await c.doi(300);
// Từ khi sửa xong, app cho xem trước rồi mới nhập (nút Nhập); mọi thứ đã có đủ thì không hiện bảng xem trước.
if (await c.eval(() => !!document.querySelector('#modal [data-act="import-go"]'))) { console.log('3a. Bảng xem trước:', (await m.chu()).split('--- #modal ---')[1]?.replace(/\s+/g, ' ').slice(0, 600)); await c.click(M + act('import-go')); }
console.log('3. Nhập lại file vừa tải. Thông báo:', ((await m.chu()).split('--- #toast ---')[1] || '').trim());
d = await m.du();
console.log('   Dấu hôm nay:', JSON.stringify(d.done['2026-11-23']), '| có PIN:', !!d.paid.caidat?.pin, '| số dư', await so());
console.log('KET LUAN: nhập bản sao lưu ghi đè cả ngày 23/11 nên dấu Xếp bát vào máy của Sa mất, số dư của Sa từ −30.000đ về −40.000đ; cài đặt của nhà bị thay bằng bản trong file nên mã PIN vừa đặt bị gỡ; thông báo ghi "2 con mới" dù Su, Sa đã có sẵn.');
await dong();
