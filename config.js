'use strict';

// Cấu hình cá nhân hóa cho thiệp Chúc Mừng Năm Mới 2027 gửi Nguyệt (Nhỏ).
// Operator có thể sửa nhanh toàn bộ câu chữ, pháo chữ hoặc mốc thời gian tại đây.
window.CARD_CONFIG = {
  recipientName: 'Nguyệt',
  recipientNickname: 'Nhỏ',
  senderName: 'Hù',

  pageTitle: 'Happy New Year 2027, Nguyệt ✨',
  dedication: 'Gửi em · Nguyệt (Nhỏ)',

  // Mốc giao thừa: 00:00:00 ngày 01/01/2027 theo giờ Việt Nam (UTC+7)
  targetTimestamp: '2027-01-01T00:00:00+07:00',

  intro: {
    eyebrow: 'Đêm giao thừa · 31.12.2026',
    title: 'Gửi em, Nguyệt',
    subtitle: 'Chạm để xem pháo hoa đón 2027 với anh nha',
    buttonLabel: 'Chạm để mở pháo hoa',
    soundHint: 'Bật loa nhỏ nhỏ nghe tiếng pháo cho có không khí nhenn'
  },

  countdown: {
    eyebrow: 'Sắp sang năm mới rồi nè',
    finalTenLabel: 'Chuẩn bị qua 2027 rồi nha...',
    tapHint: 'Chạm lên bầu trời để tự bắn pháo hoa'
  },

  celebration: {
    eyebrow: '01 · 01 · 2027',
    title: 'Happy New Year 2027',
    subtitle: 'Chúc mừng năm mới, Cục dàng của anh',
    tapHint: 'Chạm bất kỳ đâu trên bầu trời để bắn thêm pháo nha',
    finaleDurationMs: 12000
  },

  // Danh sách chữ pháo hoa nổ trên trời (tự kích hoạt ở màn 2027 hoặc khi bấm nút pháo chữ)
  wordFireworks: ['2027', 'Trương Thị Thảo Nguyệt', '1000+', 'Hù Love Nhỏ', 'HNY 2027'],

  loveCounter: {
    startDate: '2024-04-04',
    displayStartDate: '04.04.2024',
    inclusiveDayCount: true, // Tính cả ngày bắt đầu (kiểu Been Love Memory)
    timezoneOffsetMinutes: 420 // Giờ Việt Nam (UTC+7)
  },

  letter: {
    buttonLabel: 'Đọc lá thư cuối năm',
    badge: 'Cuối năm 2026 → 2027',
    salutation: 'Gửi em,',
    paragraphs: [
      'Vậy là tụi mình lại sắp bước sang thêm một năm mới nữa rồi. Mới hôm bữa thôi hai đứa vừa đi qua mốc 1.000 ngày bên nhau — tính ra từ 04/04/2024 tới giờ nhanh thật, nhìn lại thấy một năm qua có đủ chuyện vui buồn, bận rộn, có lúc cũng hơi càm ràm nhau nhưng cuối cùng vẫn ngồi đây đón giao thừa cùng nhau.',
      'Cảm ơn em vì cả năm qua vẫn luôn kiên nhẫn, hiểu và ở cạnh anh. Anh không giỏi nói mấy lời hoa mỹ, chỉ thấy năm nào có em đi cùng cũng nhẹ đầu và vui hơn hẳn.',
      'Sang 2027 rồi, chúc Cục dàng của anh luôn khỏe, ngủ sớm hơn một chút, ăn ngon hơn một chút, mấy chuyện làm em mệt năm cũ thì bỏ lại hết ở 2026 nha. Chuyện năm mới cứ từ từ tụi mình đi tiếp cùng nhau nhenn.'
    ],
    closing: 'Chúc mừng năm mới cục dàng nha ✨',
    signature: '— Hù',
    closeLabel: 'Gấp thư lại'
  }
};
