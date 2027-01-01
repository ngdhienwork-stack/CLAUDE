// Lập lá số Tử Vi Đẩu Số theo lối phổ biến ở Việt Nam (nền là Tử Vi Đẩu Số Tân Biên của
// Vân Đằng Thái Thứ Lang), chỗ các phái khác nhau thì để thành lựa chọn trong PHAI_MAC_DINH.
// Vị trí cung: 0 = Tý, 1 = Sửu, 2 = Dần ... 11 = Hợi. "Thuận" là tăng chỉ số.

import {
  CAN, CHI, mod, ngayJulius, tuNgayJulius, duongSangAm, amSangDuong, canChi, tenCanChi,
  gioChiTuPhut, muiGioVietNam, muiGioLichAm, lechGioMatTroi,
} from "./lich.mjs";

export { CAN, CHI, mod };

/** Tên 12 cung chức năng, xếp nghịch từ Mệnh trên địa bàn. */
export const TEN_CUNG = ["Mệnh", "Huynh Đệ", "Phu Thê", "Tử Tức", "Tài Bạch", "Tật Ách", "Thiên Di", "Nô Bộc", "Quan Lộc", "Điền Trạch", "Phúc Đức", "Phụ Mẫu"];
export const HANH_CHI = ["Thủy", "Thổ", "Mộc", "Mộc", "Thổ", "Hỏa", "Hỏa", "Thổ", "Kim", "Kim", "Thổ", "Thủy"];
export const HANH_CAN = ["Mộc", "Mộc", "Hỏa", "Hỏa", "Thổ", "Thổ", "Kim", "Kim", "Thủy", "Thủy"];

const NAP_AM = [
  ["Hải Trung Kim", "Kim"], ["Lư Trung Hỏa", "Hỏa"], ["Đại Lâm Mộc", "Mộc"], ["Lộ Bàng Thổ", "Thổ"], ["Kiếm Phong Kim", "Kim"],
  ["Sơn Đầu Hỏa", "Hỏa"], ["Giản Hạ Thủy", "Thủy"], ["Thành Đầu Thổ", "Thổ"], ["Bạch Lạp Kim", "Kim"], ["Dương Liễu Mộc", "Mộc"],
  ["Tuyền Trung Thủy", "Thủy"], ["Ốc Thượng Thổ", "Thổ"], ["Tích Lịch Hỏa", "Hỏa"], ["Tùng Bách Mộc", "Mộc"], ["Trường Lưu Thủy", "Thủy"],
  ["Sa Trung Kim", "Kim"], ["Sơn Hạ Hỏa", "Hỏa"], ["Bình Địa Mộc", "Mộc"], ["Bích Thượng Thổ", "Thổ"], ["Kim Bạch Kim", "Kim"],
  ["Phú Đăng Hỏa", "Hỏa"], ["Thiên Hà Thủy", "Thủy"], ["Đại Trạch Thổ", "Thổ"], ["Thoa Xuyến Kim", "Kim"], ["Tang Đố Mộc", "Mộc"],
  ["Đại Khê Thủy", "Thủy"], ["Sa Trung Thổ", "Thổ"], ["Thiên Thượng Hỏa", "Hỏa"], ["Thạch Lựu Mộc", "Mộc"], ["Đại Hải Thủy", "Thủy"],
];
/** Nạp âm của một cặp can chi: { ten, hanh }. */
export function napAm(can, chi) {
  const [ten, hanh] = NAP_AM[Math.floor(mod(6 * can - 5 * chi, 60) / 2)];
  return { ten, hanh };
}
const CUC = { Thủy: [2, "Thủy Nhị Cục"], Mộc: [3, "Mộc Tam Cục"], Kim: [4, "Kim Tứ Cục"], Thổ: [5, "Thổ Ngũ Cục"], Hỏa: [6, "Hỏa Lục Cục"] };

/** Quan hệ ngũ hành của a đối với b: "sinh", "khắc", "được sinh", "bị khắc", "tỵ hòa". */
export function quanHeHanh(a, b) {
  const v = ["Kim", "Thủy", "Mộc", "Hỏa", "Thổ"]; // vòng tương sinh
  return ["tỵ hòa", "sinh", "khắc", "bị khắc", "được sinh"][mod(v.indexOf(b) - v.indexOf(a), 5)];
}

/** Chỗ các phái khác nhau. Mặc định là lối các phần mềm và sách Việt dùng nhiều nhất. */
export const PHAI_MAC_DINH = {
  doiNgay23h: true, // sinh từ 23:00 tới 23:59 tính sang ngày âm hôm sau
  thangNhuan: "chia-doi", // "thang-truoc": cả tháng nhuận theo tháng chính; "chia-doi": từ ngày 16 theo tháng sau; "thang-sau"
  tuHoaCanh: "dong-am", // Khoa và Kỵ của can Canh: "dong-am" (Đồng Khoa, Âm Kỵ), "am-dong" (Âm Khoa, Đồng Kỵ), "phu-dong"
  khoaNham: "ta-phu", // Hóa Khoa của can Nhâm: "ta-phu" hoặc "thien-phu"
  khoiVietCanh: "ngo-dan", // "ngo-dan" (sách Việt: Canh Tân phùng Mã Hổ) hoặc "suu-mui" (sách Hoa: Giáp Mậu Canh Ngưu Dương)
  hoaLinh: "tan-bien", // "tan-bien": Hỏa và Linh đi ngược chiều nhau theo âm dương nam nữ; "toan-thu": cả hai đi thuận
  thienGiai: "thuan", // "thuan": mỗi tháng một cung; "nhay": mỗi tháng nhảy hai cung (lối Thiên Lương)
};

