// Kiểm bộ máy lập lá số. Chạy: node engine/test/laso.test.mjs
// Cách kiểm: gõ lại các bảng tra như in trong sách (không dùng công thức của tuvi.mjs) rồi so từng ô.
import * as L from "../lich.mjs";
import * as T from "../tuvi.mjs";

let dat = 0;
const loi = [];
const bang = (ten, thuc, mong) => { if (JSON.stringify(thuc) === JSON.stringify(mong)) dat++; else loi.push(`${ten}: ra ${JSON.stringify(thuc)}, đúng phải là ${JSON.stringify(mong)}`); };
const C = (s) => s.trim().split(/\s+/).map((x) => L.CHI.indexOf(x));

// ---- Lịch ----
// Tết Việt Nam các năm, trong đó 1968, 1985, 2007, 2030 khác Trung Quốc.
const TET = { 1968: "29/1", 1969: "16/2", 1975: "11/2", 1980: "16/2", 1985: "21/1", 1990: "27/1", 1995: "31/1", 2000: "5/2", 2005: "9/2", 2007: "17/2", 2010: "14/2", 2015: "19/2", 2020: "25/1", 2023: "22/1", 2024: "10/2", 2025: "29/1", 2026: "17/2", 2027: "6/2", 2028: "26/1", 2030: "2/2" };
for (const [nam, tet] of Object.entries(TET)) { const d = L.amSangDuong(1, 1, +nam); bang(`Tết ${nam}`, `${d.ngay}/${d.thang}`, tet); }
// Tháng nhuận theo lịch Việt Nam.
const NHUAN = { 1984: 0, 1985: 2, 1987: 7, 1990: 5, 1993: 3, 1995: 8, 1998: 5, 2001: 4, 2004: 2, 2006: 7, 2009: 5, 2012: 4, 2014: 9, 2017: 6, 2020: 4, 2023: 2, 2025: 6, 2028: 5 };
for (const [nam, th] of Object.entries(NHUAN)) {
  let co = 0;
  for (let t = 1; t <= 12; t++) { try { L.amSangDuong(1, t, +nam, true); co = t; } catch { /* không nhuận */ } }
  bang(`Tháng nhuận ${nam}`, co, th);
}
// Can chi đã biết: 1/1/2000 là ngày Mậu Ngọ; 30/4/1975 là ngày Ất Tỵ hay không thì tính từ mốc này.
bang("Can chi ngày 1/1/2000", L.tenCanChi(L.canChi({ nam: 1999, thang: 11 }, L.ngayJulius(1, 1, 2000), 0).ngay), "Mậu Ngọ");
bang("Can chi năm 2027", L.tenCanChi(L.canChi({ nam: 2027, thang: 1 }, 0, 0).nam), "Đinh Mùi");
bang("Tháng Giêng năm Đinh Mùi", L.tenCanChi(L.canChi({ nam: 2027, thang: 1 }, 0, 0).thang), "Nhâm Dần");
// Đổi xuôi rồi đổi ngược phải về đúng ngày.
let nguoc = 0;
for (let jd = L.ngayJulius(1, 1, 1920); jd <= L.ngayJulius(31, 12, 2060); jd += 1) {
  const d = L.tuNgayJulius(jd), a = L.duongSangAm(d.ngay, d.thang, d.nam), r = L.amSangDuong(a.ngay, a.thang, a.nam, a.nhuan);
  if (L.ngayJulius(r.ngay, r.thang, r.nam) !== jd) nguoc++;
}
bang("Số ngày đổi xuôi ngược không khớp", nguoc, 0);
// Mốc giờ: 23:00 là Tý, 0:59 là Tý, 1:00 là Sửu, 12:59 là Ngọ.
bang("Canh giờ", [1380, 59, 60, 779, 780].map(L.gioChiTuPhut), [0, 0, 1, 6, 7]);
// Tết Mậu Thân và Kỷ Dậu: miền Bắc ăn trước miền Nam một ngày.
for (const [ngay, thang, nam, mien] of [[29, 1, 1968, "bac"], [30, 1, 1968, "nam"], [16, 2, 1969, "bac"], [17, 2, 1969, "nam"]])
  bang(`Mùng 1 Tết ${nam} miền ${mien}`, L.duongSangAm(ngay, thang, nam, L.muiGioLichAm(ngay, thang, nam, mien)), { ngay: 1, thang: 1, nam, nhuan: false });
