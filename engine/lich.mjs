// Lịch pháp: dương lịch <-> âm lịch Việt Nam, can chi, giờ pháp định cũ, giờ mặt trời thật.
// Chỉ số dùng khắp bộ máy: can 0 = Giáp ... 9 = Quý; chi 0 = Tý ... 11 = Hợi.
// Điểm sóc và kinh độ mặt trời tính theo Jean Meeus, "Astronomical Algorithms";
// quy tắc dựng tháng âm và tháng nhuận theo cách Hồ Ngọc Đức công bố cho lịch Việt Nam.

export const CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
export const CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
export const mod = (a, n) => ((a % n) + n) % n;

const PI = Math.PI;
const sin = (d) => Math.sin((d * PI) / 180);
const cos = (d) => Math.cos((d * PI) / 180);

/** Số ngày Julius (nguyên) của một ngày dương; trước 15/10/1582 dùng lịch Julius. */
export function ngayJulius(ngay, thang, nam) {
  const a = Math.floor((14 - thang) / 12);
  const y = nam + 4800 - a;
  const m = thang + 12 * a - 3;
  const goc = ngay + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4);
  const jd = goc - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  return jd < 2299161 ? goc - 32083 : jd;
}

/** Ngày dương của một số ngày Julius. */
export function tuNgayJulius(jd) {
  let b = 0;
  let c = jd + 32082;
  if (jd > 2299160) {
    const a = jd + 32044;
    b = Math.floor((4 * a + 3) / 146097);
    c = a - Math.floor((b * 146097) / 4);
  }
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return {
    ngay: e - Math.floor((153 * m + 2) / 5) + 1,
    thang: m + 3 - 12 * Math.floor(m / 10),
    nam: b * 100 + d - 4800 + Math.floor(m / 10),
  };
}

/** Chênh lệch giữa giờ lực học và giờ quốc tế (giây), đa thức Espenak và Meeus. */
function deltaT(nam) {
  if (nam < 1800) return -20 + 32 * ((nam - 1820) / 100) ** 2;
  if (nam < 1860) {
    const t = nam - 1800;
    return 13.72 - 0.332447 * t + 0.0068612 * t ** 2 + 0.0041116 * t ** 3 - 0.00037436 * t ** 4
      + 0.0000121272 * t ** 5 - 0.0000001699 * t ** 6 + 0.000000000875 * t ** 7;
  }
  if (nam < 1900) {
    const t = nam - 1860;
    return 7.62 + 0.5737 * t - 0.251754 * t ** 2 + 0.01680668 * t ** 3 - 0.0004473624 * t ** 4 + t ** 5 / 233174;
  }
  if (nam < 1920) {
    const t = nam - 1900;
    return -2.79 + 1.494119 * t - 0.0598939 * t ** 2 + 0.0061966 * t ** 3 - 0.000197 * t ** 4;
  }
  if (nam < 1941) { const t = nam - 1920; return 21.2 + 0.84493 * t - 0.0761 * t ** 2 + 0.0020936 * t ** 3; }
  if (nam < 1961) { const t = nam - 1950; return 29.07 + 0.407 * t - t ** 2 / 233 + t ** 3 / 2547; }
  if (nam < 1986) { const t = nam - 1975; return 45.45 + 1.067 * t - t ** 2 / 260 - t ** 3 / 718; }
  if (nam < 2005) {
    const t = nam - 2000;
    return 63.86 + 0.3345 * t - 0.060374 * t ** 2 + 0.0017275 * t ** 3 + 0.000651814 * t ** 4 + 0.00002373599 * t ** 5;
  }
  if (nam < 2050) { const t = nam - 2000; return 62.92 + 0.32217 * t + 0.005589 * t ** 2; }
  return -20 + 32 * ((nam - 1820) / 100) ** 2 - 0.5628 * (2150 - nam);
}

