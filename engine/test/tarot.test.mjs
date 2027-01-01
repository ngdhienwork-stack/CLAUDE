import test from "node:test";
import assert from "node:assert/strict";
import { BO_BAI, TRAI_BAI, soNgauNhien, rutBai, timLa } from "../tarot.mjs";

test("bộ bài đủ 78 lá, không trùng mã, tên hay hình", () => {
  assert.equal(BO_BAI.length, 78);
  for (const khoa of ["ma", "ten", "viet", "hinh"]) assert.equal(new Set(BO_BAI.map((l) => l[khoa])).size, 78, `trùng ${khoa}`);
});

test("22 lá Ẩn Chính đánh số 0 tới 21 theo thứ tự Rider-Waite-Smith", () => {
  const chinh = BO_BAI.filter((l) => l.bo === "chinh");
  assert.deepEqual(chinh.map((l) => l.so), [...Array(22).keys()]);
  assert.equal(chinh[8].ten, "Strength");
  assert.equal(chinh[11].ten, "Justice");
});

test("mỗi chất của Ẩn Phụ có 14 lá từ Ace tới King", () => {
  for (const bo of ["gay", "coc", "kiem", "tien"]) {
    const la = BO_BAI.filter((l) => l.bo === bo);
    assert.deepEqual(la.map((l) => l.so), [...Array(14).keys()].map((i) => i + 1));
    assert.match(la[0].ten, /^Ace of /);
    assert.match(la[13].ten, /^King of /);
  }
});

test("rút bài không bao giờ ra lá trùng", () => {
  for (let i = 0; i < 200; i++) assert.equal(new Set(rutBai(78).map((r) => r.la.ma)).size, 78);
});

test("tắt lá ngược thì mọi lá đều xuôi", () => {
  assert.ok(rutBai(78, { nguoc: false }).every((r) => r.nguoc === false));
});

test("số lá rút phải từ 1 tới 78", () => {
  assert.throws(() => rutBai(0), /từ 1 tới 78/);
  assert.throws(() => rutBai(79), /từ 1 tới 78/);
});

test("số ngẫu nhiên trải đều, không lệch về đầu dải", () => {
  const dem = Array(78).fill(0), lan = 78000;
  for (let i = 0; i < lan; i++) dem[soNgauNhien(78)]++;
  const chi2 = dem.reduce((t, x) => t + (x - 1000) ** 2 / 1000, 0);
  assert.ok(chi2 < 140, `khi bình phương ${chi2.toFixed(1)} quá lớn cho 77 bậc tự do`);
});

test("mỗi lá đứng đầu xấp bài ngang nhau, xuôi ngược nửa nửa", () => {
  const dem = new Map(); let nguoc = 0; const lan = 39000;
  for (let i = 0; i < lan; i++) { const [r] = rutBai(1); dem.set(r.la.ma, (dem.get(r.la.ma) ?? 0) + 1); nguoc += r.nguoc; }
  assert.equal(dem.size, 78);
  assert.ok(Math.min(...dem.values()) > 380 && Math.max(...dem.values()) < 620);
  assert.ok(Math.abs(nguoc / lan - 0.5) < 0.02);
});

test("mỗi kiểu trải có tên, lúc nên dùng, và vị trí nào cũng có ý", () => {
  assert.ok(TRAI_BAI.length >= 8);
  for (const t of TRAI_BAI) {
    assert.ok(t.ma && t.ten && t.khi, t.ma);
    assert.ok(t.viTri.length >= 1 && t.viTri.every((v) => v.ten && v.y), t.ma);
    assert.ok(t.viTri.every((v) => Number.isFinite(v.x) && Number.isFinite(v.y0)), `${t.ma} thiếu chỗ đặt bài`);
  }
  assert.equal(TRAI_BAI.find((t) => t.ma === "celtic-cross").viTri.length, 10);
  assert.equal(TRAI_BAI.find((t) => t.ma === "muoi-hai-cung").viTri.length, 12);
});

test("tìm lá theo tên Anh, tên Việt hoặc mã, không phân biệt hoa thường và dấu", () => {
  assert.equal(timLa("the fool").so, 0);
  assert.equal(timLa("Ace of Cups").ma, "coc-01");
  assert.equal(timLa("coc-01").ten, "Ace of Cups");
  assert.equal(timLa("toa thap").ten, "The Tower");
  assert.equal(timLa("không có lá này"), undefined);
});