bang("Lịch trước 1968 theo giờ Bắc Kinh", [L.muiGioLichAm(1, 6, 1950, "bac"), L.muiGioLichAm(31, 12, 1967, "bac"), L.muiGioLichAm(1, 1, 1968, "bac")], [8, 8, 7]);
bang("Giờ miền Nam 1965", L.muiGioVietNam(1, 6, 1965, "nam"), 8);
bang("Giờ miền Bắc 1965", L.muiGioVietNam(1, 6, 1965, "bac"), 7);

// ---- Bảng an Tử Vi theo cục và ngày (sách in từng ngày) ----
const TU_VI = {
  2: "Sửu Dần Dần Mão Mão Thìn Thìn Tỵ Tỵ Ngọ Ngọ Mùi Mùi Thân Thân Dậu Dậu Tuất Tuất Hợi Hợi Tý Tý Sửu Sửu Dần Dần Mão Mão Thìn",
  3: "Thìn Sửu Dần Tỵ Dần Mão Ngọ Mão Thìn Mùi Thìn Tỵ Thân Tỵ Ngọ Dậu Ngọ Mùi Tuất Mùi Thân Hợi Thân Dậu Tý Dậu Tuất Sửu Tuất Hợi",
  4: "Hợi Thìn Sửu Dần Tý Tỵ Dần Mão Sửu Ngọ Mão Thìn Dần Mùi Thìn Tỵ Mão Thân Tỵ Ngọ Thìn Dậu Ngọ Mùi Tỵ Tuất Mùi Thân Ngọ Hợi",
  5: "Ngọ Hợi Thìn Sửu Dần Mùi Tý Tỵ Dần Mão Thân Sửu Ngọ Mão Thìn Dậu Dần Mùi Thìn Tỵ Tuất Mão Thân Tỵ Ngọ Hợi Thìn Dậu Ngọ Mùi",
  6: "Dậu Ngọ Hợi Thìn Sửu Dần Tuất Mùi Tý Tỵ Dần Mão Hợi Thân Sửu Ngọ Mão Thìn Tý Dậu Dần Mùi Thìn Tỵ Sửu Tuất Mão Thân Tỵ Ngọ",
};
for (const [cuc, dong] of Object.entries(TU_VI)) C(dong).forEach((p, i) => bang(`Tử Vi cục ${cuc} ngày ${i + 1}`, L.CHI[T.cungTuVi(+cuc, i + 1)], L.CHI[p]));

// ---- 12 thế đứng của Tử Vi: ai đồng cung với ai ----
const THE = {
  Tý: { Tý: "Tử Vi", Sửu: "", Dần: "Phá Quân", Mão: "", Thìn: "Liêm Trinh+Thiên Phủ", Tỵ: "Thái Âm", Ngọ: "Tham Lang", Mùi: "Thiên Đồng+Cự Môn", Thân: "Vũ Khúc+Thiên Tướng", Dậu: "Thái Dương+Thiên Lương", Tuất: "Thất Sát", Hợi: "Thiên Cơ" },
  Dần: { Tý: "Phá Quân", Sửu: "Thiên Cơ", Dần: "Tử Vi+Thiên Phủ", Mão: "Thái Âm", Thìn: "Tham Lang", Tỵ: "Cự Môn", Ngọ: "Liêm Trinh+Thiên Tướng", Mùi: "Thiên Lương", Thân: "Thất Sát", Dậu: "Thiên Đồng", Tuất: "Vũ Khúc", Hợi: "Thái Dương" },
  Mão: { Tý: "Thái Âm", Sửu: "", Dần: "Thiên Cơ", Mão: "Tử Vi", Thìn: "", Tỵ: "", Ngọ: "", Mùi: "", Thân: "", Dậu: "", Tuất: "", Hợi: "" },
  Tỵ: { Tý: "Thiên Lương", Sửu: "", Dần: "Thái Dương", Mão: "", Thìn: "Thiên Cơ", Tỵ: "Tử Vi+Thất Sát", Ngọ: "", Mùi: "", Thân: "", Dậu: "Liêm Trinh+Phá Quân", Tuất: "", Hợi: "Thiên Phủ" },
};
delete THE.Mão; delete THE.Tỵ; // hai thế này kiểm bằng cặp đồng cung bên dưới
for (const [tv, dong] of Object.entries(THE)) {
  const vt = T.anChinhTinh(L.CHI.indexOf(tv));
  for (const [chi, sao] of Object.entries(dong)) {
    const co = Object.keys(vt).filter((s) => L.CHI[vt[s]] === chi).sort().join("+");
    bang(`Tử Vi ở ${tv}, cung ${chi}`, co, sao.split("+").filter(Boolean).sort().join("+"));
  }
}
const CAP = { Sửu: "Phá Quân", Mão: "Tham Lang", Thìn: "Thiên Tướng", Tỵ: "Thất Sát", Mùi: "Phá Quân", Thân: "Thiên Phủ", Dậu: "Tham Lang", Tuất: "Thiên Tướng", Hợi: "Thất Sát", Dần: "Thiên Phủ" };
for (const [chi, ban] of Object.entries(CAP)) { const vt = T.anChinhTinh(L.CHI.indexOf(chi)); bang(`Tử Vi ${chi} đồng cung ${ban}`, L.CHI[vt[ban]], chi); }