/** Thời điểm sóc (trăng mới) thứ k kể từ ngày 1/1/1900, theo ngày Julius giờ quốc tế. */
export function diemSoc(k) {
  const n = k - 1237; // Meeus đếm từ sóc ngày 6/1/2000
  const T = n / 1236.85;
  const T2 = T * T, T3 = T2 * T, T4 = T3 * T;
  let jde = 2451550.09766 + 29.530588861 * n + 0.00015437 * T2 - 0.00000015 * T3 + 0.00000000073 * T4;
  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const M = 2.5534 + 29.1053567 * n - 0.0000014 * T2 - 0.00000011 * T3;
  const Mp = 201.5643 + 385.81693528 * n + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4;
  const F = 160.7108 + 390.67050284 * n - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4;
  const O = 124.7746 - 1.56375588 * n + 0.0020672 * T2 + 0.00000215 * T3;
  jde += -0.4072 * sin(Mp) + 0.17241 * E * sin(M) + 0.01608 * sin(2 * Mp) + 0.01039 * sin(2 * F)
    + 0.00739 * E * sin(Mp - M) - 0.00514 * E * sin(Mp + M) + 0.00208 * E * E * sin(2 * M)
    - 0.00111 * sin(Mp - 2 * F) - 0.00057 * sin(Mp + 2 * F) + 0.00056 * E * sin(2 * Mp + M)
    - 0.00042 * sin(3 * Mp) + 0.00042 * E * sin(M + 2 * F) + 0.00038 * E * sin(M - 2 * F)
    - 0.00024 * E * sin(2 * Mp - M) - 0.00017 * sin(O) - 0.00007 * sin(Mp + 2 * M)
    + 0.00004 * sin(2 * Mp - 2 * F) + 0.00004 * sin(3 * M) + 0.00003 * sin(Mp + M - 2 * F)
    + 0.00003 * sin(2 * Mp + 2 * F) - 0.00003 * sin(Mp + M + 2 * F) + 0.00003 * sin(Mp - M + 2 * F)
    - 0.00002 * sin(Mp - M - 2 * F) - 0.00002 * sin(3 * Mp + M) + 0.00002 * sin(4 * Mp);
  const hanhTinh = [
    [299.77 + 0.107408 * n - 0.009173 * T2, 325], [251.88 + 0.016321 * n, 165], [251.83 + 26.651886 * n, 164],
    [349.42 + 36.412478 * n, 126], [84.66 + 18.206239 * n, 110], [141.74 + 53.303771 * n, 62],
    [207.14 + 2.453732 * n, 60], [154.84 + 7.30686 * n, 56], [34.52 + 27.261239 * n, 47],
    [207.19 + 0.121824 * n, 42], [291.34 + 1.844379 * n, 40], [161.72 + 24.198154 * n, 37],
    [239.56 + 25.513099 * n, 35], [331.55 + 3.592518 * n, 23],
  ];
  for (const [goc, he] of hanhTinh) jde += he * 1e-6 * sin(goc);
  return jde - deltaT(2000 + n / 12.3685) / 86400;
}

/** Kinh độ biểu kiến của mặt trời (0 tới 360 độ) tại một thời điểm Julius giờ quốc tế. */
export function kinhDoMatTroi(jdUT) {
  const jde = jdUT + deltaT(2000 + (jdUT - 2451545) / 365.25) / 86400;
  const T = (jde - 2451545) / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sin(M) + (0.019993 - 0.000101 * T) * sin(2 * M) + 0.000289 * sin(3 * M);
  // Nhiễu loạn của Kim tinh, Mộc tinh, mặt trăng; các góc này đếm từ kỷ nguyên 1900.
  const t = (jde - 2415020) / 36525;
  const nhieu = 0.00134 * cos(153.23 + 22518.7541 * t) + 0.00154 * cos(216.57 + 45037.5082 * t)
    + 0.002 * cos(312.69 + 32964.3577 * t) + 0.00179 * sin(350.74 + 445267.1142 * t - 0.00144 * t * t)
    + 0.00178 * sin(231.19 + 20.2 * t);
  const O = 125.04 - 1934.136 * T;
  return mod(L0 + C + nhieu - 0.00569 - 0.00478 * sin(O), 360);
}

/** Ngày (số Julius nguyên, theo múi giờ) chứa điểm sóc thứ k. */
const ngaySoc = (k, muiGio) => Math.floor(diemSoc(k) + 0.5 + muiGio / 24);
/** Mặt trời ở khoảng 30 độ thứ mấy (0 tới 11) lúc 0 giờ ngày jd theo múi giờ. */
const khoangMatTroi = (jd, muiGio) => Math.floor(kinhDoMatTroi(jd - 0.5 - muiGio / 24) / 30);