/** Tứ hóa theo can: [Lộc, Quyền, Khoa, Kỵ]. */
export function tuHoa(can, phai = PHAI_MAC_DINH) {
  const bang = [
    ["Liêm Trinh", "Phá Quân", "Vũ Khúc", "Thái Dương"],
    ["Thiên Cơ", "Thiên Lương", "Tử Vi", "Thái Âm"],
    ["Thiên Đồng", "Thiên Cơ", "Văn Xương", "Liêm Trinh"],
    ["Thái Âm", "Thiên Đồng", "Thiên Cơ", "Cự Môn"],
    ["Tham Lang", "Thái Âm", "Hữu Bật", "Thiên Cơ"],
    ["Vũ Khúc", "Tham Lang", "Thiên Lương", "Văn Khúc"],
    ["Thái Dương", "Vũ Khúc", ...{ "dong-am": ["Thiên Đồng", "Thái Âm"], "am-dong": ["Thái Âm", "Thiên Đồng"], "phu-dong": ["Thiên Phủ", "Thiên Đồng"] }[phai.tuHoaCanh]],
    ["Cự Môn", "Thái Dương", "Văn Khúc", "Văn Xương"],
    ["Thiên Lương", "Tử Vi", phai.khoaNham === "thien-phu" ? "Thiên Phủ" : "Tả Phù", "Vũ Khúc"],
    ["Phá Quân", "Cự Môn", "Thái Âm", "Tham Lang"],
  ];
  return bang[can];
}
export const TEN_HOA = ["Hóa Lộc", "Hóa Quyền", "Hóa Khoa", "Hóa Kỵ"];