// ---- Phụ tinh: gõ lại bảng tra theo can, chi, tháng, giờ ----
const phu = (o) => T.anPhuTinh({ can: 0, chi: 0, thang: 1, ngay: 1, gio: 0, thuan: 1, menh: 2, than: 2, phai: T.PHAI_MAC_DINH, ...o });
const THEO_CAN = {
  "Lộc Tồn": "Dần Mão Tỵ Ngọ Tỵ Ngọ Thân Dậu Hợi Tý", "Kình Dương": "Mão Thìn Ngọ Mùi Ngọ Mùi Dậu Tuất Tý Sửu", "Đà La": "Sửu Dần Thìn Tỵ Thìn Tỵ Mùi Thân Tuất Hợi",
  "Thiên Khôi": "Sửu Tý Hợi Hợi Sửu Tý Ngọ Ngọ Mão Mão", "Thiên Việt": "Mùi Thân Dậu Dậu Mùi Thân Dần Dần Tỵ Tỵ",
  "Quốc Ấn": "Tuất Hợi Sửu Dần Sửu Dần Thìn Tỵ Mùi Thân", "Đường Phù": "Mùi Thân Tuất Hợi Tuất Hợi Sửu Dần Thìn Tỵ", "Văn Tinh": "Tỵ Ngọ Thân Dậu Thân Dậu Hợi Tý Dần Mão",
  "Thiên Quan": "Mùi Thìn Tỵ Dần Mão Dậu Hợi Dậu Tuất Ngọ", "Thiên Phúc": "Dậu Thân Tý Hợi Mão Dần Ngọ Tỵ Ngọ Tỵ",
  "Lưu Hà": "Dậu Tuất Mùi Thìn Tỵ Ngọ Thân Mão Hợi Dần", "Thiên Trù": "Tỵ Ngọ Tý Tỵ Ngọ Thân Dần Ngọ Dậu Tuất",
};
for (const [sao, dong] of Object.entries(THEO_CAN)) C(dong).forEach((p, can) => bang(`${sao} can ${L.CAN[can]}`, L.CHI[phu({ can })[sao]], L.CHI[p]));
const THEO_CHI = {
  "Thiên Mã": "Dần Hợi Thân Tỵ Dần Hợi Thân Tỵ Dần Hợi Thân Tỵ", "Đào Hoa": "Dậu Ngọ Mão Tý Dậu Ngọ Mão Tý Dậu Ngọ Mão Tý", "Hoa Cái": "Thìn Sửu Tuất Mùi Thìn Sửu Tuất Mùi Thìn Sửu Tuất Mùi",
  "Kiếp Sát": "Tỵ Dần Hợi Thân Tỵ Dần Hợi Thân Tỵ Dần Hợi Thân", "Hồng Loan": "Mão Dần Sửu Tý Hợi Tuất Dậu Thân Mùi Ngọ Tỵ Thìn", "Thiên Hỷ": "Dậu Thân Mùi Ngọ Tỵ Thìn Mão Dần Sửu Tý Hợi Tuất",
  "Cô Thần": "Dần Dần Tỵ Tỵ Tỵ Thân Thân Thân Hợi Hợi Hợi Dần", "Quả Tú": "Tuất Tuất Sửu Sửu Sửu Thìn Thìn Thìn Mùi Mùi Mùi Tuất", "Phá Toái": "Tỵ Sửu Dậu Tỵ Sửu Dậu Tỵ Sửu Dậu Tỵ Sửu Dậu",
  "Long Trì": "Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi Tý Sửu Dần Mão", "Phượng Các": "Tuất Dậu Thân Mùi Ngọ Tỵ Thìn Mão Dần Sửu Tý Hợi", "Giải Thần": "Tuất Dậu Thân Mùi Ngọ Tỵ Thìn Mão Dần Sửu Tý Hợi",
  "Thiên Khốc": "Ngọ Tỵ Thìn Mão Dần Sửu Tý Hợi Tuất Dậu Thân Mùi", "Thiên Hư": "Ngọ Mùi Thân Dậu Tuất Hợi Tý Sửu Dần Mão Thìn Tỵ",
  "Thiên Đức": "Dậu Tuất Hợi Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân", "Nguyệt Đức": "Tỵ Ngọ Mùi Thân Dậu Tuất Hợi Tý Sửu Dần Mão Thìn", "Thiên Không": "Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi Tý",
};
for (const [sao, dong] of Object.entries(THEO_CHI)) C(dong).forEach((p, chi) => bang(`${sao} chi ${L.CHI[chi]}`, L.CHI[phu({ chi })[sao]], L.CHI[p]));
const THEO_THANG = {
  "Tả Phù": "Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi Tý Sửu Dần Mão", "Hữu Bật": "Tuất Dậu Thân Mùi Ngọ Tỵ Thìn Mão Dần Sửu Tý Hợi", "Thiên Hình": "Dậu Tuất Hợi Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân",
  "Thiên Riêu": "Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi Tý", "Thiên Y": "Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi Tý", "Địa Giải": "Mùi Thân Dậu Tuất Hợi Tý Sửu Dần Mão Thìn Tỵ Ngọ", "Thiên Giải": "Thân Dậu Tuất Hợi Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi",
};
for (const [sao, dong] of Object.entries(THEO_THANG)) C(dong).forEach((p, i) => bang(`${sao} tháng ${i + 1}`, L.CHI[phu({ thang: i + 1 })[sao]], L.CHI[p]));
const THEO_GIO = {
  "Văn Xương": "Tuất Dậu Thân Mùi Ngọ Tỵ Thìn Mão Dần Sửu Tý Hợi", "Văn Khúc": "Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi Tý Sửu Dần Mão", "Địa Kiếp": "Hợi Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất",
  "Địa Không": "Hợi Tuất Dậu Thân Mùi Ngọ Tỵ Thìn Mão Dần Sửu Tý", "Thai Phụ": "Ngọ Mùi Thân Dậu Tuất Hợi Tý Sửu Dần Mão Thìn Tỵ", "Phong Cáo": "Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi Tý Sửu",
};
for (const [sao, dong] of Object.entries(THEO_GIO)) C(dong).forEach((p, gio) => bang(`${sao} giờ ${L.CHI[gio]}`, L.CHI[phu({ gio })[sao]], L.CHI[p]));
// Hỏa, Linh: giờ Tý ở cung khởi; dương nam âm nữ Hỏa thuận Linh nghịch.
const HOA_LINH = { Dần: "Sửu Mão", Thân: "Dần Tuất", Tỵ: "Mão Tuất", Hợi: "Dậu Tuất" };
for (const [nam, cap] of Object.entries(HOA_LINH)) {
  const [h, l] = C(cap), chi = L.CHI.indexOf(nam);
  for (let gio = 0; gio < 12; gio++) for (const thuan of [1, -1]) {
    const v = phu({ chi, gio, thuan });
    bang(`Hỏa Linh năm ${nam} giờ ${gio} chiều ${thuan}`, [v["Hỏa Tinh"], v["Linh Tinh"]], [L.mod(h + thuan * gio, 12), L.mod(l - thuan * gio, 12)]);
  }
}
// Tuần, Triệt
const TUAN = { "Giáp Tý": "Tuất Hợi", "Giáp Tuất": "Thân Dậu", "Giáp Thân": "Ngọ Mùi", "Giáp Ngọ": "Thìn Tỵ", "Giáp Thìn": "Dần Mão", "Giáp Dần": "Tý Sửu", "Canh Ngọ": "Tuất Hợi", "Quý Hợi": "Tý Sửu" };
for (const [cc, dong] of Object.entries(TUAN)) { const [c, h] = cc.split(" "); bang(`Tuần tuổi ${cc}`, T.cungTuan(L.CAN.indexOf(c), L.CHI.indexOf(h)), C(dong)); }
const TRIET = { Giáp: "Thân Dậu", Kỷ: "Thân Dậu", Ất: "Ngọ Mùi", Canh: "Ngọ Mùi", Bính: "Thìn Tỵ", Tân: "Thìn Tỵ", Đinh: "Dần Mão", Nhâm: "Dần Mão", Mậu: "Tý Sửu", Quý: "Tý Sửu" };
for (const [c, dong] of Object.entries(TRIET)) bang(`Triệt can ${c}`, T.cungTriet(L.CAN.indexOf(c)), C(dong));
// Nạp âm
for (const [cc, ten] of Object.entries({ "Giáp Tý": "Hải Trung Kim", "Mậu Thìn": "Đại Lâm Mộc", "Canh Ngọ": "Lộ Bàng Thổ", "Bính Tý": "Giản Hạ Thủy", "Giáp Thân": "Tuyền Trung Thủy", "Mậu Tý": "Tích Lịch Hỏa", "Canh Tý": "Bích Thượng Thổ", "Bính Ngọ": "Thiên Hà Thủy", "Đinh Mùi": "Thiên Hà Thủy", "Quý Hợi": "Đại Hải Thủy", "Mậu Ngọ": "Thiên Thượng Hỏa", "Nhâm Thân": "Kiếm Phong Kim" })) {
  const [c, h] = cc.split(" "); bang(`Nạp âm ${cc}`, T.napAm(L.CAN.indexOf(c), L.CHI.indexOf(h)).ten, ten);
}

