// Chuẩn bị tài liệu cho một buổi luận: tả lá số bằng chữ, rồi gom đúng những đoạn sách ứng với câu hỏi.
// kho là dữ liệu do dung-kho.mjs rút ra từ các chương trong sach/.

import { duongSangAm } from "./lich.mjs";
import { TEN_CUNG, TEN_HOA, CHI, tamPhuong, vanNam, chinhTinhTai, cungTen } from "./tuvi.mjs";

/** Năm âm đang chạy vào một ngày (mặc định hôm nay). */
export const namAmCua = (d = new Date()) => duongSangAm(d.getDate(), d.getMonth() + 1, d.getFullYear()).nam;

/** Các chủ đề hay hỏi và những cung phải nhìn, cung chính đứng đầu. */
export const CHU_DE = {
  "tong-quan": { ten: "Tổng quan", cung: ["Mệnh", "Phúc Đức", "Quan Lộc", "Tài Bạch", "Thiên Di", "Phu Thê"] },
  "tinh-duyen": { ten: "Tình duyên", cung: ["Phu Thê", "Mệnh", "Phúc Đức", "Tử Tức"] },
  "cong-viec": { ten: "Công việc", cung: ["Quan Lộc", "Mệnh", "Thiên Di", "Nô Bộc"] },
  "tien-bac": { ten: "Tiền bạc", cung: ["Tài Bạch", "Điền Trạch", "Quan Lộc", "Phúc Đức"] },
  "suc-khoe": { ten: "Thân và tâm", cung: ["Tật Ách", "Mệnh", "Phúc Đức"] },
  "gia-dao": { ten: "Gia đạo", cung: ["Phụ Mẫu", "Huynh Đệ", "Tử Tức", "Điền Trạch"] },
  "van-nam": { ten: "Vận trong năm", cung: ["Mệnh"] },
};

const CHU_SANG = { M: "miếu", V: "vượng", Đ: "đắc", B: "bình", H: "hãm" };
/** Sao đáng nói nhất trong số phụ tinh, xếp theo sức nặng. */
export const PHU_TINH_CHINH = ["Lộc Tồn", "Thiên Mã", "Tả Phù", "Hữu Bật", "Văn Xương", "Văn Khúc", "Thiên Khôi", "Thiên Việt", "Kình Dương", "Đà La", "Hỏa Tinh", "Linh Tinh", "Địa Không", "Địa Kiếp"];

const tenSao = (s) => {
  const phu = [s.sang && CHU_SANG[s.sang], s.hoa].filter(Boolean).join(", ");
  return phu ? `${s.ten} (${phu})` : s.ten;
};
const ngayChu = (d) => `${d.ngay}/${d.thang}/${d.nam}`;

/** Tả một cung bằng một dòng chữ. */
export function moTaCung(c) {
  const nhom = (loc) => c.sao.filter(loc).map(tenSao).join(", ");
  const chinh = nhom((s) => s.nhom === "chinh");
  const tot = nhom((s) => s.nhom !== "chinh" && s.nhom !== "hoa" && s.tot > 0);
  const xau = nhom((s) => s.nhom !== "chinh" && s.nhom !== "hoa" && s.tot < 0);
  const khac = nhom((s) => s.nhom !== "chinh" && s.nhom !== "hoa" && s.tot === 0);
  const dau = [`ở ${c.can} ${c.chi} (hành ${c.hanh})`, c.laThan && "Thân đóng tại đây", `đại hạn ${c.daiHan[0]}-${c.daiHan[1]}`, c.trangSinh, c.tuan && "bị Tuần", c.triet && "bị Triệt"].filter(Boolean).join(", ");
  return `- ${c.ten} ${dau}. Chính tinh: ${chinh || "không có (vô chính diệu)"}.${tot ? ` Sao tốt: ${tot}.` : ""}${xau ? ` Sao xấu: ${xau}.` : ""}${khac ? ` Khác: ${khac}.` : ""}`;
}

/** Tả vận của một năm. */
export function moTaVan(ls, nam) {
  const v = vanNam(ls, nam);
  const o = (p) => `${ls.cung[p].ten} (${CHI[p]})`;
  const hoa = (ds) => ds.map((h) => `${h.sao} ${h.hoa.replace(/^Lưu | đại hạn$/g, "")} ở cung ${o(h.viTri)}`).join("; ");
  const dong = [`Năm ${nam} (${v.canChi}), ${v.tuoi} tuổi mụ.`];
  if (v.daiHan) dong.push(`Đại hạn ${v.daiHan.tu}-${v.daiHan.den} (${v.daiHan.namTu}-${v.daiHan.namDen}) ở cung ${o(v.daiHan.viTri)}.`);
  else dong.push("Chưa vào đại hạn nào.");
  dong.push(`Tiểu hạn ở cung ${o(v.tieuHan)}. Lưu Thái Tuế ở cung ${o(v.luuThaiTue)}.`);
  dong.push(`Sao lưu: ${Object.entries(v.luu).filter(([t]) => t !== "Lưu Thái Tuế").map(([t, p]) => `${t} ở ${o(p)}`).join("; ")}.`);
  dong.push(`Lưu Tứ Hóa: ${hoa(v.hoa)}.`);
  if (v.hoaDaiHan) dong.push(`Tứ Hóa của đại hạn (phái Hoa hay dùng): ${hoa(v.hoaDaiHan)}.`);
  return dong.join("\n");
}