// Mỗi sao: hành, nhóm, tính chất (1 tốt, -1 xấu, 0 tùy chỗ).
const S = (hanh, nhom, tot) => ({ hanh, nhom, tot });
export const SAO = {
  "Tử Vi": S("Thổ", "chinh", 1), "Thiên Cơ": S("Mộc", "chinh", 1), "Thái Dương": S("Hỏa", "chinh", 1), "Vũ Khúc": S("Kim", "chinh", 1),
  "Thiên Đồng": S("Thủy", "chinh", 1), "Liêm Trinh": S("Hỏa", "chinh", 0), "Thiên Phủ": S("Thổ", "chinh", 1), "Thái Âm": S("Thủy", "chinh", 1),
  "Tham Lang": S("Thủy", "chinh", 0), "Cự Môn": S("Thủy", "chinh", 0), "Thiên Tướng": S("Thủy", "chinh", 1), "Thiên Lương": S("Mộc", "chinh", 1),
  "Thất Sát": S("Kim", "chinh", 0), "Phá Quân": S("Thủy", "chinh", 0),
  "Tả Phù": S("Thổ", "cat", 1), "Hữu Bật": S("Thổ", "cat", 1), "Văn Xương": S("Kim", "cat", 1), "Văn Khúc": S("Thủy", "cat", 1),
  "Thiên Khôi": S("Hỏa", "cat", 1), "Thiên Việt": S("Hỏa", "cat", 1), "Lộc Tồn": S("Thổ", "cat", 1), "Thiên Mã": S("Hỏa", "cat", 1),
  "Kình Dương": S("Kim", "sat", -1), "Đà La": S("Kim", "sat", -1), "Hỏa Tinh": S("Hỏa", "sat", -1), "Linh Tinh": S("Hỏa", "sat", -1),
  "Địa Không": S("Hỏa", "sat", -1), "Địa Kiếp": S("Hỏa", "sat", -1),
  "Hóa Lộc": S("Mộc", "hoa", 1), "Hóa Quyền": S("Thủy", "hoa", 1), "Hóa Khoa": S("Thủy", "hoa", 1), "Hóa Kỵ": S("Thủy", "hoa", -1),
  "Đào Hoa": S("Mộc", "dao", 1), "Hồng Loan": S("Thủy", "dao", 1), "Thiên Hỷ": S("Thủy", "dao", 1), "Thiên Riêu": S("Thủy", "dao", -1), "Hoa Cái": S("Kim", "dao", 0),
  "Long Trì": S("Thủy", "quy", 1), "Phượng Các": S("Thổ", "quy", 1), "Tam Thai": S("Mộc", "quy", 1), "Bát Tọa": S("Thủy", "quy", 1),
  "Ân Quang": S("Mộc", "quy", 1), "Thiên Quý": S("Thổ", "quy", 1), "Thai Phụ": S("Kim", "quy", 1), "Phong Cáo": S("Thổ", "quy", 1),
  "Quốc Ấn": S("Thổ", "quy", 1), "Đường Phù": S("Mộc", "quy", 1), "Thiên Quan": S("Hỏa", "quy", 1), "Thiên Phúc": S("Hỏa", "quy", 1), "Văn Tinh": S("Hỏa", "quy", 1),
  "Thiên Đức": S("Hỏa", "phuc", 1), "Nguyệt Đức": S("Hỏa", "phuc", 1), "Thiên Giải": S("Hỏa", "phuc", 1), "Địa Giải": S("Thổ", "phuc", 1), "Giải Thần": S("Mộc", "phuc", 1),
  "Thiên Y": S("Thủy", "phuc", 1), "Thiên Tài": S("Thổ", "phuc", 0), "Thiên Thọ": S("Thổ", "phuc", 1), "Thiên Trù": S("Thổ", "phuc", 1),
  "Thiên Khốc": S("Thủy", "bai", -1), "Thiên Hư": S("Thủy", "bai", -1), "Cô Thần": S("Thổ", "bai", -1), "Quả Tú": S("Thổ", "bai", -1),
  "Thiên Hình": S("Hỏa", "bai", -1), "Phá Toái": S("Hỏa", "bai", -1), "Kiếp Sát": S("Hỏa", "bai", -1), "Lưu Hà": S("Thủy", "bai", -1),
  "Thiên Không": S("Hỏa", "bai", -1), "Thiên La": S("Thổ", "bai", -1), "Địa Võng": S("Thổ", "bai", -1), "Thiên Thương": S("Thổ", "bai", -1), "Thiên Sứ": S("Thủy", "bai", -1),
  "Đẩu Quân": S("Hỏa", "bai", 0),
  "Thái Tuế": S("Hỏa", "tue", -1), "Thiếu Dương": S("Hỏa", "tue", 1), "Tang Môn": S("Mộc", "tue", -1), "Thiếu Âm": S("Thủy", "tue", 1),
  "Quan Phù": S("Hỏa", "tue", -1), "Tử Phù": S("Kim", "tue", -1), "Tuế Phá": S("Hỏa", "tue", -1), "Long Đức": S("Thủy", "tue", 1),
  "Bạch Hổ": S("Kim", "tue", -1), "Phúc Đức": S("Thổ", "tue", 1), "Điếu Khách": S("Hỏa", "tue", -1), "Trực Phù": S("Kim", "tue", -1),
  "Bác Sĩ": S("Thủy", "bacsi", 1), "Lực Sĩ": S("Hỏa", "bacsi", 1), "Thanh Long": S("Thủy", "bacsi", 1), "Tiểu Hao": S("Hỏa", "bacsi", -1),
  "Tướng Quân": S("Mộc", "bacsi", 1), "Tấu Thư": S("Kim", "bacsi", 1), "Phi Liêm": S("Hỏa", "bacsi", -1), "Hỷ Thần": S("Hỏa", "bacsi", 1),
  "Bệnh Phù": S("Thổ", "bacsi", -1), "Đại Hao": S("Hỏa", "bacsi", -1), "Phục Binh": S("Hỏa", "bacsi", -1), "Quan Phủ": S("Hỏa", "bacsi", -1),
};
export const VONG_THAI_TUE = ["Thái Tuế", "Thiếu Dương", "Tang Môn", "Thiếu Âm", "Quan Phù", "Tử Phù", "Tuế Phá", "Long Đức", "Bạch Hổ", "Phúc Đức", "Điếu Khách", "Trực Phù"];
export const VONG_BAC_SI = ["Bác Sĩ", "Lực Sĩ", "Thanh Long", "Tiểu Hao", "Tướng Quân", "Tấu Thư", "Phi Liêm", "Hỷ Thần", "Bệnh Phù", "Đại Hao", "Phục Binh", "Quan Phủ"];
export const VONG_TRANG_SINH = ["Tràng Sinh", "Mộc Dục", "Quan Đới", "Lâm Quan", "Đế Vượng", "Suy", "Bệnh", "Tử", "Mộ", "Tuyệt", "Thai", "Dưỡng"];

