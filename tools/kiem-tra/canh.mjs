// Các cảnh của bộ kiểm tra: mỗi cảnh mở app từ điểm xuất phát (hoặc từ dữ liệu thử, với cảnh mo-dau) rồi bấm qua
// một nhóm màn. Mỗi thao tác được chụp lại (innerHTML và localStorage) để so giữa hai lần chạy.
// Thêm tính năng mới thì thêm bước vào cảnh tương ứng; dùng `node tools/kiem-tra/chay.mjs liet-ke '#màn'` để xem các nút.
// Bước mới thêm ở cuối cảnh (hay thành cảnh mới), để số thứ tự của các bước cũ không đổi, so được với lần chạy trước.
// Điều phải đúng sau một thao tác (số dư, dữ liệu, lời báo, hoàn tác) thì ghi ở canh-dung.mjs.
//
// c.go(đường dẫn), c.hash('#...'), c.click(selector, { text, nth }), c.check(selector), c.fill({ selector: giá trị }),
// c.hold(selector), c.files(selector, [{ name, mimeType, buffer }]), c.reload(), c.snap(tên). Con: k-su (Su), k-sa (Sa). Sổ học: lop-k-su-0 (Tiếng Việt của Su, đã nhập
// từ data/so-tieng-viet-su.json), lop-k-su-1 (Toán của Su), lop-k-sa-2 (Tiếng Việt của Sa), lop-k-sa-3 (Toán của Sa, sổ trống).

export const MAIN = 'be-cham-ngoan-v1';
export const data = ls => JSON.parse(ls[MAIN]);
export const lopCode = (diem, id) => data(diem.ls).paid[id].code;
export const sua = f => ls => { const d = JSON.parse(ls[MAIN]); f(d, ls); ls[MAIN] = JSON.stringify(d); return ls; };
export const X = '#modal [data-act="close"]';
// Mã gia đình của Firestore giả (các cảnh firebase-…).
export const FAM = 'gia01-gia01-gia01-gia01';
export const act = (a, attrs = {}) => `[data-act="${a}"]` + Object.entries(attrs).map(([k, v]) => `[data-${k}="${v}"]`).join('');
// Dải 7 ngày ở màn Hôm nay (của bố mẹ và của con) gập sẵn: mở ra trước khi bấm một ngày. Không tính là một bước, để số bước của các cảnh
// có từ trước không đổi; cảnh dai-ngay thử riêng nút mở, gập. km: dải trên màn của con.
export const moDai = (c, km) => c.eval(km => new Promise(ok => { const b = document.querySelector((km ? '#km ' : '#app ') + '[data-act="wk-toggle"][aria-expanded="false"]');
  if (!b) return ok(); b.click(); requestAnimationFrame(() => setTimeout(ok, 0)); }), !!km); // chờ app vẽ lại màn (render chạy ở khung hình kế tiếp)

