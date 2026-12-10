// Link mời sai (lệch một ký tự) hoặc dán nhầm một đoạn chữ dài: app không báo gì, mở một gia đình trống.
import { mo, dong } from '../thu.mjs';
const FAM = 'gia01-gia01-gia01-gia01';
const fb = ({ diem, firestoreFromLs }) => firestoreFromLs(diem.ls, FAM);
const man = async m => (await m.chu()).replace(/\n+/g, ' | ').slice(0, 200);
let m = await mo({ kho: 390, fb });
await m.c.go('/?gd=gia01-gia01-gia01-gia02');
console.log('1. Mở link mời lệch một ký tự (…gia02 thay vì …gia01):', await man(m));
await m.dong();
m = await mo({ kho: 390, fb });
await m.c.go('/');
await m.c.fill({ '#famcode': 'https://example.com/mot-link-khac-khong-phai-link-moi' });
await m.c.click('[data-setup="join"]'); await m.c.doi(4500);
console.log('2. Màn mở đầu, dán một link không phải link mời rồi bấm Vào gia đình:', await man(m));
console.log('   Mã gia đình máy nhớ:', (await m.ls())['be-cham-ngoan-family'], '| địa chỉ:', await m.c.eval(() => location.search));
console.log('KET LUAN: cả hai trường hợp app đều vào thẳng một gia đình trống với thẻ "Bắt đầu với các con", không báo link sai; máy nhớ luôn mã sai đó.');
await dong();