/** Độ sáng của chính tinh từ Tý tới Hợi: M miếu, V vượng, Đ đắc, B bình hòa, H hãm. */
export const DO_SANG = {
  "Tử Vi": "BĐMBVMMĐMBVB", "Thiên Cơ": "ĐĐHMMVĐĐVMMH", "Thái Dương": "HĐVVVMMĐHHHH", "Vũ Khúc": "VMVĐMHVMVĐMH",
  "Thiên Đồng": "VHMĐHĐHHMHHĐ", "Liêm Trinh": "VĐVHMHVĐVHMH", "Thiên Phủ": "MBMBVĐMĐMBVĐ", "Thái Âm": "VĐHHHHHĐVMMM",
  "Tham Lang": "HMĐHVHHMĐHVH", "Cự Môn": "VHVMHHVHĐMHĐ", "Thiên Tướng": "VĐMHVĐVĐMHVĐ", "Thiên Lương": "VĐVVMHMĐVHMH",
  "Thất Sát": "MĐMHHVMĐMHHV", "Phá Quân": "MVHHĐHMVHHĐH",
};
export const TEN_DO_SANG = { M: "Miếu", V: "Vượng", Đ: "Đắc", B: "Bình", H: "Hãm" };
/** Phụ tinh chỉ có chỗ đắc địa; ngoài các chi này xem như hãm. */
export const DAC_DIA_PHU = {
  "Kình Dương": [1, 4, 7, 10], "Đà La": [1, 4, 7, 10], "Hỏa Tinh": [2, 3, 4, 5, 6], "Linh Tinh": [2, 3, 4, 5, 6],
  "Địa Không": [2, 5, 8, 11], "Địa Kiếp": [2, 5, 8, 11], "Văn Xương": [1, 4, 5, 7, 10, 11], "Văn Khúc": [1, 4, 5, 7, 10, 11],
  "Hóa Kỵ": [1, 4, 7, 10], "Thiên Khốc": [0, 1, 3, 6, 7, 9], "Thiên Hư": [0, 1, 3, 6, 7, 9], "Thiên Hình": [2, 3, 8, 9],
  "Thiên Riêu": [2, 3, 9, 10], "Tang Môn": [2, 3, 8, 9], "Bạch Hổ": [2, 3, 8, 9], "Đại Hao": [2, 3, 8, 9], "Tiểu Hao": [2, 3, 8, 9], "Thiên Mã": [2, 5],
};

// ---- Quy tắc an sao. Mỗi dòng một quy tắc, thử lại bằng tay được. ----
const LOC_TON = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
const KHOI = [1, 0, 11, 11, 1, 0, 6, 6, 3, 3]; // Giáp Mậu Sửu, Ất Kỷ Tý, Bính Đinh Hợi, Canh Tân Ngọ, Nhâm Quý Mão
const THIEN_QUAN = [7, 4, 5, 2, 3, 9, 11, 9, 10, 6];
const THIEN_PHUC = [9, 8, 0, 11, 3, 2, 6, 5, 6, 5];
const LUU_HA = [9, 10, 7, 4, 5, 6, 8, 3, 11, 2];
const THIEN_TRU = [5, 6, 0, 5, 6, 8, 2, 6, 9, 10];
const MENH_CHU = ["Tham Lang", "Cự Môn", "Lộc Tồn", "Văn Khúc", "Liêm Trinh", "Vũ Khúc", "Phá Quân", "Vũ Khúc", "Liêm Trinh", "Văn Khúc", "Lộc Tồn", "Cự Môn"];
const THAN_CHU = ["Linh Tinh", "Thiên Tướng", "Thiên Lương", "Thiên Đồng", "Văn Xương", "Thiên Cơ", "Hỏa Tinh", "Thiên Tướng", "Thiên Lương", "Thiên Đồng", "Văn Xương", "Thiên Cơ"];
/** Tam hợp của một chi: 0 = Thân Tý Thìn, 1 = Tỵ Dậu Sửu, 2 = Dần Ngọ Tuất, 3 = Hợi Mão Mùi. */
const tamHop = (chi) => chi % 4;
export const thienMa = (chi) => [2, 11, 8, 5][tamHop(chi)];

/** Cung an sao Tử Vi theo số cục và ngày âm: thiếu mấy ngày cho chia hết, chẵn thì tiến, lẻ thì lùi. */
export function cungTuVi(cuc, ngay) {
  const thuong = Math.ceil(ngay / cuc);
  const thieu = thuong * cuc - ngay;
  return mod(2 + thuong - 1 + (thieu % 2 ? -thieu : thieu), 12);
}

/** Vị trí 14 chính tinh khi biết cung Tử Vi. */
export function anChinhTinh(tv) {
  const tp = mod(4 - tv, 12); // Thiên Phủ đối xứng Tử Vi qua trục Dần Thân
  const p = (goc, buoc) => mod(goc + buoc, 12);
  return {
    "Tử Vi": tv, "Thiên Cơ": p(tv, -1), "Thái Dương": p(tv, -3), "Vũ Khúc": p(tv, -4), "Thiên Đồng": p(tv, -5), "Liêm Trinh": p(tv, -8),
    "Thiên Phủ": tp, "Thái Âm": p(tp, 1), "Tham Lang": p(tp, 2), "Cự Môn": p(tp, 3), "Thiên Tướng": p(tp, 4), "Thiên Lương": p(tp, 5), "Thất Sát": p(tp, 6), "Phá Quân": p(tp, 10),
  };
}

