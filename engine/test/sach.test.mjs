import test from "node:test";
import assert from "node:assert/strict";
import { neo, tachMuc, docNhan, mdSangHtml } from "../sach.mjs";

test("neo bỏ dấu tiếng Việt, chỉ còn chữ thường, số và gạch nối", () => {
  assert.equal(neo("Tử Vi và Thiên Phủ"), "tu-vi-va-thien-phu");
  assert.equal(neo("Đà La (hãm)"), "da-la-ham");
  assert.equal(neo("12 cung: cách đọc?"), "12-cung-cach-doc");
});

const MAU = `# Chính tinh

Mở đầu chương.

## Tử Vi

Ông vua.

### Ở mười hai cung

- **Mệnh:** người đứng đầu.
- **Phu Thê:** lấy vợ chồng có chủ kiến.

## Thiên Cơ

Quân sư.
`;

test("tách chương thành cây mục theo cấp tiêu đề", () => {
  const c = tachMuc(MAU);
  assert.equal(c.ten, "Chính tinh");
  assert.equal(c.than.trim(), "Mở đầu chương.");
  assert.deepEqual(c.con.map((m) => m.ten), ["Tử Vi", "Thiên Cơ"]);
  assert.equal(c.con[0].than.trim(), "Ông vua.");
  assert.equal(c.con[0].con[0].ten, "Ở mười hai cung");
  assert.equal(c.con[1].neo, "thien-co");
});

test("dấu thăng trong khối mã không phải tiêu đề", () => {
  const c = tachMuc("# A\n\n```\n## không phải mục\n```\n\n## B\n");
  assert.deepEqual(c.con.map((m) => m.ten), ["B"]);
});

test("đọc gạch đầu dòng có nhãn thành bảng tra, kể cả khi dòng bị ngắt", () => {
  const o = docNhan("- **Mệnh:** người đứng đầu.\n- **Phu Thê**: có chủ kiến,\n  thích quyết.\n\nĐoạn khác.");
  assert.deepEqual(o, { "Mệnh": "người đứng đầu.", "Phu Thê": "có chủ kiến, thích quyết." });
});

test("đổi chữ đậm, nghiêng, mã và liên kết; ký tự lạ được vô hiệu", () => {
  assert.equal(mdSangHtml("Chữ **đậm**, *nghiêng*, `ma` và a < b & c."), "<p>Chữ <strong>đậm</strong>, <em>nghiêng</em>, <code>ma</code> và a &lt; b &amp; c.</p>");
  assert.equal(mdSangHtml("[Nguồn](https://example.com/a?b=1&c=2)"), '<p><a href="https://example.com/a?b=1&amp;c=2">Nguồn</a></p>');
  assert.equal(mdSangHtml("[x](javascript:alert(1))"), "<p>x</p>");
  assert.ok(!mdSangHtml("<img src=x onerror=alert(1)>").includes("<img"));
});

test("đổi danh sách, danh sách số, trích dẫn và vạch ngang", () => {
  assert.equal(mdSangHtml("- một\n- hai"), "<ul><li>một</li><li>hai</li></ul>");
  assert.equal(mdSangHtml("1. một\n2. hai"), "<ol><li>một</li><li>hai</li></ol>");
  assert.equal(mdSangHtml("3. ba\n4. bốn"), '<ol start="3"><li>ba</li><li>bốn</li></ol>');
  assert.equal(mdSangHtml("> câu phú\n> dòng hai"), "<blockquote><p>câu phú<br>dòng hai</p></blockquote>");
  assert.equal(mdSangHtml("trước\n\n---\n\nsau"), "<p>trước</p><hr><p>sau</p>");
});

test("danh sách lồng một cấp", () => {
  assert.equal(mdSangHtml("- cha\n  - con 1\n  - con 2\n- chú"), "<ul><li>cha<ul><li>con 1</li><li>con 2</li></ul></li><li>chú</li></ul>");
});

test("đổi bảng, mỗi ô mang nhãn cột để xếp dọc trên điện thoại", () => {
  const h = mdSangHtml("| Can | Lộc |\n|---|---|\n| Giáp | Liêm Trinh |");
  assert.equal(h, '<div class="bang"><table><thead><tr><th>Can</th><th>Lộc</th></tr></thead><tbody><tr><td data-l="Can">Giáp</td><td data-l="Lộc">Liêm Trinh</td></tr></tbody></table></div>');
});

test("tiêu đề có neo để nhảy tới, khối mã giữ nguyên", () => {
  assert.equal(mdSangHtml("## Tử Vi"), '<h2 id="tu-vi">Tử Vi</h2>');
  assert.equal(mdSangHtml("```\na < b\n  c\n```"), "<pre><code>a &lt; b\n  c</code></pre>");
});

test("hai tiêu đề trùng tên vẫn có neo khác nhau", () => {
  const h = mdSangHtml("## A\n\n## A");
  assert.match(h, /id="a"/);
  assert.match(h, /id="a-2"/);
});
