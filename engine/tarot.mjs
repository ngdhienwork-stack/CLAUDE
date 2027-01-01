// Bộ bài tarot Rider-Waite-Smith, máy rút bài và các kiểu trải.
// Rút bằng bộ sinh số ngẫu nhiên mật mã của trình duyệt hoặc Node, xào kiểu Fisher-Yates: lá nào cũng có cơ hội như nhau.

const CHINH = [
  ["The Fool", "Chàng Khờ", "TheFool"], ["The Magician", "Nhà Ảo Thuật", "TheMagician"], ["The High Priestess", "Nữ Tư Tế", "TheHighPriestess"],
  ["The Empress", "Nữ Hoàng", "TheEmpress"], ["The Emperor", "Hoàng Đế", "TheEmperor"], ["The Hierophant", "Giáo Hoàng", "TheHierophant"],
  ["The Lovers", "Tình Nhân", "TheLovers"], ["The Chariot", "Cỗ Xe", "TheChariot"], ["Strength", "Sức Mạnh", "Strength"],
  ["The Hermit", "Ẩn Sĩ", "TheHermit"], ["Wheel of Fortune", "Bánh Xe Vận Mệnh", "WheelOfFortune"], ["Justice", "Công Lý", "Justice"],
  ["The Hanged Man", "Người Treo Ngược", "TheHangedMan"], ["Death", "Cái Chết", "Death"], ["Temperance", "Tiết Độ", "Temperance"],
  ["The Devil", "Ác Quỷ", "TheDevil"], ["The Tower", "Tòa Tháp", "TheTower"], ["The Star", "Ngôi Sao", "TheStar"],
  ["The Moon", "Mặt Trăng", "TheMoon"], ["The Sun", "Mặt Trời", "TheSun"], ["Judgement", "Phán Xét", "Judgement"], ["The World", "Thế Giới", "TheWorld"],
];
/** Bốn chất: tên Anh, tên Việt, nguyên tố. */
export const CHAT = {
  gay: { ten: "Wands", viet: "Gậy", nguyenTo: "Lửa" }, coc: { ten: "Cups", viet: "Cốc", nguyenTo: "Nước" },
  kiem: { ten: "Swords", viet: "Kiếm", nguyenTo: "Khí" }, tien: { ten: "Pentacles", viet: "Tiền", nguyenTo: "Đất" },
};
const BAC = ["Ace", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Page", "Knight", "Queen", "King"];
const BAC_VIET = ["Át", "Hai", "Ba", "Bốn", "Năm", "Sáu", "Bảy", "Tám", "Chín", "Mười", "Tiểu Đồng", "Hiệp Sĩ", "Hoàng Hậu", "Vua"];
const hai = (n) => String(n).padStart(2, "0");

/** 78 lá. ma dùng để tra, so là số La Mã của Ẩn Chính hoặc 1-14 trong một chất. */
export const BO_BAI = [
  ...CHINH.map(([ten, viet, h], so) => ({ ma: `chinh-${hai(so)}`, bo: "chinh", so, ten, viet, hinh: `chinh-${hai(so)}.webp`, goc: `${hai(so)}-${h}.png` })),
  ...Object.entries(CHAT).flatMap(([bo, c]) => BAC.map((bac, i) => ({
    ma: `${bo}-${hai(i + 1)}`, bo, so: i + 1, ten: `${bac} of ${c.ten}`, viet: `${BAC_VIET[i]} ${c.viet}`, hinh: `${bo}-${hai(i + 1)}.webp`, goc: `${c.ten}${hai(i + 1)}.png`,
  }))),
];

/** Số nguyên ngẫu nhiên từ 0 tới n-1. Bỏ phần lẻ cuối dải để không số nào được ưu tiên. */
export function soNgauNhien(n) {
  const o = new Uint32Array(1), tran = Math.floor(2 ** 32 / n) * n;
  do globalThis.crypto.getRandomValues(o); while (o[0] >= tran);
  return o[0] % n;
}

/** Xào cả bộ rồi lấy n lá trên cùng. */
export function rutBai(n, { nguoc = true } = {}) {
  if (!(Number.isInteger(n) && n >= 1 && n <= 78)) throw new Error("Số lá phải từ 1 tới 78");
  const b = [...BO_BAI];
  for (let i = b.length - 1; i > 0; i--) { const j = soNgauNhien(i + 1); [b[i], b[j]] = [b[j], b[i]]; }
  return b.slice(0, n).map((la) => ({ la, nguoc: nguoc && soNgauNhien(2) === 1 }));
}

const gon = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").trim();
/** Tìm một lá theo mã, tên Anh hoặc tên Việt. */
export const timLa = (s) => BO_BAI.find((l) => [l.ma, l.ten, l.viet].some((t) => gon(t) === gon(s)));

// Vị trí đặt bài: x là cột, y0 là hàng, tính theo bề ngang và bề cao một lá. xoay: lá nằm ngang đè lên lá khác.
const v = (ten, y, x, y0, them) => ({ ten, y, x, y0, ...them });
export const TRAI_BAI = [
  { ma: "mot-la", ten: "Một lá", khi: "Mỗi sáng, hoặc khi chỉ cần một gợi ý để nghĩ tiếp.", viTri: [
    v("Lá của hôm nay", "Điều đáng để ý nhất lúc này.", 0, 0)] },
  { ma: "ba-la", ten: "Quá khứ, hiện tại, hướng tới", khi: "Muốn thấy mạch của một chuyện: từ đâu mà ra, đang ở đâu, nếu cứ thế thì tới đâu.", viTri: [
    v("Quá khứ", "Cái đã đẩy chuyện tới đây.", 0, 0), v("Hiện tại", "Tình hình thật lúc này.", 1, 0), v("Hướng tới", "Nếu không đổi gì thì chuyện nghiêng về đâu.", 2, 0)] },
  { ma: "thao-go", ten: "Tình hình, vướng mắc, lời khuyên", khi: "Đang kẹt và cần biết nên làm gì.", viTri: [
    v("Tình hình", "Chuyện đang thật sự là gì.", 0, 0), v("Vướng mắc", "Cái đang cản, trong mình hoặc ngoài mình.", 1, 0), v("Lời khuyên", "Việc nên thử.", 2, 0)] },
  { ma: "quyet-dinh", ten: "Năm lá cho một quyết định", khi: "Đang cân nhắc có nên làm một việc cụ thể.", viTri: [
    v("Gốc rễ", "Vì sao mình muốn việc này.", 1, 1), v("Được gì", "Cái lợi nếu làm.", 0, 0), v("Mất gì", "Cái giá nếu làm.", 2, 0),
    v("Chưa thấy", "Điều mình đang bỏ qua.", 0, 2), v("Bước kế", "Việc nhỏ nhất nên làm trước.", 2, 2)] },
  { ma: "hai-nga", ten: "Hai ngả đường", khi: "Phân vân giữa hai lựa chọn rõ ràng.", viTri: [
    v("Mình đang đứng đâu", "Tâm thế lúc chọn.", 1, 1), v("Ngả A: lúc đầu", "Bước vào A thì gặp gì.", 0, 1), v("Ngả A: về sau", "A dẫn tới đâu.", 0, 0),
    v("Ngả B: lúc đầu", "Bước vào B thì gặp gì.", 2, 1), v("Ngả B: về sau", "B dẫn tới đâu.", 2, 0), v("Điều nên nhớ", "Thước đo để tự chọn.", 1, 0)] },
  { ma: "quan-he", ten: "Bảy lá cho một mối quan hệ", khi: "Muốn nhìn rõ chuyện giữa hai người, yêu đương hay không đều được.", viTri: [
    v("Mình", "Mình đang mang gì vào mối quan hệ này.", 0, 1), v("Người kia", "Điều mình cảm nhận về họ. Đây là góc nhìn của mình, không phải ý nghĩ thật của họ.", 2, 1),
    v("Sợi dây", "Cái đang nối hai người.", 1, 1), v("Nền cũ", "Chuyện trước đây còn ảnh hưởng.", 1, 2), v("Chỗ căng", "Nơi dễ va nhau.", 0, 0),
    v("Chỗ mạnh", "Nơi hai người đỡ nhau tốt nhất.", 2, 0), v("Hướng đi", "Nếu cứ thế này thì nghiêng về đâu.", 1, 0)] },
  { ma: "celtic-cross", ten: "Celtic Cross", khi: "Một chuyện lớn, nhiều lớp, cần ngồi lâu.", viTri: [
    v("Trung tâm", "Không khí bao quanh chuyện này.", 1, 1), v("Lá chắn ngang", "Lực đang cản hoặc đang đẩy ngược.", 1, 1, { xoay: true }), v("Phía trên", "Điều tốt nhất có thể đạt, hoặc điều mình đang nhắm tới.", 1, 0),
    v("Phía dưới", "Nền móng, cái đã thành của mình.", 1, 2), v("Phía sau", "Ảnh hưởng đang qua đi.", 0, 1), v("Phía trước", "Ảnh hưởng sắp tới.", 2, 1),
    v("Chính mình", "Mình đang đứng ở tư thế nào.", 3.25, 3), v("Xung quanh", "Nhà cửa, người thân, hoàn cảnh.", 3.25, 2), v("Hy vọng và nỗi sợ", "Hai thứ này thường là một.", 3.25, 1), v("Chuyện ngả về đâu", "Tổng của chín lá kia.", 3.25, 0)] },
  { ma: "vong-nam", ten: "Vòng năm mười hai tháng", khi: "Đầu năm, sinh nhật, hoặc lúc bắt đầu một giai đoạn.", viTri: [
    ...Array.from({ length: 12 }, (_, i) => v(`Tháng ${i + 1}`, "Chủ đề nổi của tháng này.", i % 4, Math.floor(i / 4))), v("Cả năm", "Sợi chỉ xuyên suốt mười hai tháng.", 1.5, 3)] },
  { ma: "muoi-hai-cung", ten: "Mười hai cung", khi: "Muốn soi mười hai mặt đời sống theo đúng mười hai cung của lá số tử vi.", viTri: [
    ["Mệnh", "Con người mình lúc này."], ["Huynh Đệ", "Anh chị em, người ngang hàng."], ["Phu Thê", "Chuyện đôi lứa."], ["Tử Tức", "Con cái, học trò, thứ mình tạo ra."],
    ["Tài Bạch", "Cách tiền tới và đi."], ["Tật Ách", "Chỗ thân tâm đang đuối."], ["Thiên Di", "Ra ngoài, đi xa, mặt với đời."], ["Nô Bộc", "Bạn bè, cộng sự, người dưới."],
    ["Quan Lộc", "Việc làm, sự học."], ["Điền Trạch", "Nhà cửa, chỗ ở."], ["Phúc Đức", "Đời sống tinh thần, nếp nhà."], ["Phụ Mẫu", "Cha mẹ, bề trên."],
  ].map(([t, y], i) => { const o = [[3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2]][i]; return v(t, y, o[0], o[1]); }) },
];