/** Vị trí mọi phụ tinh. d: { can, chi, thang, ngay, gio, thuan (+1/-1), menh, than, phai }. */
export function anPhuTinh({ can, chi, thang, ngay, gio, thuan, menh, than, phai }) {
  const v = {};
  const dat = (ten, p) => { v[ten] = mod(p, 12); };
  // Theo can năm
  const loc = LOC_TON[can];
  dat("Lộc Tồn", loc); dat("Kình Dương", loc + 1); dat("Đà La", loc - 1);
  dat("Quốc Ấn", loc + 8); dat("Đường Phù", loc + 5); dat("Văn Tinh", loc + 3);
  const khoi = can === 6 && phai.khoiVietCanh === "suu-mui" ? 1 : KHOI[can];
  dat("Thiên Khôi", khoi); dat("Thiên Việt", 8 - khoi);
  dat("Thiên Quan", THIEN_QUAN[can]); dat("Thiên Phúc", THIEN_PHUC[can]); dat("Lưu Hà", LUU_HA[can]); dat("Thiên Trù", THIEN_TRU[can]);
  // Theo chi năm
  const th = tamHop(chi);
  dat("Thiên Mã", thienMa(chi)); dat("Đào Hoa", [9, 6, 3, 0][th]); dat("Hoa Cái", [4, 1, 10, 7][th]); dat("Kiếp Sát", [5, 2, 11, 8][th]);
  dat("Long Trì", 4 + chi); dat("Phượng Các", 10 - chi); dat("Giải Thần", 10 - chi);
  dat("Thiên Đức", 9 + chi); dat("Nguyệt Đức", 5 + chi); dat("Hồng Loan", 3 - chi); dat("Thiên Hỷ", 9 - chi);
  dat("Thiên Khốc", 6 - chi); dat("Thiên Hư", 6 + chi); dat("Thiên Không", chi + 1);
  const mua = Math.floor(mod(chi + 1, 12) / 3); // 0: Hợi Tý Sửu, 1: Dần Mão Thìn, 2: Tỵ Ngọ Mùi, 3: Thân Dậu Tuất
  dat("Cô Thần", 2 + 3 * mua); dat("Quả Tú", 10 + 3 * mua); dat("Phá Toái", [5, 1, 9][chi % 3]);
  // Theo tháng
  dat("Tả Phù", 4 + thang - 1); dat("Hữu Bật", 10 - (thang - 1));
  dat("Thiên Hình", 9 + thang - 1); dat("Thiên Riêu", 1 + thang - 1); dat("Thiên Y", 1 + thang - 1);
  dat("Thiên Giải", 8 + (thang - 1) * (phai.thienGiai === "nhay" ? 2 : 1)); dat("Địa Giải", 7 + thang - 1);
  // Theo giờ
  dat("Văn Xương", 10 - gio); dat("Văn Khúc", 4 + gio); dat("Địa Kiếp", 11 + gio); dat("Địa Không", 11 - gio);
  dat("Thai Phụ", 6 + gio); dat("Phong Cáo", 2 + gio);
  const [kh, kl] = [[2, 10], [3, 10], [1, 3], [9, 10]][th]; // cung khởi giờ Tý của Hỏa, Linh
  const chieu = phai.hoaLinh === "toan-thu" ? [1, 1] : [thuan, -thuan];
  dat("Hỏa Tinh", kh + chieu[0] * gio); dat("Linh Tinh", kl + chieu[1] * gio);
  // Theo ngày
  dat("Tam Thai", v["Tả Phù"] + ngay - 1); dat("Bát Tọa", v["Hữu Bật"] - (ngay - 1));
  dat("Ân Quang", v["Văn Xương"] + ngay - 2); dat("Thiên Quý", v["Văn Khúc"] - (ngay - 2));
  // Theo cung Mệnh, Thân và chỗ cố định
  dat("Thiên Tài", menh + chi); dat("Thiên Thọ", than + chi);
  dat("Thiên Thương", menh + 5); dat("Thiên Sứ", menh + 7); dat("Thiên La", 4); dat("Địa Võng", 10);
  dat("Đẩu Quân", chi - (thang - 1) + gio);
  // Các vòng
  VONG_THAI_TUE.forEach((t, i) => dat(t, chi + i));
  VONG_BAC_SI.forEach((t, i) => dat(t, loc + thuan * i));
  return v;
}

export const cungTuan = (can, chi) => [mod(chi - can + 10, 12), mod(chi - can + 11, 12)];
export const cungTriet = (can) => [[8, 9], [6, 7], [4, 5], [2, 3], [0, 1]][can % 5];

/** Tháng dùng để an sao khi sinh vào tháng nhuận. */
function thangAn(am, cach) {
  if (!am.nhuan) return am.thang;
  const sau = (am.thang % 12) + 1;
  return cach === "thang-sau" || (cach === "chia-doi" && am.ngay > 15) ? sau : am.thang;
}

const chuNgay = (d) => `${d.ngay}/${d.thang}/${d.nam}`;
const chuAm = (a) => `${a.ngay}/${a.thang}${a.nhuan ? " nhuận" : ""}/${a.nam}`;
const chuGio = (phut) => `${String(Math.floor(mod(phut, 1440) / 60)).padStart(2, "0")}:${String(Math.round(mod(phut, 1440) % 60)).padStart(2, "0")}`;