export const CANH = [
  // Lần mở đầu từ dữ liệu thử: app tự thêm việc mẫu, mục giá, sổ học và tự nhập sổ. Kết quả phải đúng bằng điểm xuất phát.
  {
    ten: 'mo-dau',
    async chay(c, { moDau, diem }) {
      const ls = await moDau(c);
      if (JSON.stringify(ls) !== JSON.stringify(diem.ls)) c.st.errs.push('lần mở đầu cho localStorage khác diem-xuat-phat.json');
      await c.snap('so với điểm xuất phát');
    },
  },

  // Bản tin sáng (ban-tin.js): máy bố mẹ mở app lần đầu trong ngày, trước 12:00, thì tự mở bản tin. Bấm một dòng thì sang đúng chỗ
  // và hôm đó không tự mở lại; xem lại ở menu ⋯ của Hôm nay. Hôm qua Su đọc sách và làm thêm Hút bụi, để có Một lời khen sáng nay.
  {
    ten: 'ban-tin',
    gio: '2026-11-24T07:15:00+07:00',
    sua: sua(d => { const y = d.done['2026-11-23'] ||= {}, su = y['k-su'] ||= {};
      su['mau-doc-sach-30-phut'] = 10000; su['mau-doc-sach-30-phut~r'] = { what: 'Dế Mèn phiêu lưu ký', pages: 32 }; su['mau-hut-bui'] = 10000; }),
    async chay(c) {
      await c.go('/', 'mở app buổi sáng: tự mở bản tin');
      await c.click(act('tin-kid'), { nth: 0, label: 'bấm việc chờ duyệt đầu tiên: sang Hôm nay của con đó' });
      await c.reload('tải lại: hôm nay đã xem bản tin, không tự mở nữa');
      await c.click(act('today-menu'));
      await c.click('#modal ' + act('today-mode', { v: 'tin' }));
      await c.click(act('tin-day'), { nth: 1, label: 'biểu đồ tiền: chọn cột thứ hai' });
      await c.click('.tin-kid' + act('tin-kid', { kid: 'k-sa' }));
      await c.click(act('today-menu'));
      await c.click('#modal ' + act('today-mode', { v: 'tin' }));
      await c.click(act('acct-go'), { nth: 0, label: 'bấm mục tiêu tiết kiệm: sang Tài khoản' });
      await c.hash('#hom-nay');
      await c.click(act('today-menu'));
      await c.click('#modal ' + act('today-mode', { v: 'tin' }));
      await c.click('.tin-part ' + act('tkb-go', { tab: 'thi' }), { label: 'bấm lịch thi: sang tab Thi' });
      await c.hash('#hom-nay');
      await c.click(act('today-menu'));
      await c.click('#modal ' + act('today-mode', { v: 'tin' }));
      await c.click('.tin-part ' + act('cls-open'), { nth: 0, label: 'bấm sổ học: mở trang sổ' });
      await c.click(act('so-back'));
      await c.click(act('today-menu'));
      await c.click('#modal ' + act('today-mode', { v: 'tin' }));
      await c.click('.tin-go', { label: 'Xem hôm nay' });
    },
  },

  // Bản tin của con (viewKidTin trong ban-tin.js): máy của con mở app lần đầu trong ngày, trước 12:00, thì tự mở. Bấm nút nào trong bản tin
  // cũng đóng bản tin rồi sang đúng chỗ; hôm đó không tự mở lại. Mở lại bằng nút Bản tin ở đầu tab Hôm nay của con.
  // Hôm qua Su làm thêm Hút bụi, được bố duyệt thành tích, để có Tin vui.
  {
    ten: 'ban-tin-con',
    gio: '2026-11-24T07:15:00+07:00',
    sua: (ls, { pinHash, PIN }) => { const d = data(ls); d.paid.caidat = { ...d.paid.caidat, pin: pinHash(PIN) };
      ((d.done['2026-11-23'] ||= {})['k-su'] ||= {})['mau-hut-bui'] = 10000;
      d.ledger['l-ok'] = { kid: 'k-su', kind: 'bonus', note: 'Được cô khen', icon: '👏', amount: 5000, at: '2026-11-23T12:00:00.000Z', okAt: '2026-11-23T13:00:00.000Z' };
      ls[MAIN] = JSON.stringify(d); ls['be-cham-ngoan-role'] = JSON.stringify({ local: 'k-su' }); return ls; },
    async chay(c) {
      await c.go('/', 'máy của Su mở app buổi sáng: tự mở bản tin của con');
      await c.click('.km-tin ' + act('km-day'), { label: 'bấm Hôm qua: xem lại ngày hôm qua' });
      await c.reload('tải lại: hôm nay đã xem bản tin, không tự mở nữa');
      await c.click('#km ' + act('km-tin'));
      await c.click('.km-tin ' + act('km-acct'), { label: 'bấm Tiền của con: sang tab Tài khoản' });
      await c.check('#km input[name="kmtab"][value="today"]');
      await c.click('#km ' + act('km-tin'));
      await c.click('.km-tin ' + act('tkb-go', { tab: 'thi' }), { label: 'bấm lịch thi: sang tab Học tập › Thi' });
      await c.check('#km input[name="kmtab"][value="today"]');
      await c.click('#km ' + act('km-tin'));
      await c.click('.km-tin .tin-go', { label: 'Bắt đầu ngày mới' });
    },
  },
  // Chế độ cho bé trên máy bố mẹ: bản tin của con không tự mở (máy bố mẹ đã có bản tin sáng của bố mẹ), con bấm nút Bản tin để xem.
  {
    ten: 'ban-tin-be',
    gio: '2026-11-24T07:15:00+07:00',
    async chay(c) {
      await c.go('/', 'máy bố mẹ buổi sáng: bản tin sáng của bố mẹ');
      await c.click(act('today-mode', { v: 'day' }), { nth: 0 });
      await c.click(act('today-menu'));
      await c.click('#modal ' + act('km-open'));
      await c.click(act('km-kid', { kid: 'k-sa' }));
      await c.click('#km ' + act('km-tin'), { label: 'Sa bấm Bản tin' });
      await c.click('.km-tin ' + act('km-tin-close'), { label: 'quay lại Hôm nay' });
    },
  },

  // Màn Hôm nay của bố mẹ: chọn con, các buổi, menu ⋯, thêm nhanh, đóng dấu, mục con, form việc, duyệt, cả tuần.
  {
    ten: 'hom-nay',
    async chay(c) {
      await c.go('/#hom-nay');
      await c.click(act('today-kid', { kid: 'k-sa' }));
      await c.click(act('today-kid', { kid: 'k-su' }));
      await c.click(act('slot-toggle'), { nth: 0 });
      await c.click(act('slot-toggle'), { nth: 1 });
      await c.click(act('slot-toggle'), { text: 'Lúc nào cũng được' });
      await c.click(act('today-menu'));
      await c.click(X);
      await c.click(act('quick-add'), { nth: 0 });
      await c.fill({ '#qname': 'Tưới cây' });
      for (const f of ['slot', 'rep', 'who', 'pay', 'slot']) await c.click(act('qa-cycle', { f }));
      await c.click(act('qa-save'));
      await c.click(act('quick-add', { slot: 'sang' }));
      await c.click(act('qa-more'));
      await c.click(X);
      await c.click(act('tick', { kid: 'k-su', chore: 'mau-don-ban-hoc' }));
      await c.click(act('tick', { kid: 'k-su', chore: 'mau-xep-bat-vao-may' }));
      await c.click(act('step', { kid: 'k-su', chore: 'mau-checklist-truoc-khi-di-ngu', i: 0 }));
      await c.click(act('step', { kid: 'k-su', chore: 'mau-checklist-truoc-khi-di-ngu', i: 1 }));
      await c.click(act('tick', { kid: 'k-su', chore: 'mau-don-ban-hoc' }), { label: 'bỏ dấu Dọn bàn học' });
      await c.click(act('fun-need'));
      await c.click(X);
      await c.click('.item.edit-row' + act('chore-form', { id: 'mau-phoi-quan-ao' }));
      await c.fill({ '#cname': 'Phơi quần áo sau bữa tối', '#cmin': '10' });
      await c.click(act('chore-save'));
      await c.click('.item.edit-row' + act('lesson-form'));
      await c.click(X);
      await moDai(c);
      await c.click(act('day-set', { d: '2026-11-24' }));
      await moDai(c);
      await c.click(act('day', { n: '-7' }));
      await moDai(c);
      await c.click(act('day-set', { d: '2026-11-17' }));
      await c.click(act('day', { n: '0' }));
      await c.click(act('merit-ok', { id: 'l4' }));
      await c.click(act('merit-no', { id: 'l9' }));
      await c.click(act('fun-ok', { id: 'xin-a1' }));
      await c.click(act('task-step', { id: 't1', i: '1' }));
      await c.click(act('task-done', { id: 't4' }));
      await c.click(act('sec-toggle', { key: 'today-so' }));
      await c.click(act('sec-toggle', { key: 'today-so' }));
      await c.click(act('today-kid', { kid: 'k-sa' }));
      await c.click(act('tick', { kid: 'k-sa', chore: 'mau-xep-bat-vao-may' }), { label: 'Sa cùng làm Xếp bát (chia tiền)' });
      await c.click(act('tick', { kid: 'k-sa', chore: 'mau-lau-ban' }));
      await c.click(act('today-kid', { kid: 'k-su' }));
      await c.click(act('cls-open', { id: 'lop-k-su-1' }));
      await c.click(act('so-back'));
      await c.click(act('acct-go', { kid: 'k-su' }));
      await c.hash('#hom-nay');
      await c.click(act('today-menu'));
      await c.click('#modal ' + act('today-mode', { v: 'week' }));
      await c.click(act('grid-tick'), { nth: 3 });
      await c.click(act('grid-week', { n: '-7' }));
      await c.click(act('grid-week', { n: '0' }));
      await c.click(act('today-mode', { v: 'day' }));
      await c.click(act('today-menu'));
      await c.click('#modal ' + act('sheet-open'));
      await c.check('#modal input[name="planw"][value="1"]');
      await c.click('#modal ' + act('print'));
      await c.click(X);
      // Bấm hết các việc phải làm còn lại của Su hôm nay: màn chúc mừng và thưởng ngày đủ việc.
      await c.click(act('slot-toggle'), { text: 'Lúc nào cũng được' });
      // Đọc sách: hỏi đã đọc gì, bao nhiêu trang (tên sách điền sẵn theo lần trước); chưa ghi số trang thì chưa tính.
      await c.click(act('tick', { kid: 'k-su', chore: 'mau-doc-sach-30-phut' }), { label: 'đóng dấu Đọc sách: hỏi đã đọc gì' });
      await c.click('#modal ' + act('read-save'), { label: 'chưa ghi số trang' });
      await c.fill({ '#rpages': '15' });
      await c.click('#modal ' + act('read-save'));
      await c.click(act('tick', { kid: 'k-su', chore: 'mau-doc-sach-30-phut' }), { label: 'bỏ dấu Đọc sách' });
      await c.click(act('tick', { kid: 'k-su', chore: 'mau-doc-sach-30-phut' }));
      await c.fill({ '#rwhat': 'Báo Nhi Đồng', '#rpages': '8' });
      await c.click('#modal ' + act('read-save'));
      for (const id of ['hw-lesson', 'hw-school', 'mau-tu-giac-hoan-thanh-bai-tap', 'mau-hoan-thanh-bai-tap-o-lop', 'mau-tu-chuan-bi-cat-cap', 'mau-don-ban-hoc', 'mau-chuan-bi-sach-vo-cho-buoi-hoc-them-hom-sau', 'mau-khong-ken-an', 'mau-gap-chan-don-giuong', 'mau-danh-rang-rua-mat'])
        await c.click(act('tick', { kid: 'k-su', chore: id }), { optional: true, label: 'đóng dấu ' + id });
      await c.click(act('slot-toggle'), { text: 'Việc làm thêm' });
      await c.click(act('tick', { kid: 'k-su', chore: 'mau-hut-bui' }), { optional: true });
      await c.click(act('chore-form', { kind: 'extra' }));
      await c.click(X);
    },
  },

  // Chế độ cho bé trên máy bố mẹ: chọn con, đóng dấu, ba tab của con, báo thành tích, xin việc thích làm, giữ để thoát.
  {
    ten: 'che-do-be',
    async chay(c) {
      await c.go('/#hom-nay');
      await c.click(act('today-menu'));
      await c.click('#modal ' + act('km-open'));
      await c.click(act('km-kid', { kid: 'k-su' }));
      await c.click('#km ' + act('tick', { kid: 'k-su', chore: 'mau-don-ban-hoc' }));
      await c.click('#km ' + act('step', { kid: 'k-su', chore: 'mau-checklist-truoc-khi-di-ngu', i: 2 }));
      await c.click('#km ' + act('slot-toggle'), { nth: 0 });
      await c.click('#km ' + act('fun-need'));
      await c.click(X);
      await c.check('#km input[name="kmtab"][value="learn"]');
      for (const v of ['hoc-them', 'thi', 'tren-lop']) await c.click('#km ' + act('learn-tab', { v }));
      await c.check('#km input[name="truong"][value="tkb"]');
      await c.click('#km ' + act('tkb-day', { d: '3' }));
      await c.check('#km input[name="truong"][value="moc"]');
      await c.check('#km input[name="truong"][value="bai"]');
      await c.click('#km ' + act('sec-toggle', { key: 'task-done' }), { optional: true });
      await c.check('#km input[name="kmtab"][value="acct"]');
      await c.click('#km ' + act('sec-toggle', { key: 'kr-pen' }));
      await c.click('#km ' + act('merit-open', { kid: 'k-su' }));
      await c.click('#modal ' + act('merit-pick'), { nth: 1 });
      await c.fill({ '#mnote': 'Môn Toán' });
      await c.click('#modal ' + act('merit-ask'));
      await c.click('#km ' + act('hist-all'), { optional: true });
      await c.check('#km input[name="kmtab"][value="today"]');
      await c.click('#km ' + act('fun-form', { kid: 'k-su' }));
      await c.fill({ '#fname': 'Xem phim hoạt hình', '#fmin': '30' });
      await c.click('#modal ' + act('fun-ask'));
      await c.click('#km ' + act('km-acct'), { optional: true });
      await c.click('#km ' + act('km-kid', { kid: '' }));
      await c.click(act('km-kid', { kid: 'k-sa' }));
      await c.click('#km ' + act('tick', { kid: 'k-sa', chore: 'mau-don-ban-hoc' }));
      await c.hold('[data-hold]');
    },
  },

  // Học tập: ba tab (Trên lớp, Học thêm, Thi), cả nhà và từng con, bài tập, mốc năm học, học thêm, thời khoá biểu, lịch thi, các form.
  {
    ten: 'hoc-tap',
    async chay(c) {
      await c.go('/#lich-hoc');
      await c.click(act('sec-toggle', { key: 'task-done' }));
      await c.click(act('sec-toggle', { key: 'task-done' }));
      // Môn gợi ý theo con đang chọn: đổi con thì đổi môn, bài mới bỏ môn chỉ con kia học, bài đã ghi giữ nguyên môn.
      const con = k => c.check(`#modal input[name="tkid"][value="${k}"]`);
      await c.click(act('page-add'));
      await con('k-sa');
      await c.click('#modal ' + act('task-subj', { v: 'Văn' }));
      await con('k-su');
      await c.fill({ '#tsubj': 'Đàn' });
      await con('k-sa');
      await c.click('#modal ' + act('close'));
      await c.click(act('task-form', { id: 't2' }));
      await con('k-su');
      await con('k-sa');
      await c.fill({ '#ttitle': 'Ôn tập Văn bài 5', '#tsteps': 'Đọc bài\nTrả lời câu hỏi' });
      await c.click('#modal ' + act('task-due', { v: '1' }));
      await c.fill({ '#tdue': '2026-11-27' }, 'chọn ngày nộp: chữ dưới dòng Ngày nộp đổi theo');
      await c.click('#modal ' + act('task-due', { v: '1' }));
      await c.click('#modal ' + act('task-save'));
      await c.click(act('task-step', { id: 't3', i: '1' }));
      await c.click(act('task-done', { id: 't2' }));
      await c.click(act('page-add'));
      await c.fill({ '#ttitle': 'Chép chính tả' });
      await c.check('#modal input[name="tkid"][value="k-su"]');
      await c.click('#modal ' + act('task-subj'), { nth: 0 });
      await c.click('#modal ' + act('task-due', { v: 'next' }));
      await c.click('#modal ' + act('task-save'));
      await c.check('input[name="truong"][value="moc"]');
      await c.click(act('year-form'));
      await c.click('#modal ' + act('year-add'));
      await c.click(act('event-form', { id: 'ev-3' }));
      await c.fill({ '#ename': 'Họp phụ huynh giữa kì', '#eto': '2026-11-29' });
      await c.click('#modal ' + act('event-save'));
      await c.click(act('page-add'));
      await c.fill({ '#ename': 'Hội thi vẽ', '#efrom': '2026-12-02' });
      await c.fill({ '#ekind': 'meeting' });
      await c.fill({ '#ekind': 'event' });
      await c.click('#modal ' + act('event-save'));
      await c.click(act('learn-tab', { v: 'thi' }), { text: 'tab Thi', label: 'dòng lịch thi nằm ở tab Thi' });
      await c.click(act('learn-tab', { v: 'tren-lop' }));
      await c.check('input[name="truong"][value="tkb"]');
      await c.click(act('page-add'));
      await c.click(X);
      await c.click(act('learn-tab', { v: 'hoc-them' }));
      await c.click(act('page-add'));
      await c.click('#modal ' + act('cls-form'));
      await c.fill({ '#clname': 'Tiếng Anh', '#clteacher': 'Cô Lan', '#clfee': '180000' });
      await c.check('#modal input[name="clkid"][value="k-sa"]');
      await c.click('#modal ' + act('cls-save'));
      await c.click(X);
      await c.click(act('cls-links'), { optional: true });
      await c.click(X, { optional: true });
      await c.click(act('learn-kid', { kid: 'k-su' }));
      await c.click(act('lesson-form') + '[data-id]', { nth: 0 });
      await c.fill({ '#lname': 'Gia sư Toán', '#le': '19:50' });
      await c.click('#modal ' + act('lesson-save'));
      await c.click(act('page-add'));
      await c.click('#modal ' + act('lesson-form'));
      await c.fill({ '#lname': 'Cờ vua', '#ls': '15:00', '#le': '16:00' });
      await c.click('#modal ' + act('time-open', { t: 'ls' }), { label: 'mở thước chọn giờ của Từ' });
      await c.phim('#tr-ls .tr-s', 'PageUp', 'thước: Từ thêm 1 tiếng, Đến dời theo');
      await c.phim('#tr-ls .tr-s', 'ArrowLeft', 'thước: Từ lùi một vạch 5 phút, Đến dời theo');
      await c.click('#modal ' + act('time-open', { t: 'le' }), { label: 'mở thước của Đến, thước của Từ đóng lại' });
      await c.click('#modal ' + act('time-open', { t: 'le' }), { label: 'bấm Xong: đóng thước' });
      await c.fill({ '#ls': '15:00', '#le': '16:00' });
      await c.check('#modal input[name="lday"][value="6"]');
      await c.fill({ '#lwhere': 'out' });
      await c.fill({ '#lgo': 'Bố', '#lback': 'Grab', '#lat': 'Nhà văn hoá' });
      await c.click('#modal ' + act('lesson-save'));
      await c.click(act('learn-tab', { v: 'tren-lop' }));
      await c.check('input[name="truong"][value="tkb"]');
      await c.click(act('tkb-day', { d: '3' }));
      await c.click(act('tkb-day', { d: '5' }));
      await c.click(act('page-add'));
      await c.click('#modal ' + act('tkb-row-add'));
      await c.click('#modal ' + act('tkb-save'));
      await c.check('input[name="truong"][value="moc"]');
      await c.check('input[name="truong"][value="bai"]');
      // Tab Thi: thêm môn thi (chia nội dung ôn đều tới ngày thi), thêm môn thứ hai vào cùng kỳ thi, tick việc ôn, sửa, xoá.
      await c.click(act('learn-tab', { v: 'thi' }));
      await c.click(act('page-add'));
      await c.click('#modal ' + act('plan-fill'), { label: 'chia khi chưa có nội dung: báo' });
      await c.fill({ '#xname': 'Kiểm tra học kì I', '#xcontent': 'Phân số\nHình bình hành\nGiải toán có lời văn' });
      await c.click('#modal ' + act('exam-subj'), { nth: 0 });
      await c.click('#modal ' + act('plan-fill'), { label: 'chia khi chưa có ngày thi: báo' });
      await c.fill({ '#xfrom': '2026-12-15' });
      await c.click('#modal ' + act('plan-fill'));
      await c.click('#modal ' + act('plan-row-add'));
      await c.fill({ '#xplan .plan-row:last-child .plan-t': 'Làm đề thử', '#xplan .plan-row:last-child .plan-d': '2026-11-23' });
      await c.click('#modal ' + act('plan-row-del'), { nth: 1 });
      await c.check('#modal input[name="xkid"][value="k-sa"]', true, 'đổi con: môn gợi ý theo thời khoá biểu của Sa');
      await c.check('#modal input[name="xkid"][value="k-su"]');
      await c.click('#modal ' + act('exam-save'));
      await c.click(act('exam-form') + '[data-like]', { nth: 0, label: 'thêm môn vào kỳ thi đã có' });
      await c.fill({ '#xsubj': 'Tiếng Việt', '#xfrom': '2026-12-16' });
      await c.click('#modal ' + act('exam-save'));
      await c.click(act('exam-step'), { nth: 0 });
      await c.click(act('exam-step'), { nth: 0, label: 'bỏ tick việc ôn' });
      await c.click(act('exam-form', { id: 'ev-1' }));
      await c.fill({ '#xcontent': 'Nhân chia số có nhiều chữ số', '#xplan .plan-row .plan-t': 'Ôn bảng nhân chia', '#xplan .plan-row .plan-d': '2026-11-22' });
      await c.click('#modal ' + act('exam-save'));
      await c.click(act('sec-toggle', { key: 'thi-khac-k-su' }), { label: 'gập mục Kỳ thi khác' });
      await c.click(act('sec-toggle', { key: 'thi-khac-k-su' }));
      await c.click(act('learn-kid', { kid: 'k-sa' }));
      for (const v of ['tren-lop', 'hoc-them', 'thi']) await c.click(act('learn-tab', { v }));
      await c.click(act('learn-kid', { kid: 'k-su' }));
      // Việc ôn tới ngày hiện ở màn Hôm nay (khối Ôn thi) và ở Chế độ cho bé; tick là ôn xong.
      await c.hash('#hom-nay');
      await c.click(act('today-kid', { kid: 'k-su' }));
      await c.click(act('today-menu'));
      await c.click('#modal ' + act('sheet-open'), { label: 'bản in kế hoạch tuần có lịch thi và việc ôn' });
      await c.click(X);
      await c.click(act('today-menu'));
      await c.click('#modal ' + act('km-open'));
      await c.click(act('km-kid', { kid: 'k-su' }), { optional: true });
      await c.click('#km ' + act('exam-step'), { nth: 0, label: 'con tick việc ôn thi' });
      await c.check('#km input[name="kmtab"][value="learn"]');
      await c.click('#km ' + act('learn-tab', { v: 'thi' }));
      await c.hold('#km [data-hold]');
      await c.click(act('exam-step'), { nth: 0, label: 'bố mẹ tick việc ôn ở Hôm nay' });
      await c.click(act('tkb-go', { tab: 'thi' }), { nth: 0 });
      await c.click(act('exam-form', { id: 'ev-1' }));
      await c.click('#modal ' + act('exam-del'));
      await c.click('#modal ' + act('exam-del'), { label: 'bấm lần nữa để xoá lịch thi' });
      await c.click(act('learn-kid', { kid: 'all' }));
      // Trang sổ học của từng cô.
      for (const id of ['lop-k-su-0', 'lop-k-su-1', 'lop-k-sa-2', 'lop-k-sa-3']) await c.hash('#lich-hoc/so/' + id);
      await c.hash('#lich-hoc/so/lop-k-su-0');
      await c.click(act('sess-toggle'), { nth: 0 });
      await c.click(act('so-menu'));
      await c.click(X);
      await c.click(act('fee-paid'), { nth: 0, label: 'xác nhận học phí' });
      await c.click(act('fee-unpaid'), { nth: 0 });
      await c.click(act('cls-link'));
      await c.click(X);
      await c.click(act('bank-form'));
      await c.fill({ '#bbank': 'Vietcombank', '#bnumber': '0123456789', '#bholder': 'Nguyen Thi Thao', '#bnote': 'Ghi tên con' });
      await c.click('#modal ' + act('bank-save'));
      await c.hash('#lich-hoc/so/lop-k-sa-2');
      await c.click(act('fee-paid'), { nth: 0, label: 'xác nhận học phí' });
      await c.click(act('so-menu'));
      await c.click('#modal ' + act('cls-form'));
      await c.fill({ '#clfee': '150000', '#clbook': 'Nhật ký Tiếng Việt của Sa' });
      await c.click('#modal ' + act('cls-save'));
      await c.click(act('so-menu'));
      await c.click('#modal ' + act('cls-print'));
      await c.click(act('so-back'));
      await c.hash('#lich-hoc/so/khong-co');
    },
  },

  // Mai nghỉ cả học chính lẫn học thêm (mốc Nghỉ học bật Nghỉ cả học thêm): tối nay việc chuẩn bị cho hôm sau không hiện,
  // bài có hạn ngày mai hiện mờ, lịch ngày mai không có buổi học thêm.
  {
    ten: 'ngay-nghi',
    async chay(c) {
      await c.go('/#lich-hoc');
      await c.check('input[name="truong"][value="moc"]');
      await c.click(act('page-add'));
      await c.fill({ '#ename': 'Nghỉ cả ngày', '#efrom': '2026-11-24' });
      await c.fill({ '#ekind': 'holiday' });
      await c.fill({ '#eoff': 'both' });
      await c.click('#modal ' + act('event-save'));
      await c.check('input[name="truong"][value="bai"]');
      await c.click(act('learn-tab', { v: 'hoc-them' }));
      await c.hash('#hom-nay');
      await c.click(act('today-kid', { kid: 'k-sa' }));
      await c.click(act('slot-toggle'), { text: 'Buổi tối' });
      await c.click(act('today-kid', { kid: 'k-su' }));
      await c.click(act('slot-toggle'), { text: 'Buổi tối' });
      await moDai(c);
      await c.click(act('day-set', { d: '2026-11-24' }));
      await c.hash('#lich-hoc');
      await c.click(act('learn-tab', { v: 'tren-lop' }));
      await c.check('input[name="truong"][value="moc"]');
      await c.click(act('event-form') + '[aria-label="Sửa: Nghỉ cả ngày"]');
      await c.fill({ '#ekind': 'event' });
      await c.fill({ '#ekind': 'holiday' });
      await c.click(X);
      // Thêm ngày nghỉ từ menu ⋯ của Hôm nay: Thứ Năm 26/11 Sa chỉ nghỉ học thêm, tối Thứ Tư việc chuẩn bị cho buổi học thêm hiện mờ.
      await c.hash('#hom-nay');
      await c.click(act('today-kid', { kid: 'k-sa' }));
      await moDai(c);
      await c.click(act('day-set', { d: '2026-11-26' }));
      await c.click(act('today-menu'));
      await c.click('#modal ' + act('dayoff-form'));
      await c.fill({ '#eoff': 'lessons' });
      await c.check('#modal input[name="ekid"][value="k-sa"]');
      await c.click('#modal ' + act('event-save'));
      await c.hash('#lich-hoc');
      await c.click(act('learn-kid', { kid: 'k-sa' }));
      await c.click(act('event-form') + '[aria-label="Sửa: Nghỉ học thêm"]');
      await c.click(X);
      await c.click(act('learn-tab', { v: 'hoc-them' }));
      await c.click(act('learn-tab', { v: 'tren-lop' }));
      await c.click(act('learn-kid', { kid: 'all' }));
      await c.hash('#hom-nay');
      await c.click(act('today-kid', { kid: 'k-sa' }));
      await moDai(c);
      await c.click(act('day-set', { d: '2026-11-25' }));
      await c.click(act('slot-toggle'), { text: 'Buổi tối' });
      await moDai(c);
      await c.click(act('day-set', { d: '2026-11-26' }));
      // Menu ⋯ của Hôm nay: ngày đang xem đã có ngày nghỉ thì mở ngày nghỉ đó.
      await c.click(act('today-menu'));
      await c.click('#modal ' + act('dayoff-form'));
      await c.click(X);
      await moDai(c);
      await c.click(act('day-set', { d: '2026-11-27' }));
      await c.click(act('today-menu'));
      await c.click('#modal ' + act('dayoff-form'));
      await c.fill({ '#eoff': 'school' });
      await c.click('#modal ' + act('event-save'));
      // Chế độ cho bé tối nay (mai 24/11 nghỉ cả hai): việc chuẩn bị và mục con "(mai đi học)" hiện mờ.
      await moDai(c);
      await c.click(act('day-set', { d: '2026-11-23' }));
      await c.click(act('today-menu'));
      await c.click('#modal ' + act('km-open'));
      await c.click(act('km-kid', { kid: 'k-sa' }));
    },
  },

  // Bước một lần nghi2411 (mot-lan.js): bố mẹ đã tự thêm mốc Nghỉ học 24/11 cho Su; app bật Nghỉ cả học thêm cho mốc đó và thêm mốc chung của cả nhà.
  {
    ten: 'tu-ghi-nghi',
    sua: sua(d => { delete d.paid.caidat.nghi2411; d.events['ev-5'] = { name: 'Nghỉ học', icon: '🏖️', kind: 'holiday', from: '2026-11-24', kids: ['k-su'] }; }),
    async chay(c) {
      await c.go('/#hom-nay');
      await c.click(act('today-kid', { kid: 'k-sa' }));
      await c.hash('#lich-hoc');
      await c.check('input[name="truong"][value="moc"]');
    },
  },

  // Bước một lần tbc2511 (mot-lan.js): bài của Su theo tin cô chủ nhiệm nhắn 25/11. Tối 25/11: Bài cần nộp ở Hôm nay có bài Tiếng Việt, Tiếng Anh
  // (link ôn bài bấm mở được), bài Mĩ thuật hạn 2/12 nằm ở Học tập › Bài tập. Su đã tự ghi bài Tiếng Việt hạn 26/11 thì không thêm bài Tiếng Việt nữa.
  {
    ten: 'tin-co-2511',
    gio: '2026-11-25T19:30:00+07:00',
    sua: sua(d => { delete d.paid.caidat.tbc2511;
      d.tasks['t-tv'] = { kid: 'k-su', title: 'Chuẩn bị bài viết', kind: 'bt', subj: 'Tiếng Việt', due: '2026-11-26', notes: '', steps: [], done: false, doneAt: '', by: 'k-su' }; }),
    async chay(c) {
      await c.go('/#hom-nay');
      await c.click(act('today-kid', { kid: 'k-su' }));
      await c.click(act('task-step', { id: 'tbc-2511-ta', i: 0 }), { label: 'tick bước Làm bài 1' });
      await c.hash('#lich-hoc');
      await c.click(act('learn-tab', { v: 'tren-lop' }));
      await c.check('input[name="truong"][value="bai"]');
      await c.click(act('task-form', { id: 'tbc-2511-mt' }));
      await c.click(X);
      await c.reload('tải lại: không thêm bài lần nữa');
      // Chế độ cho bé của Su: link ôn bài hiện ở Bài cần nộp.
      await c.go('/#hom-nay');
      await c.click(act('today-menu'));
      await c.click('#modal ' + act('km-open'));
      await c.click(act('km-kid', { kid: 'k-su' }));
    },
  },

  // Bước một lần thi1con (mot-lan.js): lịch thi ghi chung cả nhà hoặc cho cả hai con được tách ra, mỗi con một bản; lịch thi của một con giữ nguyên.
  {
    ten: 'tach-lich-thi',
    sua: sua(d => { delete d.paid.caidat.thi1con;
      d.events['ev-6'] = { name: 'Kiểm tra học kì I', icon: '📝', kind: 'exam', from: '2026-12-14', to: '2026-12-18', kids: [] };
      d.events['ev-7'] = { name: 'Kiểm tra học kì I', icon: '📝', kind: 'exam', from: '2026-12-15', kids: ['k-su', 'k-sa'], subj: 'Toán', content: 'Phân số', plan: [{ t: 'Phân số', d: '2026-11-23', done: false }] }; }),
    async chay(c) {
      await c.go('/#lich-hoc');
      await c.click(act('learn-tab', { v: 'thi' }));
      // Su có bài kiểm tra 26/11 gần hơn nên Kiểm tra học kì I nằm ở Kỳ thi khác; Sa chỉ có kỳ này nên hiện luôn.
      await c.click(act('sec-toggle', { key: 'thi-khac-k-su' }));
      await c.click(act('exam-step', { id: 'ev-7-k-su' }), { label: 'Su tick việc ôn: bản của Sa không đổi' });
      await c.click(act('exam-form', { kid: 'k-sa' }) + '[data-like]', { label: 'thêm môn cho Sa: form chọn sẵn Sa' });
      await c.click(X);
      await c.reload('tải lại: không tách thêm lần nữa');
    },
  },

  // Tài khoản: ghi phạt (cả phạt tăng nặng), phí sử dụng theo giờ, thưởng thêm, chi tiêu, phiếu thưởng, duyệt, lịch sử, mục tiêu.
  // Kiểm tra học kì I lớp 4 (cờ hk1l4, mot-lan.js) và Làm bài thử (luyen-thi.js). Bố mẹ đã tự nhập lịch thi Toán của Su: app chỉ gắn bộ câu hỏi,
  // không thêm bản trùng; các môn khác được thêm kèm nội dung, kế hoạch ôn. Làm thử trắc nghiệm, gõ đáp số, tự luyện; con làm thử trên máy của con.
  {
    ten: 'lam-bai-thu',
    gio: '2026-12-12T09:00:00+07:00',
    sua: sua(d => { delete d.paid.caidat.hk1l4; for (const id of Object.keys(d.events)) if (id.startsWith('hk1-2026-')) delete d.events[id];
      d.events['ev-8'] = { name: 'Kiểm tra cuối kì I', icon: '📝', kind: 'exam', from: '2026-12-23', kids: ['k-su'], subj: 'Toán', content: 'Số có nhiều chữ số' }; }),
    async chay(c) {
      await c.go('/#lich-hoc');
      await c.click(act('learn-kid', { kid: 'k-su' }));
      await c.click(act('learn-tab', { v: 'thi' }), { label: 'tab Thi: lịch Kiểm tra học kì I đã thêm, Toán của bố mẹ có nút Làm bài thử' });
      await c.click(act('sec-toggle', { key: 'thi-khac-k-su' }), { optional: true });
      await c.click('.quiz-go ' + act('quiz-open'), { nth: 0, label: 'mở bài thử môn đầu tiên' });
      await c.cho(3000, 'tải xong bộ câu hỏi');
      await c.click('#modal ' + act('quiz-part', { i: 0 }), { label: 'làm phần đầu' });
      for (let i = 0; i < 6; i++) {
        await c.click('#modal ' + act('quiz-pick'), { nth: i % 2, optional: true });
        await c.click('#modal ' + act('quiz-next'), { optional: true });
      }
      await c.click('#modal ' + act('quiz-retry'), { optional: true, label: 'làm lại câu sai' });
      await c.click('#modal ' + act('quiz-home'), { optional: true });
      await c.click('#modal ' + act('quiz-part', { i: -1 }), { optional: true, label: 'trộn ngẫu nhiên 10 câu' });
      await c.click(X);
      await c.click(act('quiz-open', { id: 'ev-8' }), { label: 'bài thử Toán gắn vào lịch thi bố mẹ đã nhập' });
      await c.cho(3000);
      await c.click('#modal ' + act('quiz-part', { i: 1 }), { label: 'phần tính: gõ đáp số' });
      await c.click('#modal ' + act('quiz-check'), { label: 'chưa gõ: báo' });
      await c.fill({ '#quiz-in': '1' });
      await c.click('#modal ' + act('quiz-check'), { label: 'gõ sai: hiện đáp số' });
      await c.click(X);
      await c.click('.quiz-go ' + act('quiz-open'), { nth: 0 });
      await c.cho(3000);
      await c.click('#modal ' + act('quiz-part', { i: 15 }), { label: 'phần tự luyện' });
      await c.click('#modal ' + act('quiz-hint'), { optional: true });
      await c.click('#modal ' + act('quiz-self', { v: '1' }), { optional: true, label: 'tự chấm: làm được' });
      await c.click(X);
      await c.click('.quiz-go ' + act('quiz-open', { id: 'hk1-2026-kh-k-su' }), { label: 'bài thử Khoa học: đề ôn của cô' });
      await c.cho(3000);
      await c.click('#modal ' + act('quiz-part', { i: 0 }));
      for (let i = 0; i < 3; i++) {
        await c.click('#modal ' + act('quiz-check'), { optional: true, label: 'câu chọn nhiều ý: chưa chọn thì báo' });
        await c.click('#modal ' + act('quiz-pick'), { nth: 0, optional: true });
        await c.click('#modal ' + act('quiz-pick'), { nth: 1, optional: true });
        await c.click('#modal ' + act('quiz-check'), { optional: true });
        await c.click('#modal ' + act('quiz-next'), { optional: true });
      }
      await c.click(X);
      await c.click(act('exam-form', { id: 'ev-8' }));
      await c.click('#modal ' + act('exam-save'), { label: 'sửa lịch thi vẫn giữ bộ câu hỏi và kết quả' });
      await c.hash('#hom-nay');
      await c.click(act('today-kid', { kid: 'k-su' }));
      await c.click(act('quiz-open'), { nth: 0, optional: true, label: 'nút Làm bài thử ở khối Ôn thi' });
      await c.click(X, { optional: true });
      await c.reload('tải lại: không thêm lịch thi lần nữa');
    },
  },
  // Bước một lần hk1l4b: lịch thi môn nhóm 2 đã thêm với đợt 14/12 – 27/12 đổi thành 14/12 – 25/12, thay dòng "trường chưa báo"; lịch bố mẹ đã sửa ngày giữ nguyên.
  {
    ten: 'hk1-nhom2',
    gio: '2026-12-12T09:00:00+07:00',
    sua: sua(d => { delete d.paid.caidat.hk1l4b;
      d.events['hk1-2026-lsdl-k-su'] = { ...d.events['hk1-2026-lsdl-k-su'], to: '2026-12-27', content: 'Ngày thi: trường chưa báo (trong đợt 14/12 – 27/12)\nHà Nội' };
      d.events['hk1-2026-kh-k-su'] = { ...d.events['hk1-2026-kh-k-su'], to: '2026-12-20' }; }),
    async chay(c) {
      await c.go('/#lich-hoc');
      await c.click(act('learn-kid', { kid: 'k-su' }));
      await c.click(act('learn-tab', { v: 'thi' }), { label: 'LS-ĐL đổi thành 14/12 – 25/12; Khoa học bố mẹ đã sửa ngày giữ nguyên' });
    },
  },
  {
    ten: 'lam-bai-thu-con',
    gio: '2026-12-12T09:00:00+07:00',
    sua: (ls, { pinHash, PIN }) => { const d = data(ls); d.paid.caidat = { ...d.paid.caidat, pin: pinHash(PIN) }; ls[MAIN] = JSON.stringify(d); ls['be-cham-ngoan-role'] = JSON.stringify({ local: 'k-su' }); return ls; },
    async chay(c) {
      await c.go('/');
      await c.click(act('km-tin-close'), { optional: true });
      await c.click('#km ' + act('quiz-open'), { nth: 0, label: 'con mở bài thử từ khối Ôn thi: vào thẳng các bài của việc ôn hôm nay' });
      await c.cho(3000);
      await c.click('#modal ' + act('quiz-home'), { optional: true, label: 'chọn phần khác' });
      await c.click('#modal ' + act('quiz-part', { i: 3 }));
      await c.click('#modal ' + act('quiz-pick'), { nth: 0 });
      await c.click(X);
    },
  },
  // Kiểm tra học kì I lớp 7 của Sa (cờ hk1l7): tab Thi của Sa có lịch 15/12 – 25/12 và các môn đánh giá theo thời khoá biểu; Sa làm bài thử
  // trên máy của Sa: Toán gõ phân số (dấu trừ gõ thường hay gõ − đều được), Ngữ văn có bài đọc.
  {
    ten: 'lam-bai-thu-sa',
    gio: '2026-12-12T09:00:00+07:00',
    async chay(c) {
      await c.go('/#lich-hoc');
      await c.click(act('learn-kid', { kid: 'k-sa' }));
      await c.click(act('learn-tab', { v: 'thi' }), { label: 'tab Thi của Sa: lịch Kiểm tra học kì I lớp 7' });
      await c.click('.quiz-go ' + act('quiz-open', { id: 'hk1-2026-van-k-sa' }), { label: 'bài thử Ngữ văn 7' });
      await c.cho(3000);
      await c.click('#modal ' + act('quiz-part', { i: 0 }), { label: 'Đề số 1: có bài thơ để đọc' });
      await c.click('#modal ' + act('quiz-pick'), { nth: 0 });
      await c.click(X);
    },
  },
  {
    ten: 'lam-bai-thu-sa-con',
    gio: '2026-12-12T09:00:00+07:00',
    sua: (ls, { pinHash, PIN }) => { const d = data(ls); d.paid.caidat = { ...d.paid.caidat, pin: pinHash(PIN) }; ls[MAIN] = JSON.stringify(d); ls['be-cham-ngoan-role'] = JSON.stringify({ local: 'k-sa' }); return ls; },
    async chay(c) {
      await c.go('/');
      await c.click(act('km-tin-close'), { optional: true });
      await c.click('#km ' + act('quiz-open'), { nth: 0, label: 'Sa mở bài thử từ khối Ôn thi: vào thẳng phần tính và tìm x' });
      await c.cho(3000);
      await c.click('#modal ' + act('quiz-home'), { optional: true });
      await c.click('#modal ' + act('quiz-part', { i: 1 }), { label: 'Toán: Tìm x' });
      await c.fill({ '#quiz-in': '−1/2' });
      await c.click('#modal ' + act('quiz-check'), { label: 'gõ phân số' });
      await c.click(X);
    },
  },
  // Tab Thi gọn: mỗi môn một dòng, xếp theo ngày thi, môn thi gần nhất có việc ôn hôm nay mở sẵn, môn chỉ đánh giá trong giờ gom một dòng gập.
  // Việc ôn có phần bài thử: nút Làm bài thử phần này mở thẳng các phần đó, làm hết một lượt thì việc ôn tự tick, mỗi phần ghi một dòng kết quả.
  {
    ten: 'on-thi-gon',
    gio: '2026-12-12T17:00:00+07:00',
    async chay(c) {
      await c.go('/#lich-hoc');
      await c.click(act('learn-kid', { kid: 'k-sa' }));
      await c.click(act('learn-tab', { v: 'thi' }), { label: 'Sa: Toán mở sẵn, Ngữ văn ghi việc ôn hôm nay, bốn môn đánh giá trong giờ gom một dòng' });
      await c.click(act('sess-toggle', { key: 'thi-gio-k-sa' }), { label: 'mở dòng Đánh giá trong giờ học' });
      await c.click(act('sess-toggle', { key: 'thi-hk1-2026-toan-k-sa' }), { label: 'gập Toán' });
      await c.click(act('sess-toggle', { key: 'thi-hk1-2026-van-k-sa' }), { label: 'mở Ngữ văn' });
      await c.click(act('quiz-open', { id: 'hk1-2026-toan-k-sa', i: 0 }), { label: 'Làm bài thử phần này: Số hữu tỉ và Tìm x' });
      await c.cho(3000);
      for (let i = 0; i < 20; i++) {
        await c.click('#modal ' + act('quiz-pick'), { nth: 0, optional: true });
        if (await c.eval(() => !!document.querySelector('#quiz-in:not([disabled])'))) { await c.fill({ '#quiz-in': '1' }); await c.click('#modal ' + act('quiz-check'), { optional: true }); }
        await c.click('#modal ' + act('quiz-next'), { optional: true });
      }
      await c.click(X, { label: 'xong lượt: việc ôn Toán hôm nay tự tick, kết quả từng phần' });
      await c.click(act('learn-kid', { kid: 'k-su' }), { label: 'Su: Tiếng Việt (đọc) mở sẵn, ba môn đánh giá trong giờ gom một dòng' });
      await c.click(act('quiz-open', { id: 'hk1-2026-ta-viet-k-su', i: 0 }), { label: 'Tiếng Anh: Unit 6 và Unit 7' });
      await c.cho(3000);
      await c.click('#modal ' + act('quiz-pick'), { nth: 0 });
      await c.click(X);
      await c.hash('#hom-nay');
      await c.click(act('today-kid', { kid: 'k-sa' }), { label: 'Hôm nay: dòng lịch thi chỉ nêu hai môn thi gần nhất' });
      await c.click(act('exam-form', { id: 'hk1-2026-van-k-sa' }), { optional: true });
      await c.hash('#lich-hoc');
      await c.click(act('learn-kid', { kid: 'k-sa' }));
      await c.click(act('exam-form', { id: 'hk1-2026-van-k-sa' }), { label: 'sửa lịch thi Ngữ văn' });
      await c.click('#modal ' + act('exam-save'), { label: 'lưu: việc ôn vẫn giữ phần bài thử' });
    },
  },
  // Chỗ yếu và tiến độ cho bố: làm bài thử thì nhớ câu sai; tab Thi có mục Cần ôn lại và nút Làm lại câu đang sai; trang bài thử có dòng làm lại
  // câu đang sai, phần dưới 70% ghi cần ôn lại. Hôm nay và Bản tin của bố có môn đáng lo (việc ôn trễ, bài thử thấp, chưa làm bài thử).
  {
    ten: 'on-thi-cho-yeu',
    gio: '2026-12-13T17:00:00+07:00',
    async chay(c) {
      await c.go('/#lich-hoc');
      await c.click(act('learn-kid', { kid: 'k-sa' }));
      await c.click(act('learn-tab', { v: 'thi' }), { label: 'Toán có việc ôn trễ: mở sẵn' });
      await c.click('.quiz-go ' + act('quiz-open', { id: 'hk1-2026-toan-k-sa' }));
      await c.cho(3000);
      await c.click('#modal ' + act('quiz-part', { i: 3 }), { label: 'Hình học' });
      for (let i = 0; i < 12; i++) {
        await c.click('#modal ' + act('quiz-pick'), { nth: i % 3 ? 1 : 0, optional: true });
        if (await c.eval(() => !!document.querySelector('#quiz-in:not([disabled])'))) { await c.fill({ '#quiz-in': '1' }); await c.click('#modal ' + act('quiz-check'), { optional: true }); }
        await c.click('#modal ' + act('quiz-next'), { optional: true });
      }
      await c.click('#modal ' + act('quiz-home'), { label: 'trang bài thử: Làm lại các câu đang sai, Hình học cần ôn lại' });
      await c.click(X, { label: 'tab Thi: Toán có mục Cần ôn lại' });
      await c.click(act('quiz-open', { id: 'hk1-2026-toan-k-sa', sai: '1' }), { label: 'Làm lại câu đang sai' });
      await c.cho(3000);
      await c.click('#modal ' + act('quiz-pick'), { nth: 0, optional: true });
      await c.click(X);
      await c.hash('#hom-nay');
      await c.click(act('today-kid', { kid: 'k-sa' }), { label: 'Hôm nay của Sa: môn đáng lo đứng đầu khối Ôn thi' });
      await c.click(act('today-menu'));
      await c.click('#modal ' + act('today-mode', { v: 'tin' }), { label: 'Bản tin: mỗi kỳ thi một dòng, rồi môn đáng lo' });
    },
  },
  // Bước một lần hk1q: việc ôn của lịch thi đã thêm trước khi có phần bài thử thì gắn thêm q; việc bố mẹ đã sửa chữ thì giữ nguyên.
  {
    ten: 'hk1q',
    gio: '2026-12-12T17:00:00+07:00',
    sua: sua(d => { delete d.paid.caidat.hk1q;
      for (const e of Object.values(d.events)) if (Array.isArray(e.plan)) e.plan = e.plan.map(({ q, ...p }) => p);
      d.events['hk1-2026-toan-k-sa'].plan[1].t = 'Bài toán giảm giá (bố sửa)'; }),
    async chay(c) {
      await c.go('/#lich-hoc');
      await c.click(act('learn-kid', { kid: 'k-sa' }));
      await c.click(act('learn-tab', { v: 'thi' }), { label: 'việc ôn Toán hôm nay có lại nút Làm bài thử phần này' });
    },
  },
  {
    ten: 'tai-khoan',
    async chay(c) {
      await c.go('/#tai-khoan');
      await c.click(act('tin-day'), { nth: 1, label: 'biểu đồ tiền của con: chọn cột thứ hai' });
      await c.click(act('acct-preset', { id: 'gia-noi-nong' }), { label: 'ghi phạt Nổi nóng' });
      await c.click(act('acct-preset', { id: 'pen-hw' }), { label: 'ghi phạt Thiếu BTVN lần 1' });
      await c.click(act('acct-preset', { id: 'pen-hw' }), { label: 'ghi phạt Thiếu BTVN lần 2' });
      await c.click(act('acct-preset', { id: 'gia-danh-nhau' }));
      await c.click(act('acct-preset', { id: 'gia-danh-nhau' }), { label: 'bấm lần nữa: mất tiền cả tuần' });
      await c.fill({ '#aamt': '7000', '#anote': 'Làm vỡ cốc' });
      await c.click(act('acct-custom'));
      await c.check('input[name="akind"][value="bonus"]');
      await c.fill({ '#aamt': '30000', '#anote': 'Giúp bà' });
      await c.click(act('acct-custom'));
      await c.click(act('acct-preset', { id: 'merit-3' }), { optional: true });
      await c.check('input[name="akind"][value="spend"]');
      await c.click(act('num-step', { t: 'amins', n: '15' }), { label: 'nút + của số phút: 30 lên 45' });
      await c.click(act('num-step', { t: 'amins', n: '15' }), { label: 'nút + của số phút: 45 lên 60' });
      await c.click(act('acct-preset', { id: 'gia-xem-tv' }), { label: 'phí sử dụng Xem TV 1 giờ: trừ 50.000đ (25.000đ mỗi 30 phút)' });
      await c.click(act('acct-preset', { id: 'gia-chon-mon-an-sang' }), { optional: true });
      await c.click(act('acct-preset', { id: 'gia-mot-ngay-khong-lam-viec-nha' }), { optional: true });
      await c.fill({ '#askip': '2026-11-25' });
      await c.click('#modal ' + act('acct-preset'), { optional: true, label: 'đổi phiếu nghỉ' });
      await c.fill({ '#aamt': '15000', '#anote': 'Mua kem' });
      await c.click(act('acct-custom'));
      await c.click(act('sec-toggle', { key: 'acct-used' }), { label: 'Đã dùng vào đâu: xem từng khoản' });
      await c.click(act('sec-toggle', { key: 'acct-hist' }));
      await c.click(act('sec-toggle', { key: 'acct-hist' }));
      await c.click(act('hist-all'), { optional: true });
      await c.click(act('ledger-undo'), { nth: 0 });
      await c.click(act('ledger-undo'), { nth: 0, label: 'bấm lần nữa để huỷ' });
      await c.click(act('acct-kid', { kid: 'k-sa' }));
      await c.click('#app ' + act('tin-kid'), { label: 'dòng Chờ bố duyệt của Sa: sang đầu màn Hôm nay để duyệt' });
      await c.click(act('merit-ok', { id: 'l4' }));
      await c.hash('#tai-khoan');
      await c.click(act('acct-menu'));
      await c.click('#modal ' + act('bal-form'));
      await c.fill({ '[data-bal="k-sa"]': '120000' });
      await c.click('#modal ' + act('bal-save'));
      await c.click(act('page-add'));
      await c.click('#modal ' + act('acct-mode', { v: 'spend' }));
      await c.click(act('goal-form', { id: 'g2' }));
      await c.fill({ '#gprice': '120000', '#gname': 'Sách truyện tranh' });
      await c.click('#modal ' + act('goal-save'));
      await c.click(act('goal-up', { id: 'g3' }), { optional: true });
      await c.click(act('goal-form', { kid: 'k-sa' }));
      await c.fill({ '#gname': 'Bóng rổ', '#gprice': '250000' });
      await c.click('#modal ' + act('goal-save'));
      await c.click(act('goal-buy'), { optional: true });
      await c.click(act('goal-buy'), { optional: true, label: 'bấm lần nữa để mua' });
      await c.click(act('acct-kid', { kid: 'k-su' }));
    },
  },

  // Quy định: menu ⋯ và +, form bốn loại việc và bốn loại mục giá, sửa, xoá, gập nhóm, các bản in.
  {
    ten: 'quy-dinh',
    async chay(c) {
      await c.go('/#quy-dinh');
      await c.click(act('price-menu'));
      await c.click(X);
      for (const kind of ['week', 'each', 'extra', 'fun']) { await c.click(act('page-add')); await c.click('#modal ' + act('chore-form', { kind })); await c.click(X); }
      for (const kind of ['merit', 'penalty', 'fee', 'gift']) { await c.click(act('page-add')); await c.click('#modal ' + act('price-form', { kind })); await c.click(X); }
      await c.click(act('chore-form', { kind: 'week' }));
      await c.fill({ '#cslot': 'toi' });
      await c.click('#modal ' + act('time-open', { t: 'ctime' }), { label: 'thước Giờ: mở khi chưa có giờ' });
      await c.phim('#tr-ctime .tr-s', 'ArrowRight', 'thước Giờ: sang phải một vạch');
      await c.click('#modal ' + act('time-clear', { t: 'ctime' }), { label: 'thước Giờ: bấm Bỏ giờ' });
      await c.fill({ '#cslot': '' }, 'thước Giờ: trả lại buổi');
      await c.fill({ '#cname': 'Tưới cây', '#ctime': '17:00', '#csteps': 'Tưới chậu trước\nTưới chậu sau' });
      await c.check('#modal input[name="cday"][value="0"]', false);
      await c.check('#cimp');
      await c.click('#modal ' + act('chore-save'));
      await c.click(act('chore-form', { id: 'mau-lau-ban' }));
      await c.fill({ '#ckind': 'extra' });
      await c.fill({ '#cmoney': '3000' });
      await c.click('#modal ' + act('chore-save'));
      await c.click(act('chore-form', { id: 'mau-do-rac' }));
      await c.click('#modal ' + act('chore-del'));
      await c.click('#modal ' + act('chore-del'), { label: 'bấm lần nữa để xoá' });
      await c.click(act('chore-form', { id: 'mau-choi-game-hoac-dung-ipad-dien-thoai-15-phut' }));
      await c.click(X);
      await c.click(act('price-form', { id: 'gia-noi-tuc' }));
      await c.fill({ '#pprice': '15000', '#pagain': '30000' });
      await c.click('#modal ' + act('price-save'));
      await c.click(act('price-form', { kind: 'penalty' }));
      await c.fill({ '#pname': 'Bỏ bữa', '#pprice': '5000' });
      await c.click('#modal ' + act('price-save'));
      await c.click(act('price-form', { kind: 'gift' }));
      await c.fill({ '#pname': 'Đi công viên', '#pprice': '30000', '#pnote': 'Cuối tuần' });
      await c.click('#modal ' + act('price-save'));
      await c.click(act('sec-toggle', { key: 'bg-week' }));
      await c.click(act('sec-toggle', { key: 'bg-week' }));
      await c.click(act('sec-toggle', { key: 'bg-extra' }));
      await c.click(act('rule-full'), { label: 'Chi tiết: danh sách đủ ngày, buổi, ai làm' });
      await c.click(act('rule-full'), { label: 'Gọn: về lưới ô' });
      await c.click(act('price-menu'));
      await c.click('#modal ' + act('prices-print'));
      await c.click(act('price-menu'));
      await c.click('#modal ' + act('coupons-print'));
      await c.click(act('price-menu'));
      await c.click('#modal ' + act('sheet-open'));
      await c.click('#modal ' + act('print'));
      await c.click(X);
      await c.go('/#bang-gia', 'mở link cũ #bang-gia');
    },
  },

  // Gia đình: sửa con, thêm con, các con ở đâu, đặt mã PIN, nạp lịch, link cho máy của con.
  {
    ten: 'gia-dinh',
    async chay(c) {
      await c.go('/#gia-dinh');
      await c.click(act('kid-form', { id: 'k-su' }));
      await c.fill({ '#kdb': '20000' });
      await c.check('#modal input[name="kava"][value="set:ngua"]');
      await c.click('#modal ' + act('kid-save'));
      await c.click(act('page-add'));
      await c.fill({ '#kname': 'Bin' });
      await c.click(X);
      await c.click(act('stay-form'));
      await c.fill({ '[data-sn="0"]': 'Nhà B4', '[data-sd="3"]': 'Nhà ông bà' });
      await c.click('#modal ' + act('stay-save'));
      await c.click(act('seed-form'));
      await c.click(X);
      await c.click(act('pin-set'));
      await c.fill({ '#pin': '1234' });
      await c.click('#modal ' + act('pin-ok'));
      await c.click(act('tip-x', { id: 'may-nay' }), { label: 'đóng bong bóng Máy này là của bố mẹ' });
      await c.click(act('role-kid', { kid: 'k-sa' }));
      await c.click(X);
      await c.click(act('pin-menu'), { label: 'mở menu Mã PIN bố mẹ' });
      await c.click('#modal ' + act('pin-clear'));
      await c.click(act('pin-clear'), { label: 'bấm lần nữa để bỏ mã PIN' });
      await c.click(act('tip-x', { id: 'ma-pin' }), { label: 'đóng bong bóng Đặt mã PIN, dòng Mã PIN vẫn ghi Chưa đặt' });
      await c.reload();
      await c.click(act('export'), { label: 'tải bản sao lưu, dòng ghi Hôm nay' });
      await c.hash('#hom-nay');
    },
  },

  // Nộp bài cô giao trên máy của con: tải lên từng trang chưa phải là nộp; bấm Nộp bài mới tính; bài đã nộp không bỏ dấu được.
  {
    ten: 'nop-bai',
    sua: (ls, { pinHash, PIN }) => {
      const d = data(ls); d.paid.caidat = { ...d.paid.caidat, pin: pinHash(PIN) }; ls[MAIN] = JSON.stringify(d); ls['be-cham-ngoan-role'] = JSON.stringify({ local: 'k-su' });
      const k = 'misa-misu-so:lop-' + d.paid['lop-k-su-1'].code, so = JSON.parse(ls[k]);
      so.tasks = { ...(so.tasks || {}), 'hw-thu': { title: 'Bài tập trang 12, 13', notes: 'Làm hết bài 1 đến bài 4', due: '2026-11-26', steps: [], links: [], files: [], at: '2026-11-23T03:00:00.000Z' } };
      ls[k] = JSON.stringify(so); return ls;
    },
    async chay(c) {
      const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
      const trang = n => ({ name: `trang${n}.png`, mimeType: 'image/png', buffer: png });
      await c.go('/');
      await c.check('#km input[name="kmtab"][value="learn"]');
      await c.click('#km ' + act('learn-tab', { v: 'hoc-them' }));
      await c.click('#km [data-act="hw-view"][data-id$="~hw-thu"]', { label: 'mở bài cô giao' });
      await c.files('#sub-file', [trang(1), trang(2)], 'tải lên 2 trang: chưa nộp');
      await c.click('#modal ' + act('task-done'), { label: 'Nộp bài (2 file)' });
      await c.click('#km ' + act('sec-toggle', { key: 'so-done-lop-k-su-1' }), { label: 'mở Bài đã xong của sổ' });
      await c.click('#km [data-act="hw-view"][data-id$="~hw-thu"]', { label: 'mở lại bài đã nộp' });
      await c.files('#sub-file', [trang(3)], 'nộp thêm 1 trang');
      await c.click(X);
      await c.click('#km [data-act="task-done"][data-id$="~hw-thu"]', { label: 'bỏ dấu bài đã nộp: không được' });
      await c.click('#km [data-act="hw-view"][data-id$="~hw-thu"]', { label: 'mở lại bài đã nộp' });
      await c.click('#modal ' + act('sub-del'), { label: 'bỏ một file' });
      await c.click('#modal ' + act('sub-del'), { label: 'bấm lần nữa để bỏ file' });
      await c.click(X);
    },
  },

  // Con tự mua thời gian (Chế độ cho bé trên máy bố mẹ): con mua, màn của bố mẹ hiện Hãy thêm thời gian, bố bấm Đã thêm thì màn của con hiện Bố đã thêm;
  // bố mẹ Huỷ thì trả lại tiền; bố mẹ ghi hộ ở Chi tiêu cũng tính vào mức 1 giờ mỗi mục mỗi ngày.
  {
    ten: 'mua-thoi-gian',
    async chay(c) {
      await c.go('/#hom-nay');
      await c.click(act('today-menu'));
      await c.click('#modal ' + act('km-open'));
      await c.click(act('km-kid', { kid: 'k-su' }));
      await c.check('#km input[name="kmtab"][value="acct"]');
      await c.click('#km ' + act('buy-form', { id: 'gia-xem-tv' }));
      await c.click('#modal ' + act('buy-min', { m: '60' }));
      await c.click('#modal ' + act('buy-ok'), { label: 'Su mua Xem TV 1 giờ' });
      await c.click(X, { label: 'Xong' });
      await c.click('#km ' + act('buy-form', { id: 'gia-dien-thoai' }));
      await c.click('#modal ' + act('buy-ok'), { label: 'Su mua Điện thoại 30 phút' });
      await c.click(X, { label: 'Xong' });
      await c.check('#km input[name="kmtab"][value="today"]', true, 'Hôm nay của con: Chờ bố thêm thời gian');
      await c.hold('#km [data-hold]');
      await c.click(act('buy-added'), { nth: 0, label: 'bố bấm Đã thêm' });
      await c.click(act('ledger-undo'), { nth: 0 });
      await c.click(act('ledger-undo'), { nth: 0, label: 'bấm lần nữa: huỷ lần mua còn lại, trả lại tiền' });
      await c.hash('#tai-khoan');
      await c.click(act('acct-kid', { kid: 'k-su' }), { optional: true });
      await c.check('input[name="akind"][value="spend"]');
      for (let i = 0; i < 2; i++) await c.click(act('num-step', { t: 'amins', n: '15' }));
      await c.click(act('num-step', { t: 'amins', n: '15' }), { label: 'nút +: không quá 60 phút' });
      await c.click(act('acct-preset', { id: 'gia-dien-thoai' }), { label: 'bố mẹ ghi Điện thoại 1 giờ' });
      await c.click(act('acct-preset', { id: 'gia-dien-thoai' }), { label: 'ghi nữa: báo đã đủ 1 giờ hôm nay' });
      await c.hash('#hom-nay');
      await c.click(act('today-menu'));
      await c.click('#modal ' + act('km-open'));
      await c.click(act('km-kid', { kid: 'k-su' }), { optional: true });
      await c.check('#km input[name="kmtab"][value="acct"]', true, 'Tài khoản của con: Bố đã thêm, hai mục đã đủ 1 giờ');
    },
  },

  // Máy của con có mã PIN: chỉ thấy phần của Su, ba tab, tự thêm bài, báo thành tích, nhập PIN để thành máy bố mẹ.
  {
    ten: 'may-con',
    sua: (ls, { pinHash, PIN }) => { const d = data(ls); d.paid.caidat = { ...d.paid.caidat, pin: pinHash(PIN) }; ls[MAIN] = JSON.stringify(d); ls['be-cham-ngoan-role'] = JSON.stringify({ local: 'k-su' }); return ls; },
    async chay(c) {
      await c.go('/');
      await c.click('#km ' + act('tick', { kid: 'k-su', chore: 'mau-don-ban-hoc' }));
      await c.click('#km ' + act('step', { kid: 'k-su', chore: 'mau-checklist-truoc-khi-di-ngu', i: 3 }));
      await c.click('#km ' + act('tick', { kid: 'k-su', chore: 'mau-doc-sach-30-phut' }), { label: 'con đóng dấu Đọc sách' });
      await c.fill({ '#rwhat': 'Truyện cổ tích', '#rpages': '20' });
      await c.click('#modal ' + act('read-save'));
      await c.click('#km ' + act('task-done'), { nth: 0 });
      await c.click('#km ' + act('tkb-go'), { nth: 0 });
      await c.check('#km input[name="kmtab"][value="learn"]');
      for (const v of ['hoc-them', 'thi', 'tren-lop']) await c.click('#km ' + act('learn-tab', { v }));
      for (const v of ['tkb', 'moc', 'bai']) await c.check(`#km input[name="truong"][value="${v}"]`);
      await c.click('#km ' + act('task-form'), { nth: 0 });
      await c.fill({ '#ttitle': 'Con tự ghi: học từ mới' });
      await c.click('#modal ' + act('task-save'));
      await c.check('#km input[name="kmtab"][value="acct"]');
      await c.click('#km ' + act('tin-day'), { nth: 1, label: 'con chọn cột thứ hai của biểu đồ tiền' });
      // Con tự mua thời gian: chọn số phút muốn mua, mua, màn Đã mua thành công; mỗi mục mỗi ngày tối đa 1 giờ.
      await c.click('#km ' + act('buy-form', { id: 'gia-choi-game' }));
      await c.click('#modal ' + act('buy-min', { m: '60' }), { label: 'chọn 1 giờ: tiền tính lại' });
      await c.click('#modal ' + act('buy-min', { m: '30' }));
      await c.fill({ '#bmins': '45' });
      await c.click('#modal ' + act('buy-min', { m: '30' }), { label: 'thanh trượt: về mốc 30 phút' });
      await c.click('#modal ' + act('buy-ok'), { label: 'Mua Chơi game 30 phút' });
      await c.click(X, { label: 'Xong' });
      await c.click('#km ' + act('buy-form', { id: 'gia-choi-game' }), { label: 'mua tiếp: chỉ còn mốc 15 và 30 phút' });
      await c.click('#modal ' + act('buy-ok'), { label: 'Mua thêm 30 phút: đủ 1 giờ hôm nay, hết nút Mua' });
      await c.click(X, { label: 'Xong' });
      await c.click('#km ' + act('buy-form', { id: 'gia-xem-tv' }));
      await c.click('#modal ' + act('buy-min', { m: '45' }));
      await c.click('#modal ' + act('buy-ok'), { label: 'Mua Xem TV 45 phút' });
      await c.click(X, { label: 'Xong' });
      await c.click('#km ' + act('buy-form', { id: 'gia-xem-tv' }), { label: 'chỉ còn 15 phút: không có thanh trượt' });
      await c.click(X);
      await c.click('#km ' + act('sec-toggle', { key: 'acct-used' }), { label: 'Đã dùng vào đâu của con: xem từng khoản' });
      await c.click('#km ' + act('merit-open', { kid: 'k-su' }));
      await c.click('#modal ' + act('merit-pick'), { nth: 0 });
      await c.click('#modal ' + act('merit-ask'));
      await c.click('#km ' + act('merit-cancel'), { nth: 0 });
      await c.click('#km ' + act('merit-cancel'), { nth: 0, label: 'bấm lần nữa để huỷ' });
      await c.check('#km input[name="kmtab"][value="today"]');
      await c.click('#km ' + act('fun-form', { kid: 'k-su' }));
      await c.fill({ '#fname': 'Vẽ tranh' });
      await c.click('#modal ' + act('fun-ask'));
      // Máy của con không làm được việc của bố mẹ: bấm thử vẫn không có gì đổi.
      await c.eval(() => { const b = document.createElement('button'); b.dataset.act = 'kid-del'; b.dataset.id = 'k-sa'; document.body.appendChild(b); b.click(); b.remove(); });
      await c.snap('thử bấm Xoá con trên máy của con');
      await c.click('#km ' + act('role-parent'));
      await c.fill({ '#pin': '0000' });
      await c.click('#modal ' + act('pin-ok'), { label: 'nhập sai PIN' });
      await c.fill({ '#pin': '1234' });
      await c.click('#modal ' + act('pin-ok'), { label: 'nhập đúng PIN' });
    },
  },

  // Con xin thêm việc làm thêm trên máy của con (tên, tiền mỗi lần, ngày), sửa, huỷ; máy của con không tự duyệt được.
  // Bố mở khoá bằng PIN: duyệt một việc (đổi tiền mỗi lần) thành Việc làm thêm của Su, không duyệt việc kia.
  {
    ten: 'viec-con-xin',
    sua: (ls, { pinHash, PIN }) => { const d = data(ls); d.paid.caidat = { ...d.paid.caidat, pin: pinHash(PIN) }; ls[MAIN] = JSON.stringify(d); ls['be-cham-ngoan-role'] = JSON.stringify({ local: 'k-su' }); return ls; },
    async chay(c) {
      await c.go('/');
      await c.click('#km .slot-blank' + act('extra-form', { kid: 'k-su' }));
      await c.fill({ '#ename': 'Rửa xe đạp' });
      await c.fill({ '#emoney': '' });
      await c.click('#modal ' + act('extra-ask'), { label: 'chưa ghi tiền: nhắc con' });
      await c.fill({ '#emoney': '8000' });
      await c.click('#modal ' + act('extra-ask'));
      await c.click('#km .slot-blank' + act('extra-form', { kid: 'k-su' }));
      await c.fill({ '#ename': 'Gấp quần áo', '#emoney': '3000' });
      await c.click('#modal ' + act('extra-ask'));
      await c.click('#km .slot-blank' + act('extra-form', { kid: 'k-su' }));
      await c.fill({ '#ename': 'Tưới cây', '#emoney': '2000' });
      await c.click('#modal ' + act('extra-ask'));
      await c.click('#km .item ' + act('extra-form'), { nth: 0, label: 'mở lại yêu cầu đang chờ' });
      await c.fill({ '#emoney': '10000' });
      await c.click('#modal ' + act('extra-ask'), { label: 'sửa tiền rồi gửi lại' });
      await c.click('#km .item ' + act('extra-form'), { nth: 2 });
      await c.click('#modal ' + act('extra-cancel'));
      await c.click('#modal ' + act('extra-cancel'), { label: 'bấm lần nữa để huỷ' });
      // Con báo đã làm một việc tự do (không có trong lịch): chờ bố duyệt, chưa cộng tiền; huỷ một lần báo.
      await c.click('#km ' + act('job-form', { kid: 'k-su' }));
      await c.click('#modal ' + act('job-ask'), { label: 'chưa ghi tên việc: nhắc con' });
      await c.fill({ '#jname': 'Rửa xe giúp bố', '#jmoney': '15000' });
      await c.click('#modal ' + act('job-ask'));
      await c.click('#km ' + act('job-form', { kid: 'k-su' }));
      await c.fill({ '#jname': 'Nhặt lá ngoài sân', '#jmoney': '5000' });
      await c.click('#modal ' + act('job-ask'));
      await c.click('#km ' + act('job-form', { kid: 'k-su' }));
      await c.fill({ '#jname': 'Xách đồ giúp bà', '#jmoney': '4000' });
      await c.click('#modal ' + act('job-ask'));
      await c.click('#km .slot.tn4 ' + act('merit-cancel'), { nth: 2 });
      await c.click('#km .slot.tn4 ' + act('merit-cancel'), { nth: 2, label: 'bấm lần nữa để huỷ' });
      await c.eval(() => { const id = Object.keys(JSON.parse(localStorage.getItem('be-cham-ngoan-v1')).paid).find(x => x.startsWith('xin-') && !x.startsWith('xin-a')); const b = document.createElement('button'); b.dataset.act = 'extra-review'; b.dataset.id = id; document.body.appendChild(b); b.click(); b.remove(); });
      await c.snap('thử bấm Duyệt trên máy của con');
      await c.click('#km ' + act('role-parent'));
      await c.fill({ '#pin': '1234' });
      await c.click('#modal ' + act('pin-ok'));
      await c.click(act('extra-review'), { nth: 0 });
      await c.fill({ '#emoney': '6000' });
      await c.click('#modal ' + act('extra-ok'), { label: 'Duyệt với 6.000đ mỗi lần' });
      await c.click(act('extra-no'), { nth: 0 });
      await c.click(act('job-review'), { nth: 0 });
      await c.fill({ '#jmoney': '10000' });
      await c.click('#modal ' + act('job-ok'), { label: 'Duyệt Rửa xe giúp bố với 10.000đ' });
      await c.click(act('job-review'), { nth: 0 });
      await c.click('#modal ' + act('merit-no'), { label: 'Không duyệt Nhặt lá ngoài sân' });
      await c.hash('#tai-khoan');
      await c.hash('#quy-dinh');
    },
  },

  // Con xem lại ngày cũ trên máy của con (dải 7 ngày ở tab Hôm nay và ở tab Tài khoản), xin đóng dấu việc quên đóng dấu, huỷ một yêu cầu;
  // việc ghi đã đọc gì thì hỏi trước. Máy của con không tự duyệt được. Bố mở khoá: duyệt một việc, không duyệt một việc, tự đóng dấu một việc đang chờ.
  {
    ten: 'ngay-cu',
    sua: (ls, { pinHash, PIN }) => { const d = data(ls); d.paid.caidat = { ...d.paid.caidat, pin: pinHash(PIN) }; const su = d.done['2026-11-22']['k-su']; delete su['mau-doc-sach-30-phut']; delete su['mau-doc-sach-30-phut~r']; ls[MAIN] = JSON.stringify(d); ls['be-cham-ngoan-role'] = JSON.stringify({ local: 'k-su' }); return ls; },
    async chay(c) {
      await c.go('/');
      await moDai(c, true);
      await c.click('#km ' + act('km-day', { d: '2026-11-22' }));
      await c.click('#km ' + act('late-ask'), { nth: 0 });
      await c.click('#km ' + act('late-ask'), { nth: 0 });
      await c.click('#km ' + act('late-ask'), { nth: 0 });
      await c.click('#km ' + act('late-ask', { chore: 'mau-doc-sach-30-phut' }), { label: 'Đọc sách: hỏi đã đọc gì' });
      await c.fill({ '#rwhat': 'Truyện cổ tích', '#rpages': '15' });
      await c.click('#modal ' + act('late-ask'), { label: 'gửi bố duyệt kèm đã đọc gì' });
      await c.click('#km ' + act('late-cancel'), { nth: 2 });
      await c.click('#km ' + act('late-cancel'), { nth: 2, label: 'bấm lần nữa để huỷ' });
      await c.click('#km ' + act('km-day', { d: '2026-11-20' }));
      await c.click('#km ' + act('late-ask'), { nth: 0 });
      await c.check('#km input[name="kmtab"][value="acct"]');
      await c.click('#km ' + act('km-day', { d: '2026-11-21' }), { label: 'bấm ngày ở tab Tài khoản: sang tab Hôm nay' });
      await c.click('#km ' + act('km-day', { d: '2026-11-23' }), { label: 'Về hôm nay' });
      await c.eval(() => { const id = Object.keys(JSON.parse(localStorage.getItem('be-cham-ngoan-v1')).paid).find(x => x.startsWith('xin-t-')); const b = document.createElement('button'); b.dataset.act = 'late-ok'; b.dataset.id = id; document.body.appendChild(b); b.click(); b.remove(); });
      await c.snap('thử bấm Duyệt trên máy của con');
      await c.click('#km ' + act('role-parent'));
      await c.fill({ '#pin': '1234' });
      await c.click('#modal ' + act('pin-ok'));
      await c.click(act('late-ok'), { nth: 0 });
      await c.click(act('late-no'), { nth: 0 });
      await moDai(c);
      await c.click(act('day', { n: '-7' }));
      await moDai(c);
      await c.click(act('day-set', { d: '2026-11-22' }));
      await c.click('#app ' + act('tick', { kid: 'k-su', chore: 'mau-sap-xep-giay-dep' }), { label: 'bố tự đóng dấu một việc đang chờ duyệt: bỏ yêu cầu' });
      await c.click('#app ' + act('tick', { kid: 'k-su', chore: 'mau-sap-xep-giay-dep' }), { label: 'bỏ dấu: yêu cầu không hiện lại' });
      await c.click(act('late-ok'), { nth: 0, label: 'duyệt Đọc sách: ghi luôn đã đọc gì' });
    },
  },

  // Nhà có mã PIN mà máy này chưa chọn là của ai: hỏi một lần, chọn Sa.
  {
    ten: 'may-chua-chon',
    sua: (ls, { pinHash, PIN }) => { const d = data(ls); d.paid.caidat = { ...d.paid.caidat, pin: pinHash(PIN) }; ls[MAIN] = JSON.stringify(d); return ls; },
    async chay(c) {
      await c.go('/');
      await c.click(act('role-kid', { kid: 'k-sa' }));
      await c.click('#modal ' + act('role-kid-ok', { kid: 'k-sa' }));
      await c.check('#km input[name="kmtab"][value="acct"]');
      await c.reload();
    },
  },

  // Màn của cô (?lop=): ba tab, ghi buổi, giao bài, chấm bài, tài khoản, in báo cáo; rồi máy bố mẹ tự trừ tiền Thiếu BTVN.
  {
    ten: 'man-co',
    async chay(c, { diem }) {
      const tv = lopCode(diem, 'lop-k-su-0'), toan = lopCode(diem, 'lop-k-sa-3');
      await c.go('/?lop=' + tv);
      await c.click(act('sess-toggle'), { nth: 0 });
      await c.click(act('so-plan-more'));
      await c.click(act('sec-toggle', { key: 'so-m-2026-10' }));
      await c.click(act('sess-form', { id: 'xl-12' }));
      await c.click(X);
      await c.click(act('sess-form'), { nth: 0 });
      await c.fill({ '#scontent': 'Ôn tập từ láy', '#snote': 'Con làm bài tốt', '#snext': 'Viết đoạn văn' });
      await c.fill({ '#shw-list .hw-in': 'Làm bài 1 và bài 2' });
      await c.click('#modal ' + act('hw-row-add'));
      await c.click('#modal ' + act('sess-save'));
      await c.click(act('t-tab', { v: 'bai' }));
      await c.click(act('hw-form'), { nth: 1 });
      await c.fill({ '#hscore': '9', '#hreview': 'Chữ đẹp' });
      await c.click('#modal ' + act('hw-save'));
      await c.click(act('t-tab', { v: 'bao-cao' }));
      await c.click(act('t-menu'));
      await c.click('#modal ' + act('so-print'));
      await c.click(act('bank-form'));
      await c.fill({ '#bbank': 'Techcombank', '#bnumber': '1903 1234 5678', '#bholder': 'Tran Thi Thao' });
      await c.click('#modal ' + act('bank-save'));
      await c.click(act('t-tab', { v: 'buoi' }));
      await c.click(act('so-off'), { nth: 0, optional: true });
      // Sổ trống (Toán của Sa): ghi hai buổi, buổi sau chấm bài buổi trước là Thiếu.
      await c.go('/?lop=' + toan);
      await c.click(act('sess-form'), { nth: 0 });
      await c.fill({ '#sdate': '2026-11-19' });
      await c.fill({ '#scontent': 'Phân số', '#snote': 'Cần cẩn thận hơn' });
      await c.fill({ '#shw-list .hw-in': 'Bài tập phân số trang 12' });
      await c.click('#modal ' + act('sess-save'));
      await c.click(act('sess-form'), { nth: 0 });
      await c.fill({ '#sdate': '2026-11-23' });
      await c.fill({ '#scontent': 'Số thập phân', '#snote': 'Hiểu bài' });
      await c.check('#modal .hw-chk input[value="thieu"]');
      await c.check('#modal .hw-chk input[value="thieu-nua"]');
      await c.fill({ '#shw-list .hw-in': 'Bài tập số thập phân' });
      await c.click('#modal ' + act('sess-save'));
      await c.click(act('t-tab', { v: 'bai' }));
      await c.go('/#hom-nay', 'máy bố mẹ mở app: tự trừ tiền Thiếu BTVN');
      await c.click(act('today-kid', { kid: 'k-sa' }));
      await c.hash('#tai-khoan');
    },
  },

  // ----- Đường chạy bằng Firebase, với Firestore giả trong trang (firebase-gia.mjs), không có gì gửi ra ngoài -----
  // Nhà mở bằng ?gd=: các tab, đóng dấu, duyệt, học phí, phạt, sửa việc, đặt PIN, link cho máy của con.
  {
    ten: 'firebase-bo-me',
    fb: ({ diem, firestoreFromLs }) => firestoreFromLs(diem.ls, FAM),
    async chay(c) {
      await c.go(`/?gd=${FAM}#hom-nay`);
      await c.click(act('tick', { kid: 'k-su', chore: 'mau-don-ban-hoc' }));
      await c.click(act('step', { kid: 'k-su', chore: 'mau-checklist-truoc-khi-di-ngu', i: 0 }));
      await c.click(act('merit-ok', { id: 'l4' }));
      await c.click(act('fun-ok', { id: 'xin-a1' }));
      await c.click(act('today-kid', { kid: 'k-sa' }));
      await c.click(act('tick', { kid: 'k-sa', chore: 'mau-xep-bat-vao-may' }));
      await c.hash('#lich-hoc');
      for (const v of ['hoc-them', 'thi', 'tren-lop']) await c.click(act('learn-tab', { v }));
      await c.hash('#lich-hoc/so/lop-k-su-0');
      await c.click(act('fee-paid'), { nth: 0, label: 'xác nhận học phí' });
      await c.click(act('so-back'));
      await c.hash('#tai-khoan');
      await c.click(act('acct-preset', { id: 'gia-noi-nong' }), { label: 'ghi phạt Nổi nóng' });
      await c.hash('#quy-dinh');
      await c.click(act('chore-form', { id: 'mau-lau-ban' }));
      await c.fill({ '#cmoney': '3000' });
      await c.click('#modal ' + act('chore-save'));
      await c.hash('#gia-dinh');
      await c.click(act('pin-set'));
      await c.fill({ '#pin': '1234' });
      await c.click('#modal ' + act('pin-ok'));
      await c.click(act('kid-dev', { kid: 'k-sa' }), { label: 'mở menu Máy của Sa' });
      await c.click('#modal ' + act('role-kid', { kid: 'k-sa' }));
      await c.click(X);
      await c.click(act('kid-dev', { kid: 'k-sa' }));
      await c.click('#modal ' + act('copy-kid-link', { kid: 'k-sa' }));
      await c.click('#modal ' + act('close'), { optional: true });
      await c.click(act('copy-invite'));
      await c.click('#modal ' + act('close'), { optional: true });
      await c.reload();
    },
  },

  // Máy của con mở bằng link riêng (?gd=…&con=…), nhà có mã PIN; nhập PIN để thành máy bố mẹ.
  {
    ten: 'firebase-may-con',
    fb: ({ diem, firestoreFromLs, pinHash, PIN }) => { const d = firestoreFromLs(diem.ls, FAM), k = `families/${FAM}/paid/caidat`; d[k] = { ...d[k], pin: pinHash(PIN) }; return d; },
    async chay(c) {
      await c.go(`/?gd=${FAM}&con=k-su`);
      await c.click('#km ' + act('tick', { kid: 'k-su', chore: 'mau-don-ban-hoc' }));
      await c.check('#km input[name="kmtab"][value="learn"]');
      await c.check('#km input[name="kmtab"][value="acct"]');
      await c.click('#km ' + act('role-parent'));
      await c.fill({ '#pin': '1234' });
      await c.click('#modal ' + act('pin-ok'));
      await c.reload();
    },
  },

  // Lần mở đầu trên Firebase từ dữ liệu thử: dán link riêng của Sa ở màn mở đầu, app tự thêm, tạo và tự nhập sổ trên Firestore giả.
  {
    ten: 'firebase-mo-dau',
    gio: 'mo-dau',
    fb: ({ seed, firestoreFromData }) => firestoreFromData(seed, FAM),
    async chay(c) {
      await c.go('/');
      await c.fill({ '#famcode': `http://may-thu/?gd=${FAM}&con=k-sa` });
      await c.click('[data-setup="join"]');
      await c.cho(15000, 'sau khi app tự thêm, tự nhập sổ');
      await c.reload('tải lại lần 1');
      await c.reload('tải lại lần 2');
    },
  },

  // Nhà mới trên Firebase: tạo gia đình, thêm con, dùng bảng mẫu, rồi rời gia đình.
  {
    ten: 'firebase-nha-moi',
    fb: () => ({}),
    async chay(c) {
      await c.go('/');
      await c.click('[data-setup="new"]');
      await c.click(act('kid-form'), { nth: 0 });
      await c.fill({ '#kname': 'Bin' });
      await c.click('#modal ' + act('kid-save'));
      await c.click(act('seed'), { optional: true });
      await c.hash('#quy-dinh');
      await c.hash('#gia-dinh');
      await c.click(act('leave'));
      await c.click(act('leave'), { label: 'bấm lần nữa để rời gia đình' });
    },
  },

  // Màn của cô trên Firebase, rồi máy bố mẹ mở sổ đó.
  {
    ten: 'firebase-co',
    fb: ({ diem, firestoreFromLs }) => firestoreFromLs(diem.ls, FAM),
    async chay(c, { diem }) {
      const toan = lopCode(diem, 'lop-k-sa-3');
      await c.go('/?lop=' + toan);
      await c.click(act('sess-form'), { nth: 0 });
      await c.fill({ '#sdate': '2026-11-19' });
      await c.fill({ '#scontent': 'Phân số', '#snote': 'Làm bài tốt' });
      await c.fill({ '#shw-list .hw-in': 'Bài tập phân số trang 12' });
      await c.click('#modal ' + act('sess-save'));
      await c.click(act('t-tab', { v: 'bai' }));
      await c.click(act('t-tab', { v: 'bao-cao' }));
      await c.click(act('bank-form'));
      await c.fill({ '#bbank': 'ACB', '#bnumber': '123456', '#bholder': 'Co Hai' });
      await c.click('#modal ' + act('bank-save'));
      await c.go(`/?gd=${FAM}#lich-hoc/so/lop-k-sa-3`, 'máy bố mẹ mở sổ trên Firebase');
    },
  },

  // Cập nhật theo bảng mẫu (con chưa ghi bản 2): trang Quy định gợi ý, áp dụng, khớp số dư theo bảng chốt.
  {
    ten: 'bang-mau',
    sua: sua(d => { d.kids['k-sa'].tableVer = 1; d.kids['k-sa'].name = 'Sa'; delete d.kids['k-sa'].dayFrom; d.chores['mau-lau-ban'].money = 1000; d.rewards['gia-noi-nong'].price = 5000; }),
    async chay(c) {
      await c.go('/#quy-dinh');
      await c.click(act('table-update'));
      await c.click('#modal ' + act('table-apply'));
      await c.hash('#tai-khoan');
      await c.click(act('acct-kid', { kid: 'k-sa' }));
    },
  },

  // Xem ngày khác ở màn Hôm nay: dòng nhắc chỉ còn mốc và lịch thi của đúng ngày đó ("Hôm đó: …"), không đếm ngày từ hôm nay;
  // ngày đã qua không có nút + góc trên (việc mới chỉ tính từ hôm nay), ngày chưa tới và hôm nay vẫn có.
  {
    ten: 'xem-ngay-khac',
    async chay(c) {
      await c.go('/#hom-nay');
      await moDai(c);
      await c.click(act('day-set', { d: '2026-11-26' }), { label: 'xem ngày thi 26/11: Hôm đó: Kiểm tra giữa kì Toán' });
      await moDai(c);
      await c.click(act('day-set', { d: '2026-11-28' }), { label: 'xem 28/11: Hôm đó: Họp phụ huynh' });
      await c.click('.tbar ' + act('quick-add'), { label: 'ngày chưa tới: nút + góc trên vẫn có' });
      await c.key('#qname', 'Escape');
      await c.click(act('today-kid', { kid: 'k-sa' }));
      await moDai(c);
      await c.click(act('day-set', { d: '2026-11-24' }), { label: 'Sa xem 24/11: Hôm đó: Hội diễn văn nghệ' });
      await moDai(c);
      await c.click(act('day', { n: '-7' }));
      await moDai(c);
      await c.click(act('day-set', { d: '2026-11-19' }), { label: 'ngày đã qua: không còn dòng đếm ngày, không có nút + góc trên' });
      if (await c.eval(() => !!document.querySelector('#app .tbar [data-act="quick-add"]'))) throw new Error('ngày đã qua vẫn còn nút + góc trên');
      await c.click(act('day', { n: '0' }), { label: 'Về hôm nay: nút + và các dòng Còn mấy ngày trở lại' });
    },
  },

  // Dải 7 ngày gập sẵn: bấm dòng ngày tháng để mở, bấm lần nữa để gập. Dải đang mở có dòng Chọn ngày khác (lịch của máy).
  // Màn của con: bấm dòng ngày tháng trên thẻ đầu để mở dải; đang xem ngày cũ thì dải luôn hiện.
  {
    ten: 'dai-ngay',
    sua: (ls, { pinHash, PIN }) => { const d = data(ls); d.paid.caidat = { ...d.paid.caidat, pin: pinHash(PIN) }; ls[MAIN] = JSON.stringify(d); ls['be-cham-ngoan-role'] = JSON.stringify({ local: 'k-su' }); return ls; },
    async chay(c) {
      await c.go('/', 'máy của Su: dải 7 ngày đang gập');
      await c.click('#km ' + act('wk-toggle'), { label: 'con bấm ngày tháng: mở dải 7 ngày' });
      await c.click('#km ' + act('km-day', { d: '2026-11-21' }), { label: 'xem ngày cũ: dải vẫn hiện' });
      await c.click('#km .day-side ' + act('km-day'), { label: 'Về hôm nay: dải vẫn mở' });
      await c.click('#km ' + act('wk-toggle'), { label: 'con bấm lần nữa: gập dải' });
      await c.click('#km ' + act('role-parent'));
      await c.fill({ '#pin': '1234' });
      await c.click('#modal ' + act('pin-ok'), { label: 'máy bố mẹ: dải 7 ngày đang gập' });
      await c.click('#app ' + act('wk-toggle'), { label: 'bố bấm ngày tháng: mở dải 7 ngày' });
      await c.click(act('day-set', { d: '2026-11-25' }));
      await c.fill({ '#day-pick': '2026-12-05' });
      await c.snap('Chọn ngày khác: tới 5/12');
      await c.click('#app ' + act('wk-toggle'), { label: 'gập dải khi đang xem ngày khác: còn nút Về hôm nay' });
      await c.click(act('day', { n: '0' }), { label: 'Về hôm nay' });
    },
  },

  // Thẻ Chờ bố duyệt có 23 mục: chỉ hiện 5 mục đầu, nút Xem thêm 18 mục mở hết, Thu gọn gập lại; duyệt một mục thì mục kế tiếp hiện lên.
  // Thẻ chỉ dư một hai mục (tới 7 mục) thì hiện hết, không có nút. Tài khoản chỉ có một dòng đếm số mục đang chờ của con đang chọn, bấm thì sang thẻ này.
  {
    ten: 'cho-duyet-nhieu',
    sua: sua(d => { for (let i = 0; i < 20; i++) d.ledger['l-nhieu' + String(i).padStart(2, '0')] = { kid: i % 2 ? 'k-sa' : 'k-su', amount: 0, ask: 5000, kind: 'bonus', note: 'Thành tích thử ' + (i + 1), icon: '⭐', at: `2026-11-${13 + Math.floor(i / 2)}T${10 + i % 2}:00:00.000Z`, pending: true }; }),
    async chay(c) {
      await c.go('/#hom-nay');
      await c.click(act('pend-all'), { label: 'Xem thêm 18 mục' });
      await c.click(act('pend-all'), { label: 'Thu gọn' });
      await c.click(act('merit-ok', { id: 'l-nhieu00' }), { label: 'duyệt mục đầu: mục thứ sáu hiện lên, còn Xem thêm 17 mục' });
      await c.hash('#tai-khoan', 'Tài khoản của Su: một dòng mấy mục chờ bố duyệt, không có nút Duyệt');
      if (await c.eval(() => !!document.querySelector('#app [data-act="merit-ok"], #app [data-act="pend-all"]'))) throw new Error('Tài khoản vẫn còn thẻ duyệt riêng');
      await c.click('#app ' + act('tin-kid'), { label: 'bấm dòng đó: sang thẻ Chờ bố duyệt đầu màn Hôm nay' });
    },
  },

  // Học phí của tất cả các cô khi sang tháng mới: tháng trước chưa đóng, bấm Đã chuyển, bấm một dòng thì mở sổ của cô.
  {
    ten: 'hoc-phi',
    gio: '2026-12-02T09:00:00+07:00',
    async chay(c) {
      await c.go('/#lich-hoc');
      await c.click(act('learn-tab', { v: 'hoc-them' }), { label: 'Học phí: ba cô chưa đóng tháng trước' });
      await c.click('.set.fee ' + act('fee-paid'), { nth: 0, label: 'Đã chuyển cho cô đầu tiên' });
      await c.click('.set.fee ' + act('cls-open'), { nth: 0, label: 'bấm tên cô: mở sổ của cô' });
      await c.click(act('so-back'));
    },
  },
];