/** Ngày đầu tháng 11 âm (tháng chứa Đông chí) của năm dương. */
function thangMuoiMot(nam, muiGio) {
  const k = Math.floor((ngayJulius(31, 12, nam) - 2415021) / 29.530588853);
  const nm = ngaySoc(k, muiGio);
  return khoangMatTroi(nm, muiGio) >= 9 ? ngaySoc(k - 1, muiGio) : nm;
}

/** Tháng thứ mấy kể từ tháng 11 là tháng nhuận (tháng đầu tiên không chứa trung khí). */
function viTriThangNhuan(a11, muiGio) {
  const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let i = 1;
  let cung = khoangMatTroi(ngaySoc(k + i, muiGio), muiGio);
  let truoc;
  do {
    truoc = cung;
    i++;
    cung = khoangMatTroi(ngaySoc(k + i, muiGio), muiGio);
  } while (cung !== truoc && i < 14);
  return i - 1;
}

/** Đổi dương sang âm. muiGio 7 cho lịch Việt Nam, 8 cho lịch Trung Quốc. */
export function duongSangAm(ngay, thang, nam, muiGio = 7) {
  const jd = ngayJulius(ngay, thang, nam);
  let k = Math.floor((jd - 2415021.076998695) / 29.530588853) + 1;
  while (ngaySoc(k, muiGio) > jd) k--;
  const dau = ngaySoc(k, muiGio);
  let a11 = thangMuoiMot(nam, muiGio);
  let b11 = a11;
  let namAm;
  if (a11 >= dau) { namAm = nam; a11 = thangMuoiMot(nam - 1, muiGio); }
  else { namAm = nam + 1; b11 = thangMuoiMot(nam + 1, muiGio); }
  const cach = Math.floor((dau - a11) / 29);
  let nhuan = false;
  let thangAm = cach + 11;
  if (b11 - a11 > 365) {
    const vt = viTriThangNhuan(a11, muiGio);
    if (cach >= vt) { thangAm = cach + 10; nhuan = cach === vt; }
  }
  if (thangAm > 12) thangAm -= 12;
  if (thangAm >= 11 && cach < 4) namAm -= 1;
  return { ngay: jd - dau + 1, thang: thangAm, nam: namAm, nhuan };
}

/** Đổi âm sang dương; ném lỗi khi ngày âm không tồn tại. */
export function amSangDuong(ngay, thang, nam, nhuan = false, muiGio = 7) {
  const lui = thang < 11 ? 1 : 0;
  const a11 = thangMuoiMot(nam - lui, muiGio);
  const b11 = thangMuoiMot(nam - lui + 1, muiGio);
  const k = Math.floor(0.5 + (a11 - 2415021.076998695) / 29.530588853);
  let off = mod(thang - 11, 12);
  if (b11 - a11 > 365) {
    const vt = viTriThangNhuan(a11, muiGio);
    const thangNhuan = mod(vt - 2, 12) || 12;
    if (nhuan && thang !== thangNhuan) throw new Error(`Năm ${nam} không có tháng ${thang} nhuận`);
    if (nhuan || off >= vt) off += 1;
  } else if (nhuan) throw new Error(`Năm ${nam} không có tháng ${thang} nhuận`);
  const d = tuNgayJulius(ngaySoc(k + off, muiGio) + ngay - 1);
  const lai = duongSangAm(d.ngay, d.thang, d.nam, muiGio);
  if (lai.ngay !== ngay || lai.thang !== thang || lai.nam !== nam || lai.nhuan !== nhuan) {
    throw new Error(`Ngày âm ${ngay}/${thang}${nhuan ? " nhuận" : ""}/${nam} không tồn tại`);
  }
  return d;
}

/** Can chi (dạng chỉ số) của năm, tháng, ngày, giờ. Tháng tính theo tháng âm, không theo tiết khí. */
export function canChi(am, jd, gioChi) {
  const canNam = mod(am.nam - 4, 10), chiNam = mod(am.nam - 4, 12);
  const canNgay = mod(jd + 9, 10), chiNgay = mod(jd + 1, 12);
  return {
    nam: [canNam, chiNam],
    thang: [mod(canNam * 2 + 1 + am.thang, 10), mod(am.thang + 1, 12)],
    ngay: [canNgay, chiNgay],
    gio: [mod(canNgay * 2 + gioChi, 10), gioChi],
  };
}
export const tenCanChi = ([c, h]) => `${CAN[c]} ${CHI[h]}`;