/**
 * Lập lá số.
 * vao: {
 *   ngay, thang, nam   ngày sinh dương (hoặc âm nếu am = true, kèm nhuan),
 *   gio, phut          giờ đồng hồ 0-23; hoặc gioChi 0-11 nếu chỉ biết canh giờ,
 *   gioiTinh           "nam" | "nu",
 *   mien               "bac" | "nam" | undefined (nơi sinh ở Việt Nam, để sửa giờ pháp định cũ),
 *   muiGio, kinhDo     cho người sinh ở nước ngoài: múi giờ đồng hồ lúc sinh và kinh độ nơi sinh,
 *   gioMatTroi         true để dùng giờ mặt trời thật (cần kinhDo),
 *   muiGioLich         7 | 8 | undefined (tự chọn theo lịch sử lịch Việt Nam),
 *   phai               ghi đè PHAI_MAC_DINH
 * }
 */
export function lapLaSo(vao) {
  const phai = { ...PHAI_MAC_DINH, ...(vao.phai ?? {}) };
  const ghiChu = [];
  const nu = vao.gioiTinh === "nu";
  if (!nu && vao.gioiTinh !== "nam") throw new Error('gioiTinh phải là "nam" hoặc "nu"');

  // 1. Ngày dương trên giấy tờ
  const lichTheoSu = (d) => vao.muiGioLich ?? muiGioLichAm(d.ngay, d.thang, d.nam, vao.mien);
  let duong;
  if (vao.am) {
    // Đổi thử theo +7 để biết khoảng ngày dương, rồi mới chọn đúng múi giờ lịch của lúc đó.
    const uoc = { ngay: 28, thang: Math.min(12, vao.thang + 1), nam: vao.nam };
    duong = amSangDuong(vao.ngay, vao.thang, vao.nam, !!vao.nhuan, lichTheoSu(uoc));
  } else {
    duong = { ngay: vao.ngay, thang: vao.thang, nam: vao.nam };
    if (chuNgay(tuNgayJulius(ngayJulius(vao.ngay, vao.thang, vao.nam))) !== chuNgay(duong)) throw new Error(`Ngày dương ${chuNgay(duong)} không tồn tại`);
  }

  // 2. Giờ sinh: đồng hồ -> giờ chuẩn -> canh giờ
  let jd = ngayJulius(duong.ngay, duong.thang, duong.nam);
  let gio;
  let phutDung = null;
  if (vao.gio === undefined || vao.gio === null) {
    if (!(vao.gioChi >= 0 && vao.gioChi <= 11)) throw new Error("Cần giờ sinh: gio 0-23 hoặc gioChi 0-11");
    gio = vao.gioChi;
    if (gio === 0) ghiChu.push("Chỉ biết giờ Tý, chưa rõ trước hay sau nửa đêm. Sinh từ 23 giờ tới nửa đêm thì ngày âm có thể tính sang hôm sau: nên hỏi lại gia đình rồi lập cả hai lá số.");
  } else {
    let phut = vao.gio * 60 + (vao.phut ?? 0);
    if (!(phut >= 0 && phut < 1440)) throw new Error("Giờ sinh phải từ 0:00 tới 23:59");
    const tzDongHo = vao.muiGio ?? muiGioVietNam(duong.ngay, duong.thang, duong.nam, vao.mien);
    if (vao.muiGio === undefined && tzDongHo !== 7) {
      phut -= (tzDongHo - 7) * 60;
      ghiChu.push(`Lúc đó đồng hồ ${vao.mien === "nam" ? "miền Nam" : "miền Bắc"} chạy theo múi giờ +${tzDongHo}, nhanh hơn giờ chuẩn Việt Nam ${tzDongHo - 7} tiếng, nên đã đổi ${chuGio(vao.gio * 60 + (vao.phut ?? 0))} thành ${chuGio(phut)}.`);
    }
    if (vao.muiGio === undefined && !vao.mien && ngayJulius(duong.ngay, duong.thang, duong.nam) >= ngayJulius(1, 10, 1954) && jd < ngayJulius(13, 6, 1975)) {
      const tzNam = muiGioVietNam(duong.ngay, duong.thang, duong.nam, "nam");
      if (tzNam !== 7) ghiChu.push(`Nếu sinh ở miền Nam thì đồng hồ lúc đó chạy múi giờ +${tzNam}, phải lùi ${tzNam - 7} tiếng. Hãy chọn miền để bộ máy tự đổi.`);
    }
    if (vao.kinhDo !== undefined) {
      const lech = lechGioMatTroi(vao.kinhDo, vao.muiGio ?? 7, duong);
      const that = phut + lech;
      if (vao.gioMatTroi) { phut = that; ghiChu.push(`Đã đổi sang giờ mặt trời thật tại nơi sinh: ${chuGio(phut)} (lệch ${lech >= 0 ? "+" : ""}${lech.toFixed(0)} phút so với đồng hồ).`); }
      else if (gioChiTuPhut(that) !== gioChiTuPhut(phut)) ghiChu.push(`Theo giờ mặt trời thật tại nơi sinh (${chuGio(that)}) thì rơi vào giờ ${CHI[gioChiTuPhut(that)]} chứ không phải giờ ${CHI[gioChiTuPhut(phut)]}: nên lập cả hai lá số để so.`);
    }
    if (phut < 0) { phut += 1440; jd -= 1; }
    if (phut >= 1440) { phut -= 1440; jd += 1; }
    phutDung = phut;
    gio = gioChiTuPhut(phut);
    const cachMoc = Math.min(mod(phut - 60, 120), mod(60 - phut, 120));
    if (cachMoc <= 15) ghiChu.push(`Giờ sinh chỉ cách mốc đổi canh giờ ${Math.round(cachMoc)} phút. Đồng hồ hay trí nhớ lệch chút là sang giờ khác: nên lập thêm lá số giờ kề bên để so.`);
    if (phut >= 1380) {
      if (vao.am) ghiChu.push("Sinh sau 23 giờ và nhập ngày âm: lá số giữ đúng ngày âm đã nhập. Hãy hỏi lại xem gia đình đã tính sang ngày hôm sau chưa.");
      else if (phai.doiNgay23h) { jd += 1; ghiChu.push("Sinh sau 23 giờ: lá số này tính sang ngày âm hôm sau (lối phổ biến). Có phái giữ nguyên ngày; nên so cả hai."); }
      else ghiChu.push("Sinh sau 23 giờ: lá số này giữ nguyên ngày âm. Lối phổ biến hơn là tính sang ngày hôm sau; nên so cả hai.");
    }
  }

  // 3. Ngày âm
  const duongDung = tuNgayJulius(jd);
  const tzLich = lichTheoSu(duongDung);
  const am = duongSangAm(duongDung.ngay, duongDung.thang, duongDung.nam, tzLich);
  const amKia = duongSangAm(duongDung.ngay, duongDung.thang, duongDung.nam, tzLich === 7 ? 8 : 7);
  if (chuAm(am) !== chuAm(amKia)) {
    const noi = tzLich === 7 ? ["Hà Nội", "Bắc Kinh"] : ["Bắc Kinh", "Hà Nội"];
    ghiChu.push(`Ngày âm tính theo giờ ${noi[0]} là ${chuAm(am)}, theo giờ ${noi[1]} là ${chuAm(amKia)}. Lá số dùng giờ ${noi[0]} vì lịch ở Việt Nam lúc đó tính như vậy; trang web khác có thể ra khác.`);
  }
  const thang = thangAn(am, phai.thangNhuan);
  if (am.nhuan) ghiChu.push(`Sinh tháng ${am.thang} nhuận: lá số này an sao theo tháng ${thang}. Các phái xử lý tháng nhuận khác nhau; nên lập thêm lá số tháng ${thang === am.thang ? (am.thang % 12) + 1 : am.thang} để so.`);

  // 4. Mệnh, Thân, Cục
  const cc = canChi(am, jd, gio);
  const [can, chi] = cc.nam;
  const duongNien = can % 2 === 0;
  const thuan = duongNien !== nu ? 1 : -1; // Dương nam, Âm nữ đi thuận
  const cungThang = 2 + thang - 1;
  const menh = mod(cungThang - gio, 12);
  const than = mod(cungThang + gio, 12);
  const canCung = (p) => mod(can * 2 + 2 + mod(p - 2, 12), 10); // Ngũ hổ độn, khởi từ cung Dần
  const napMenh = napAm(canCung(menh), menh);
  const [soCuc, tenCuc] = CUC[napMenh.hanh];
  const banMenh = napAm(can, chi);

  // 5. An sao
  const viTri = { ...anChinhTinh(cungTuVi(soCuc, am.ngay)), ...anPhuTinh({ can, chi, thang, ngay: am.ngay, gio, thuan, menh, than, phai }) };
  const hoa = tuHoa(can, phai);
  hoa.forEach((s, i) => { viTri[TEN_HOA[i]] = viTri[s]; });
  const goc = { 2: 8, 3: 11, 4: 5, 5: 8, 6: 2 }[soCuc];
  const tuan = cungTuan(can, chi), triet = cungTriet(can);
  const tieuKhoi = [10, 7, 4, 1][tamHop(chi)]; // cung tiểu hạn lúc 1 tuổi
  const chieuTieu = nu ? -1 : 1;

  const cung = CHI.map((tenChi, p) => {
    const thu = mod(menh - p, 12);
    const buocHan = mod((p - menh) * thuan, 12);
    return {
      viTri: p, chi: tenChi, can: CAN[canCung(p)], hanh: HANH_CHI[p], ten: TEN_CUNG[thu], laMenh: p === menh, laThan: p === than,
      tuan: tuan.includes(p), triet: triet.includes(p),
      trangSinh: VONG_TRANG_SINH[mod((p - goc) * thuan, 12)],
      daiHan: [soCuc + buocHan * 10, soCuc + buocHan * 10 + 9],
      tieuHanChi: mod(chi + chieuTieu * (p - tieuKhoi), 12),
      sao: [],
    };
  });
  for (const ten of Object.keys(SAO)) {
    const p = viTri[ten];
    if (p === undefined) continue;
    const s = { ten, ...SAO[ten] };
    if (DO_SANG[ten]) { s.sang = DO_SANG[ten][p]; }
    else if (DAC_DIA_PHU[ten]) s.sang = DAC_DIA_PHU[ten].includes(p) ? "Đ" : "H";
    const i = hoa.indexOf(ten);
    if (i >= 0) s.hoa = TEN_HOA[i];
    cung[p].sao.push(s);
  }

  const amDuongCung = menh % 2 === 0;
  return {
    vao, phai, duong, duongDung, gioDung: phutDung === null ? null : chuGio(phutDung), gio, tenGio: CHI[gio], am, thangAnSao: thang,
    canChi: { nam: tenCanChi(cc.nam), thang: tenCanChi(cc.thang), ngay: tenCanChi(cc.ngay), gio: tenCanChi(cc.gio) }, canNam: can, chiNam: chi,
    gioiTinh: nu ? "Nữ" : "Nam", amDuong: `${duongNien ? "Dương" : "Âm"} ${nu ? "nữ" : "nam"}`, thuan,
    amDuongThuanLy: amDuongCung === duongNien,
    banMenh, cuc: { so: soCuc, ten: tenCuc, hanh: napMenh.hanh }, menhCuc: quanHeHanh(banMenh.hanh, napMenh.hanh),
    menhChu: MENH_CHU[chi], thanChu: THAN_CHU[chi], menh, than, thanCu: cung[than].ten, viTri, tuHoa: hoa, cung, ghiChu,
  };
}