// ---- Lá số mẫu đã công bố: nam, 19/9/1990, 20 giờ ----
const x = T.lapLaSo({ ngay: 19, thang: 9, nam: 1990, gio: 20, gioiTinh: "nam" });
bang("Mẫu: ngày âm", x.am, { ngay: 1, thang: 8, nam: 1990, nhuan: false });
bang("Mẫu: Mệnh, Thân, cục", [x.cung[x.menh].can, L.CHI[x.menh], L.CHI[x.than], x.cuc.ten, x.amDuong], ["Đinh", "Hợi", "Mùi", "Thổ Ngũ Cục", "Dương nam"]);
bang("Mẫu: Mệnh có Thái Âm miếu, Hóa Kỵ", x.cung[x.menh].sao[0], { ten: "Thái Âm", hanh: "Thủy", nhom: "chinh", tot: 1, sang: "M", hoa: "Hóa Kỵ" });
const vn = T.vanNam(x, 2026);
bang("Mẫu: đại hạn năm 2026", [x.cung[vn.daiHan.viTri].ten, vn.daiHan.tu, vn.daiHan.den, vn.daiHan.namTu, vn.daiHan.namDen, vn.tuoi], ["Điền Trạch", 35, 44, 2024, 2033, 37]);

// ---- Bất biến trên nhiều lá số ngẫu nhiên có hạt giống cố định ----
let g = 20270206;
const nn = (n) => { g = (g * 1103515245 + 12345) % 2147483648; return Math.floor((g / 2147483648) * n); };
for (let i = 0; i < 3000; i++) {
  const d = L.tuNgayJulius(L.ngayJulius(1, 1, 1930) + nn(36500));
  const ls = T.lapLaSo({ ...d, gio: nn(24), phut: nn(60), gioiTinh: nn(2) ? "nam" : "nu", mien: nn(2) ? "bac" : "nam" });
  const chinh = ls.cung.flatMap((c) => c.sao.filter((s) => s.nhom === "chinh"));
  const hoa = ls.cung.flatMap((c) => c.sao.filter((s) => s.nhom === "hoa"));
  const han = ls.cung.map((c) => c.daiHan[0]).sort((a, b) => a - b);
  if (chinh.length !== 14 || hoa.length !== 4 || new Set(ls.cung.map((c) => c.ten)).size !== 12 || han[0] !== ls.cuc.so || han[11] !== ls.cuc.so + 110
    || new Set(ls.cung.map((c) => c.tieuHanChi)).size !== 12 || !["Mệnh", "Phúc Đức", "Quan Lộc", "Thiên Di", "Tài Bạch", "Phu Thê"].includes(ls.thanCu)) loi.push(`Bất biến hỏng ở lá số ${JSON.stringify(ls.vao)}`);
  else dat++;
}

console.log(`Đạt ${dat} phép kiểm, lỗi ${loi.length}`);
for (const l of loi.slice(0, 40)) console.log(" -", l);
process.exit(loi.length ? 1 : 0);
