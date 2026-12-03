/* Danh sách game trên gaming hub của trang Studio.
   Thêm game: chép một khối { ... } bên dưới, đổi nội dung, rồi đặt ảnh vào thư mục studio/hub/.
   - id:    tên ngắn, không dấu, không khoảng trắng; link mở thẳng game: /studio/#game-<id>
   - title: tên game (giữ nguyên, không dịch)
   - kind:  dòng nhỏ phía trên tên game, tiếng Việt và tiếng Anh
   - blurb: một hai câu giới thiệu, tiếng Việt và tiếng Anh
   - bg:    ảnh nền ngang, nên 1920x1080, định dạng .webp
   - card:  ảnh thẻ dọc, nên 480x720, định dạng .webp (bỏ trống thì dùng ảnh nền)
   - play:  đường dẫn chơi trên web; để null nếu chưa có bản web
   - status: nhãn trạng thái khi chưa chơi được (ví dụ "Sắp có bản web")
   - locked: true nếu game cần mã mới chơi được (thẻ hiện "Đang khoá")
   - pixel: true nếu ảnh là pixel art (giữ nét khi phóng to)
   - tint:  màu nền khi chưa có ảnh */
window.STUDIO_GAMES = [
  {
    id: "serene-isle",
    title: "Serene Isle",
    kind: { vi: "Mô phỏng đời sống trên đảo", en: "Island life sim" },
    blurb: {
      vi: "Một hòn đảo nhỏ để trồng trọt, câu cá và sống chậm lại. Chơi ngay trên trình duyệt.",
      en: "A small island to farm, fish and slow down on. Plays right in your browser.",
    },
    bg: "/studio/hub/serene-isle.webp",
    card: "/studio/hub/serene-isle-card.webp",
    play: "/serene-isle/serene-isle.html",
  },
  {
    id: "fluffy-frenzy",
    title: "Fluffy Frenzy",
    kind: { vi: "Đại chiến thú cưng 3D", en: "3D pet brawler" },
    blurb: {
      vi: "Chọn một bé thú bông, vào quảng trường và đấu với 3 đến 7 đối thủ. Có bốn chế độ chơi.",
      en: "Pick a plush pet, step into the plaza and take on 3 to 7 rivals. Four game modes.",
    },
    bg: "/studio/hub/fluffy-frenzy.webp",
    card: "/studio/hub/fluffy-frenzy-card.webp",
    play: "/xuong-cua-thuc/games/fluffy-frenzy/",
  },
  {
    id: "the-one",
    title: "The One",
    kind: { vi: "Game kể chuyện", en: "Narrative game" },
    blurb: {
      vi: "A Usual Day: một ngày bình thường, pin cơ thể còn 40%, và một giấc mơ ghép lại tấm ảnh lớp 9/1.",
      en: "A Usual Day: an ordinary day at 40% battery, and a dream that pieces together an old class photo.",
    },
    bg: "/studio/hub/the-one.webp",
    card: "/studio/hub/the-one-card.webp",
    pixel: true,
    play: "/the-one/",
    locked: true,
  },
  {
    id: "the-ticket",
    title: "The Ticket",
    kind: { vi: "Game pixel kể chuyện", en: "Narrative pixel game" },
    blurb: {
      vi: "Một câu chuyện xoay quanh một tấm vé. Bản web đang được làm lại.",
      en: "A story built around a single ticket. The web version is being rebuilt.",
    },
    bg: "/studio/hub/the-ticket.webp",
    card: "/studio/hub/the-ticket-card.webp",
    pixel: true,
    play: null,
    status: { vi: "Sắp có bản web", en: "Web version coming" },
  },
];