// ---- Đọc lá số ----
export const saoTai = (ls, p) => ls.cung[mod(p, 12)].sao;
export const chinhTinhTai = (ls, p) => saoTai(ls, p).filter((s) => s.nhom === "chinh");
export const cungTen = (ls, ten) => ls.cung.find((c) => c.ten === ten);
/** Bốn cung cùng nhìn về một cung: bản cung, xung chiếu, hai cung tam hợp. */
export const tamPhuong = (p) => ({ ban: mod(p, 12), xung: mod(p + 6, 12), hop: [mod(p + 4, 12), mod(p + 8, 12)] });
/** Cung nhị hợp (Tý Sửu, Dần Hợi, Mão Tuất, Thìn Dậu, Tỵ Thân, Ngọ Mùi). */
export const nhiHop = (p) => mod(1 - p, 12);

/** Vận của một năm âm. */
export function vanNam(ls, nam) {
  const can = mod(nam - 4, 10), chi = mod(nam - 4, 12);
  const tuoi = nam - ls.am.nam + 1;
  const dai = ls.cung.find((c) => tuoi >= c.daiHan[0] && tuoi <= c.daiHan[1]);
  const tieu = ls.cung.find((c) => c.tieuHanChi === chi);
  const loc = LOC_TON[can];
  const luu = {
    "Lưu Thái Tuế": chi, "Lưu Tang Môn": mod(chi + 2, 12), "Lưu Bạch Hổ": mod(chi + 8, 12),
    "Lưu Thiên Khốc": mod(6 - chi, 12), "Lưu Thiên Hư": mod(6 + chi, 12),
    "Lưu Lộc Tồn": loc, "Lưu Kình Dương": mod(loc + 1, 12), "Lưu Đà La": mod(loc - 1, 12), "Lưu Thiên Mã": thienMa(chi),
  };
  const hoa = tuHoa(can, ls.phai).map((s, i) => ({ hoa: `Lưu ${TEN_HOA[i]}`, sao: s, viTri: ls.viTri[s] }));
  const r = { nam, canChi: tenCanChi([can, chi]), can, chi, tuoi, luuThaiTue: chi, tieuHan: tieu.viTri, luu, hoa };
  if (tuoi >= 1 && dai) {
    r.daiHan = { viTri: dai.viTri, tu: dai.daiHan[0], den: dai.daiHan[1], namTu: ls.am.nam + dai.daiHan[0] - 1, namDen: ls.am.nam + dai.daiHan[1] - 1 };
    const canDai = CAN.indexOf(dai.can);
    r.hoaDaiHan = tuHoa(canDai, ls.phai).map((s, i) => ({ hoa: `${TEN_HOA[i]} đại hạn`, sao: s, viTri: ls.viTri[s] }));
    // Lưu niên đại hạn: năm đầu tại gốc, năm hai cung xung, năm ba lui (hoặc tiến) một, năm tư về cung xung, rồi mỗi năm một cung.
    const n = tuoi - dai.daiHan[0], xung = dai.viTri + 6;
    r.luuDaiHan = mod(n === 0 ? dai.viTri : n === 1 ? xung : xung + ls.thuan * (n - 3), 12);
  }
  // Nguyệt hạn: từ gốc kể là tháng Giêng đếm nghịch tới tháng sinh, từ đó kể giờ Tý đếm thuận tới giờ sinh là tháng Giêng của năm xem.
  const thangGieng = (goc) => mod(goc - (ls.thangAnSao - 1) + ls.gio, 12);
  r.thang = { theoTieuHan: thangGieng(tieu.viTri), theoThaiTue: thangGieng(chi) };
  return r;
}
