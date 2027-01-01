// Đọc các chương sách viết bằng Markdown: tách mục để tra cứu và đổi sang HTML để hiện trên trang.
// Chỉ nhận phần Markdown mà sách dùng: tiêu đề, đoạn, danh sách (lồng một cấp), bảng, trích dẫn, khối mã, vạch ngang.

/** Tên bỏ dấu dùng làm neo và khóa tìm kiếm. */
export const neo = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Tách một chương thành cây { cap, ten, neo, than, con }. */
export function tachMuc(md) {
  const goc = { cap: 0, ten: "", neo: "", than: "", con: [] };
  const ngan = [goc];
  let trongMa = false;
  for (const dong of md.split("\n")) {
    if (dong.startsWith("```")) trongMa = !trongMa;
    const m = !trongMa && dong.match(/^(#{1,4}) +(.+?) *$/);
    if (!m) { ngan.at(-1).than += dong + "\n"; continue; }
    const muc = { cap: m[1].length, ten: m[2], neo: neo(m[2]), than: "", con: [] };
    while (ngan.length > 1 && ngan.at(-1).cap >= muc.cap) ngan.pop();
    ngan.at(-1).con.push(muc);
    ngan.push(muc);
  }
  return goc.con.length === 1 && goc.con[0].cap === 1 ? goc.con[0] : goc;
}

/** Đọc các dòng "- **Nhãn:** nội dung" thành { nhãn: nội dung }. Dòng thụt vào là phần nối tiếp. */
export function docNhan(md) {
  const ra = {};
  let nhan = null;
  for (const dong of md.split("\n")) {
    const m = dong.match(/^- \*\*(.+?):?\*\*:? *(.*)$/);
    if (m) { nhan = m[1]; ra[nhan] = m[2].trim(); }
    else if (nhan && /^ {2,}\S/.test(dong)) ra[nhan] += " " + dong.trim();
    else nhan = null;
  }
  return ra;
}

const thoat = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Chữ trong một dòng: mã, liên kết, đậm, nghiêng. */
export function chuSangHtml(s) {
  const giu = [];
  const cat = (h) => `\u0000${giu.push(h) - 1}\u0000`;
  const ra = thoat(s)
    .replace(/`([^`]+)`/g, (_, t) => cat(`<code>${t}</code>`))
    .replace(/\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/g, (_, t, u) => (/^(https:\/\/|#)/.test(u) ? `${cat(`<a href="${u}">`)}${t}${cat("</a>")}` : t))
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*\s](?:[^*]*[^*\s])?)\*/g, "<em>$1</em>");
  return ra.replace(/\u0000(\d+)\u0000/g, (_, i) => giu[+i]);
}

const MUC = /^( *)(?:[-*]|(\d+)\.) +(.*)$/;

function danhSach(dong) {
  const so = dong[0].match(MUC)[2];
  const muc = [];
  for (const d of dong) {
    const m = d.match(MUC);
    if (m && m[1].length < 2) muc.push({ chu: m[3], con: [] });
    else if (m) muc.at(-1).con.push(d.replace(/^ {2,3}/, ""));
    else if (muc.at(-1).con.length) muc.at(-1).con.push(d.replace(/^ {2,3}/, ""));
    else muc.at(-1).chu += " " + d.trim();
  }
  const the = so === undefined ? "ul" : "ol";
  const dau = so === undefined || so === "1" ? "" : ` start="${so}"`;
  return `<${the}${dau}>${muc.map((m) => `<li>${chuSangHtml(m.chu)}${m.con.length ? danhSach(m.con) : ""}</li>`).join("")}</${the}>`;
}

function bang(dong) {
  const o = (d) => d.trim().replace(/^\||\|$/g, "").split("|").map((x) => x.trim());
  const cot = o(dong[0]);
  const hang = dong.slice(2).map(o);
  return `<div class="bang"><table><thead><tr>${cot.map((c) => `<th>${chuSangHtml(c)}</th>`).join("")}</tr></thead><tbody>${hang.map((h) =>
    `<tr>${h.map((x, i) => `<td data-l="${thoat((cot[i] ?? "").replace(/\*/g, ""))}">${chuSangHtml(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}

/** Đổi Markdown sang HTML. Mọi ký tự đặc biệt đều được vô hiệu, liên kết chỉ nhận https và neo trong trang. */
export function mdSangHtml(md, daDung = new Map()) {
  const dong = md.replace(/\r/g, "").split("\n");
  const ra = [];
  const gom = (i, dk) => { let j = i; while (j < dong.length && dk(dong[j])) j++; return j; };
  for (let i = 0; i < dong.length;) {
    const d = dong[i];
    if (!d.trim()) { i++; continue; }
    if (d.startsWith("```")) {
      const j = gom(i + 1, (x) => !x.startsWith("```"));
      ra.push(`<pre><code>${thoat(dong.slice(i + 1, j).join("\n"))}</code></pre>`); i = j + 1; continue;
    }
    const t = d.match(/^(#{1,4}) +(.+?) *$/);
    if (t) {
      const goc = neo(t[2]), lan = (daDung.get(goc) ?? 0) + 1; daDung.set(goc, lan);
      ra.push(`<h${t[1].length} id="${lan > 1 ? `${goc}-${lan}` : goc}">${chuSangHtml(t[2])}</h${t[1].length}>`); i++; continue;
    }
    if (/^---+ *$/.test(d)) { ra.push("<hr>"); i++; continue; }
    if (d.startsWith(">")) {
      const j = gom(i, (x) => x.startsWith(">"));
      const doan = dong.slice(i, j).map((x) => x.replace(/^> ?/, "")).join("\n").split(/\n\s*\n/);
      ra.push(`<blockquote>${doan.map((p) => `<p>${p.split("\n").map(chuSangHtml).join("<br>")}</p>`).join("")}</blockquote>`); i = j; continue;
    }
    if (d.trim().startsWith("|") && /^\|?[\s:|-]+\|[\s:|-]*$/.test(dong[i + 1] ?? "")) {
      const j = gom(i, (x) => x.trim().startsWith("|"));
      ra.push(bang(dong.slice(i, j))); i = j; continue;
    }
    if (MUC.test(d)) {
      const j = gom(i, (x) => x.trim() && (MUC.test(x) || /^ {2,}\S/.test(x)));
      ra.push(danhSach(dong.slice(i, j))); i = j; continue;
    }
    const j = gom(i, (x) => x.trim() && !/^(#{1,4} |>|```|---+ *$)/.test(x) && !MUC.test(x) && !x.trim().startsWith("|"));
    ra.push(`<p>${chuSangHtml(dong.slice(i, Math.max(j, i + 1)).map((x) => x.trim()).join(" "))}</p>`); i = Math.max(j, i + 1);
  }
  return ra.join("");
}