/** Chi của giờ (0 = Tý) từ số phút trong ngày: 23:00 tới 0:59 là Tý, 1:00 tới 2:59 là Sửu... */
export const gioChiTuPhut = (phut) => Math.floor(mod(phut + 60, 1440) / 120);

// Giờ pháp định từng dùng ở Việt Nam (số giờ sớm hơn giờ quốc tế).
// Miền Nam theo cơ sở dữ liệu múi giờ IANA, vùng Asia/Ho_Chi_Minh. Miền Bắc 1947-1955 tùy vùng do
// bên nào kiểm soát: đô thị Pháp giữ dùng +8, vùng Việt Minh dùng +7, nên phải hỏi thêm gia đình.
const MOC_NAM = [
  [[1911, 5, 1], 7], [[1943, 1, 1], 8], [[1945, 3, 15], 9], [[1945, 9, 2], 7], [[1947, 4, 1], 8],
  [[1955, 7, 1], 7], [[1960, 1, 1], 8], [[1975, 6, 13], 7],
];
const MOC_BAC = [
  [[1911, 5, 1], 7], [[1943, 1, 1], 8], [[1945, 3, 15], 9], [[1945, 9, 2], 7], [[1947, 4, 1], 8], [[1954, 10, 1], 7],
];

/** Múi giờ pháp định tại Việt Nam vào một ngày dương. mien là "bac" hoặc "nam". */
export function muiGioVietNam(ngay, thang, nam, mien) {
  const jd = ngayJulius(ngay, thang, nam);
  let r = 7;
  for (const [[y, m, d], tz] of mien === "nam" ? MOC_NAM : MOC_BAC) if (jd >= ngayJulius(d, m, y)) r = tz;
  return r;
}

/**
 * Múi giờ mà lịch âm lưu hành ở Việt Nam dùng để tính ngày trăng mới, vào một ngày dương.
 * Trước 1968 theo lịch Trung Quốc (trước 1929 là giờ địa phương Bắc Kinh, sau đó là +8). Miền Bắc dùng
 * +7 từ 1/1/1968 theo Quyết định 121-CP; miền Nam giữ lịch cũ tới 1975, nên Tết 1968 và 1969 hai miền lệch ngày.
 * Đã so với bảng lịch công bố: 1929-1967 khớp hết, 1968-2099 lệch đúng một tháng (4/2054, trăng mới sát nửa đêm).
 */
export function muiGioLichAm(ngay, thang, nam, mien) {
  const jd = ngayJulius(ngay, thang, nam);
  if (jd < ngayJulius(1, 1, 1929)) return (116 + 25 / 60) / 15;
  if (jd < ngayJulius(1, 1, 1968)) return 8;
  return mien === "nam" && jd < ngayJulius(13, 6, 1975) ? 8 : 7;
}

/** Phương trình thời gian (phút): giờ mặt trời thật trừ giờ mặt trời trung bình. */
export function phuongTrinhThoiGian(ngay, thang, nam) {
  const T = (ngayJulius(ngay, thang, nam) - 2451545) / 36525;
  const y = Math.tan(((23.4393 - 0.013 * T) * PI) / 360) ** 2;
  const L0 = 280.46646 + 36000.76983 * T, M = 357.52911 + 35999.05029 * T, e = 0.016708634;
  const E = y * sin(2 * L0) - 2 * e * sin(M) + 4 * e * y * sin(M) * cos(2 * L0) - 0.5 * y * y * sin(4 * L0) - 1.25 * e * e * sin(2 * M);
  return ((E * 180) / PI) * 4;
}

/** Số phút cộng vào giờ đồng hồ (múi muiGio) để ra giờ mặt trời thật tại kinh độ kinhDo. */
export const lechGioMatTroi = (kinhDo, muiGio, d) => (kinhDo - muiGio * 15) * 4 + phuongTrinhThoiGian(d.ngay, d.thang, d.nam);
