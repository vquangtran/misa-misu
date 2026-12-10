// Nhà mới (Firestore giả, không gửi gì ra ngoài): thêm con đầu tiên xong, màn Hôm nay không có gợi ý Dùng bảng mẫu.
import { mo, act, M, dong } from '../thu.mjs';
const m = await mo({ kho: 390, fb: () => ({}) }), c = m.c;
await c.go('/'); await c.click('[data-setup="new"]');
await c.click(act('kid-form'), { nth: 0 }); await c.fill({ '#kname': 'Bin' }); await c.click(M + act('kid-save')); await c.doi(500);
const t = await m.chu();
console.log('Hôm nay của nhà mới sau khi thêm con:', t.slice(t.indexOf('Còn')).replace(/\n+/g, ' | '));
console.log('Có khối "Chưa biết bắt đầu từ đâu?":', t.includes('Chưa biết bắt đầu từ đâu'), '| có nút Dùng bảng mẫu:', await m.page.evaluate(() => !!document.querySelector('[data-act=seed]')));
console.log('Việc app đã tự thêm:', Object.values((await m.page.evaluate(async () => (await import('/js/du-lieu.js')).S.chores))).map(x => x.name));
await c.hash('#quy-dinh');
console.log('Đầu trang Quy định:', (await m.chu()).split('Việc phải làm')[0].replace(/\n+/g, ' | '));
console.log('KET LUAN: nhà mới vừa thêm con là app tự thêm việc BTVN và việc thích làm, nên gợi ý Dùng bảng mẫu ở màn Hôm nay (README dòng 99) không hiện; chỉ còn gợi ý "Bảng mẫu còn 36 mục" ở trang Quy định.');
await dong();