/** Tả cả lá số bằng chữ, đủ để người hoặc Claude đọc mà không cần nhìn hình. */
export function moTaLaSo(ls, { nam, cach = [], ten } = {}) {
  const gio = ls.gioDung ? `${ls.gioDung}, giờ ${ls.tenGio}` : `giờ ${ls.tenGio}`;
  const dong = [
    `Lá số tử vi${ten ? ` của ${ten}` : ""}. ${ls.gioiTinh}, sinh ngày dương ${ngayChu(ls.duong)}, ${gio}; ngày âm ${ls.am.ngay}/${ls.am.thang}${ls.am.nhuan ? " nhuận" : ""}/${ls.am.nam}.`,
    `Năm ${ls.canChi.nam}, tháng ${ls.canChi.thang}, ngày ${ls.canChi.ngay}, giờ ${ls.canChi.gio}. ${ls.amDuong}, âm dương ${ls.amDuongThuanLy ? "thuận lý" : "nghịch lý"}.`,
    `Bản mệnh ${ls.banMenh.ten} (hành ${ls.banMenh.hanh}), ${ls.cuc.ten}; Mệnh so với Cục: ${ls.menhCuc}. Mệnh chủ ${ls.menhChu}, Thân chủ ${ls.thanChu}. Thân cư ${ls.thanCu}.`,
    `Tứ Hóa năm sinh: ${ls.tuHoa.map((s, i) => `${s} ${TEN_HOA[i]} ở cung ${ls.cung[ls.viTri[s]].ten}`).join("; ")}.`,
    "Mười hai cung:",
    ...TEN_CUNG.map((t) => moTaCung(cungTen(ls, t))),
  ];
  if (cach.length) dong.push(`Cách cục nhận ra: ${cach.map((c) => `${c.ten}${c.pha?.length ? ` (bị giảm vì ${c.pha.join(", ")})` : ""}`).join("; ")}.`);
  if (nam) dong.push(moTaVan(ls, nam));
  if (ls.ghiChu.length) dong.push("Lưu ý khi lập:", ...ls.ghiChu.map((g) => `- ${g}`));
  return dong.join("\n");
}

/** Khóa tra một cặp chính tinh đồng cung, không phụ thuộc thứ tự. */
export const khoaCap = (ten) => [...ten].sort((a, b) => (a < b ? -1 : 1)).join("+");

/**
 * Gom các đoạn sách cần cho một câu hỏi. Trả về [{ ten, noi }], đoạn quan trọng đứng trước.
 * chuDe lấy trong CHU_DE; nam để thêm phần vận; cach là danh sách cách cục đã dò.
 */
export function trichKho(kho, ls, { chuDe = "tong-quan", nam, cach = [] } = {}) {
  const c = CHU_DE[chuDe];
  if (!c) throw new Error(`Không có chủ đề "${chuDe}". Chọn một trong: ${Object.keys(CHU_DE).join(", ")}`);
  const ra = [], daCo = new Set();
  const them = (ten, noi) => { if (noi && !daCo.has(ten)) { daCo.add(ten); ra.push({ ten, noi: noi.trim() }); } };

  const van = nam || chuDe === "van-nam" ? vanNam(ls, nam ?? namAmCua()) : null;
  const cungXem = c.cung.map((t) => cungTen(ls, t));
  if (van && chuDe === "van-nam") cungXem.unshift(...[van.daiHan?.viTri, van.tieuHan, van.luuThaiTue].filter((p) => p !== undefined).map((p) => ls.cung[p]));

  const doanSao = (s, tenCung, duoi, day) => {
    const k = kho.sao?.[s.ten];
    if (!k) return;
    them(`${s.ten} ở cung ${tenCung}${duoi}`, k.cung?.[tenCung]);
    if (day) for (const [muc, noi] of Object.entries(k.muc ?? {})) them(`${s.ten}: ${muc}`, noi);
    else them(`${s.ten}: nét chung`, k.tom);
  };

  [...new Set(cungXem)].forEach((cg, thu) => {
    const dau = thu === 0;
    const k = kho.cung?.[cg.ten];
    if (k) { them(`Cung ${cg.ten}`, k.tom); if (dau) for (const [muc, noi] of Object.entries(k.muc ?? {})) them(`Cung ${cg.ten}: ${muc}`, noi); }
    let chinh = chinhTinhTai(ls, cg.viTri), duoi = "";
    if (!chinh.length) { const { xung } = tamPhuong(cg.viTri); chinh = chinhTinhTai(ls, xung); duoi = `, chiếu từ ${ls.cung[xung].ten} vì cung này vô chính diệu`; }
    for (const s of chinh) doanSao(s, cg.ten, duoi, cg.ten === "Mệnh" && chuDe === "tong-quan");
    if (chinh.length === 2) { const cap = kho.cap?.[khoaCap(chinh.map((s) => s.ten))]; if (cap) them(`Cặp ${cap.ten}`, cap.noi); }
    const hoaTai = cg.sao.filter((s) => s.nhom === "hoa");
    const phu = cg.sao.filter((s) => s.nhom !== "chinh" && s.nhom !== "hoa");
    const nang = [...hoaTai, ...phu.filter((s) => PHU_TINH_CHINH.includes(s.ten)), ...(dau ? phu.filter((s) => !PHU_TINH_CHINH.includes(s.ten)) : [])];
    for (const s of nang) doanSao(s, cg.ten, "", false);
    for (const co of ["tuan", "triet"]) if (cg[co]) { const t = co === "tuan" ? "Tuần" : "Triệt"; them(`${t}: nét chung`, kho.sao?.[t]?.tom); }
  });
  for (const x of cach) { const k = kho.cach?.[x.ten]; if (k) them(`Cách ${x.ten}`, typeof k === "string" ? k : Object.entries(k).map(([a, b]) => `${a}: ${b}`).join("\n")); }
  return ra;
}
