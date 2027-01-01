import test from "node:test";
import assert from "node:assert/strict";
import { lapLaSo, TEN_CUNG, chinhTinhTai, cungTen } from "../tuvi.mjs";
import { CHU_DE, moTaLaSo, trichKho, khoaCap, namAmCua } from "../luan.mjs";

const A = lapLaSo({ ngay: 19, thang: 9, nam: 1990, gio: 20, gioiTinh: "nam" });

test("bản tả lá số nêu đủ 12 cung theo thứ tự từ Mệnh, và đủ 14 chính tinh", () => {
  const s = moTaLaSo(A);
  const cho = TEN_CUNG.map((t) => s.indexOf(`\n- ${t} `));
  assert.ok(cho.every((x) => x > 0), "thiếu cung");
  assert.deepEqual([...cho].sort((a, b) => a - b), cho);
  for (const t of ["Tử Vi", "Thiên Cơ", "Thái Dương", "Vũ Khúc", "Thiên Đồng", "Liêm Trinh", "Thiên Phủ", "Thái Âm", "Tham Lang", "Cự Môn", "Thiên Tướng", "Thiên Lương", "Thất Sát", "Phá Quân"]) assert.ok(s.includes(t), t);
});

test("bản tả nêu sáng tối, Tứ Hóa, Tuần Triệt và chỗ Thân cư", () => {
  const s = moTaLaSo(A);
  assert.match(s, /Thái Âm \(miếu, Hóa Kỵ\)/);
  assert.match(s, /- Mệnh [^\n]*Tuần/);
  assert.match(s, /- Tật Ách [^\n]*Triệt/);
  assert.match(s, /Thân cư Tài Bạch/);
  assert.match(s, /Thổ Ngũ Cục/);
});

test("bản tả có vận năm khi được hỏi năm", () => {
  assert.doesNotMatch(moTaLaSo(A), /2026/);
  const s = moTaLaSo(A, { nam: 2026 });
  assert.match(s, /Năm 2026 \(Bính Ngọ\), 37 tuổi mụ/);
  assert.match(s, /Đại hạn 35-44 \(2024-2033\) ở cung Điền Trạch/);
});

test("bản tả không lộ tên người khi không được đưa tên", () => {
  assert.doesNotMatch(moTaLaSo(A), /undefined|null|NaN|\[object/);
});

test("mỗi chủ đề chỉ nhắc tới cung có thật", () => {
  for (const [ma, c] of Object.entries(CHU_DE)) {
    assert.ok(c.ten && c.cung.length, ma);
    for (const t of c.cung) assert.ok(TEN_CUNG.includes(t), `${ma}: ${t}`);
  }
});

const sao = (ten) => ({ tom: `tom ${ten}`, muc: { "Tính người": `nguoi ${ten}` }, cung: Object.fromEntries(TEN_CUNG.map((c) => [c, `${ten} o ${c}`])) });
const KHO = {
  sao: Object.fromEntries(["Tử Vi", "Thiên Cơ", "Thái Dương", "Vũ Khúc", "Thiên Đồng", "Liêm Trinh", "Thiên Phủ", "Thái Âm", "Tham Lang", "Cự Môn", "Thiên Tướng", "Thiên Lương", "Thất Sát", "Phá Quân", "Địa Kiếp", "Kình Dương", "Hồng Loan", "Hóa Kỵ"].map((t) => [t, sao(t)])),
  cap: { [khoaCap(["Vũ Khúc", "Thiên Tướng"])]: { ten: "Vũ Khúc và Thiên Tướng", noi: "cap Vu Tuong" } },
  cung: { "Phu Thê": { tom: "tom Phu The", muc: {} } },
  cach: {},
};

test("khóa cặp sao không phụ thuộc thứ tự", () => {
  assert.equal(khoaCap(["Vũ Khúc", "Thiên Tướng"]), khoaCap(["Thiên Tướng", "Vũ Khúc"]));
});

test("hỏi tình duyên thì trích đoạn cung Phu Thê và các sao đóng ở đó", () => {
  const t = trichKho(KHO, A, { chuDe: "tinh-duyen" }).map((x) => x.noi).join("\n");
  assert.match(t, /tom Phu The/);
  assert.match(t, /Hồng Loan o Phu Thê/);
  assert.match(t, /Địa Kiếp o Phu Thê/);
});

test("cung vô chính diệu thì mượn chính tinh cung xung chiếu và nói rõ là mượn", () => {
  assert.equal(chinhTinhTai(A, cungTen(A, "Phu Thê").viTri).length, 0);
  const x = trichKho(KHO, A, { chuDe: "tinh-duyen" }).find((d) => /Thái Dương/.test(d.ten));
  assert.ok(x, "thiếu sao mượn");
  assert.match(x.ten, /chiếu từ/);
});

test("hai chính tinh đồng cung thì trích cả đoạn viết về cặp", () => {
  const t = trichKho(KHO, A, { chuDe: "gia-dao" }).map((x) => x.noi).join("\n");
  assert.match(t, /cap Vu Tuong/);
});

test("không trích hai lần cùng một đoạn", () => {
  for (const chuDe of Object.keys(CHU_DE)) { const ten = trichKho(KHO, A, { chuDe, nam: 2026 }).map((x) => x.ten); assert.equal(new Set(ten).size, ten.length, chuDe); }
});

test("chủ đề lạ thì báo lỗi rõ", () => {
  assert.throws(() => trichKho(KHO, A, { chuDe: "xo-so" }), /Không có chủ đề/);
});

test("năm âm của một ngày dương đổi ở mùng 1 Tết chứ không phải 1/1 dương", () => {
  assert.equal(namAmCua(new Date(2027, 0, 1)), 2026);
  assert.equal(namAmCua(new Date(2027, 1, 5)), 2026);
  assert.equal(namAmCua(new Date(2027, 1, 6)), 2027);
});
