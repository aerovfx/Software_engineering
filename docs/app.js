const app = document.querySelector("#app");
const toast = document.querySelector("#toast");
const store = {
  get(key, fallback = null) {
    try { return JSON.parse(localStorage.getItem(`sehub:${key}`)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) { localStorage.setItem(`sehub:${key}`, JSON.stringify(value)); }
};

const escapeHtml = (value = "") => String(value).replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]);
const notify = (message) => { toast.textContent = message; toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 2400); };
const completed = () => store.get("completed", []);
const isDone = (courseId, lessonId) => completed().includes(`${courseId}:${lessonId}`);
const persistRecord = (key, record) => { const records = store.get(key, []); records.unshift(record); store.set(key, records); return records; };

let catalog = { courses: [] };
try {
  const response = await fetch("content/catalog.json");
  if (!response.ok) throw new Error("Không tìm thấy catalog");
  catalog = await response.json();
} catch (error) {
  app.innerHTML = `<section class="shell"><div class="card empty"><h1>Chưa có dữ liệu khóa học</h1><p>Hãy chạy <code>npm run build</code> trước khi mở website.</p></div></section>`;
}

function markdown(source, sourcePath = "") {
  const stash = [];
  const base = sourcePath.split("/").slice(0, -1).join("/");
  const resolveLink = (target) => /^(?:[a-z]+:|#|\/)/i.test(target) ? target : `${base}/${target}`;
  let text = source.replace(/<!--[\s\S]*?-->/g, "").replace(/```([^\n]*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const token = `@@BLOCK${stash.length}@@`;
    stash.push(`<pre><code class="language-${escapeHtml(lang.trim())}">${escapeHtml(code.trimEnd())}</code></pre>`);
    return token;
  });
  text = escapeHtml(text)
    .replace(/^###### (.+)$/gm, "<h6>$1</h6>")
    .replace(/^##### (.+)$/gm, "<h5>$1</h5>")
    .replace(/^#### (.+)$/gm, "<h4>$1</h4>")
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/^## (.+)$/gm, "<h2>$1</h2>")
    .replace(/^# (.+)$/gm, "<h1>$1</h1>")
    .replace(/^&gt; (.+)$/gm, "<blockquote>$1</blockquote>")
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, target) => `<img alt="${alt}" src="${resolveLink(target)}">`)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, target) => `<a href="${resolveLink(target)}" target="_blank" rel="noopener">${label}</a>`)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/^[-*] (.+(?:\n[-*] .+)*)/gm, (list) => `<ul>${list.split("\n").map((line) => `<li>${line.slice(2)}</li>`).join("")}</ul>`)
    .replace(/^\d+\. (.+(?:\n\d+\. .+)*)/gm, (list) => `<ol>${list.split("\n").map((line) => `<li>${line.replace(/^\d+\. /, "")}</li>`).join("")}</ol>`)
    .split(/\n{2,}/)
    .map((part) => /^<(h\d|ul|ol|pre|blockquote)/.test(part) || /^@@BLOCK/.test(part) ? part : `<p>${part.replace(/\n/g, "<br>")}</p>`)
    .join("\n");
  stash.forEach((block, index) => { text = text.replace(`<p>@@BLOCK${index}@@</p>`, block).replace(`@@BLOCK${index}@@`, block); });
  return text;
}

function home() {
  const lessonCount = catalog.courses.reduce((sum, course) => sum + course.lessons.length, 0);
  const doneCount = completed().length;
  app.innerHTML = `<div class="shell">
    <section class="hero">
      <img class="hero-media" src="https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/hero%20sections/animated%20%2864%29.webp" alt="" aria-hidden="true">
      <div class="hero-content">
        <span class="eyebrow">Học bằng thực hành</span>
        <h1>Xây nền tảng.<br>Ship sản phẩm.</h1>
        <p>Lộ trình Software Engineering được kết xuất trực tiếp từ Markdown, có theo dõi tiến độ và vòng phản hồi rõ ràng.</p>
        <div class="stats"><div class="stat"><strong>${catalog.courses.length}</strong><span>khóa học</span></div><div class="stat"><strong>${lessonCount}</strong><span>bài học</span></div><div class="stat"><strong>${doneCount}</strong><span>bài đã hoàn thành</span></div></div>
      </div>
    </section>
    <div class="section-head"><div><h2>Chọn lộ trình</h2><p>Tiếp tục từ đúng nơi bạn đã dừng.</p></div><input id="course-search" class="search" type="search" placeholder="Tìm khóa học…" aria-label="Tìm khóa học"></div>
    <section id="course-grid" class="course-grid">${courseCards(catalog.courses)}</section>
  </div>`;
  document.querySelector("#course-search").addEventListener("input", (event) => {
    const query = event.target.value.trim().toLocaleLowerCase("vi");
    document.querySelector("#course-grid").innerHTML = courseCards(catalog.courses.filter((course) => `${course.title} ${course.track}`.toLocaleLowerCase("vi").includes(query)));
  });
}

function courseCards(courses) {
  if (!courses.length) return `<div class="card empty">Không tìm thấy khóa học phù hợp.</div>`;
  return courses.map((course) => {
    const done = course.lessons.filter((lesson) => isDone(course.id, lesson.id)).length;
    const percent = Math.round(done / course.lessons.length * 100);
    return `<a class="card course-card" href="#/course/${course.id}/${course.lessons[0].id}"><span class="pill">${escapeHtml(course.track)}</span><h3>${escapeHtml(course.title)}</h3><p>${course.lessons.length} tuần · học theo nhịp độ cá nhân</p><div class="progress-track"><i style="width:${percent}%"></i></div><span class="progress-label">${percent}% hoàn thành</span></a>`;
  }).join("");
}

async function lesson(courseId, lessonId) {
  const course = catalog.courses.find((item) => item.id === courseId);
  if (!course) return notFound();
  const index = Math.max(0, course.lessons.findIndex((item) => item.id === lessonId));
  const current = course.lessons[index];
  app.innerHTML = `<section class="shell"><a class="crumb" href="#/">← Tất cả khóa học</a><div class="course-layout"><aside class="card lesson-nav"><h2>${escapeHtml(course.title)}</h2>${course.lessons.map((item) => `<a class="lesson-link ${item.id === current.id ? "active" : ""} ${isDone(course.id, item.id) ? "done" : ""}" href="#/course/${course.id}/${item.id}">${escapeHtml(item.title)}</a>`).join("")}</aside><article class="card lesson-content"><div class="loading"><span class="spinner"></span>Đang mở bài học…</div></article></div></section>`;
  try {
    const response = await fetch(current.path);
    if (!response.ok) throw new Error("Không tải được bài học");
    const source = await response.text();
    const previous = course.lessons[index - 1];
    const next = course.lessons[index + 1];
    document.querySelector(".lesson-content").innerHTML = `<div class="markdown">${markdown(source, current.path)}</div><div class="lesson-actions">${previous ? `<a class="button secondary" href="#/course/${course.id}/${previous.id}">← Bài trước</a>` : "<span></span>"}<button id="complete-lesson" class="button">${isDone(course.id, current.id) ? "✓ Đã hoàn thành" : "Đánh dấu hoàn thành"}</button>${next ? `<a class="button secondary" href="#/course/${course.id}/${next.id}">Bài sau →</a>` : `<a class="button secondary" href="#/survey">Khảo sát →</a>`}</div>`;
    document.querySelector("#complete-lesson").addEventListener("click", () => {
      const key = `${course.id}:${current.id}`;
      const values = completed();
      store.set("completed", values.includes(key) ? values.filter((item) => item !== key) : [...values, key]);
      lesson(course.id, current.id);
      notify(values.includes(key) ? "Đã bỏ trạng thái hoàn thành" : "Đã lưu tiến độ");
    });
  } catch (error) {
    document.querySelector(".lesson-content").innerHTML = `<div class="empty"><h2>Không mở được bài học</h2><p>${escapeHtml(error.message)}</p></div>`;
  }
}

function survey() {
  formPage("Khảo sát khóa học", "Phản hồi giúp nội dung tốt hơn ở lần học tiếp theo.", `<form id="survey-form" class="card form-card"><div class="form-grid">
    ${courseSelect("Khóa học", "course", true)}
    <label>Mức độ hài lòng<select name="satisfaction" required><option value="">Chọn mức</option><option value="5">5 — Rất hài lòng</option><option value="4">4 — Hài lòng</option><option value="3">3 — Bình thường</option><option value="2">2 — Chưa hài lòng</option><option value="1">1 — Không hài lòng</option></select></label>
    <label class="full">Điều hữu ích nhất<textarea name="helpful" required placeholder="Nội dung, bài tập hoặc cách trình bày…"></textarea></label>
    <label class="full">Đề xuất cải thiện<textarea name="improve" required placeholder="Bạn muốn thay đổi điều gì?"></textarea></label>
    <label class="full"><span><input name="anonymous" type="checkbox" style="width:auto"> Gửi ẩn danh khi xuất dữ liệu</span></label>
  </div><button class="button" type="submit">Lưu phản hồi</button></form>${savedList("surveys", "Phản hồi đã lưu")}`);
  bindForm("survey-form", "surveys", (data) => ({ ...data, createdAt: new Date().toISOString() }), survey);
}

const rubricRows = (prefix = "") => [
  ["correctness", "Tính đúng đắn", "Đáp ứng yêu cầu và xử lý trường hợp biên."],
  ["quality", "Chất lượng kỹ thuật", "Code rõ ràng, có cấu trúc và kiểm thử."],
  ["explanation", "Giải thích", "Lập luận, tài liệu và quyết định dễ hiểu."],
  ["delivery", "Mức độ hoàn thiện", "Sản phẩm chạy được và dễ đánh giá."]
].map(([key, title, hint]) => `<div class="rubric-row"><div><strong>${title}</strong><p>${hint}</p></div><label>Điểm / 10<input type="number" name="${prefix}${key}" min="0" max="10" step="0.5" required></label></div>`).join("");

function peerReview() {
  formPage("Đánh giá đồng đẳng", "Chấm theo rubric, đưa bằng chứng cụ thể và một hướng cải thiện.", `<form id="peer-form" class="card form-card"><div class="form-grid">${courseSelect("Khóa học", "course", true)}<label>Tên người đánh giá<input name="reviewer" required></label><label>Tên bài làm / học viên<input name="submission" required></label><label>Liên kết bài làm<input name="url" type="url" placeholder="https://github.com/…"></label></div><div class="rubric">${rubricRows()}</div><label>Phản hồi có thể hành động<textarea name="feedback" required placeholder="Điểm mạnh, bằng chứng và bước cải thiện tiếp theo…"></textarea></label><p class="score">Tổng: <span id="live-score">0.0</span> / 40</p><button class="button" type="submit">Lưu đánh giá</button></form>${savedList("peerReviews", "Đánh giá đã lưu")}`);
  bindScore("peer-form"); bindForm("peer-form", "peerReviews", withScore, peerReview);
}

function teacherGrade() {
  formPage("Chấm điểm giáo viên", "Ghi nhận điểm chính thức và xuất CSV để tổng hợp vào hệ thống lớp học.", `<form id="grade-form" class="card form-card"><div class="form-grid">${courseSelect("Khóa học", "course", true)}<label>Mã học viên<input name="studentId" required></label><label>Họ tên học viên<input name="studentName" required></label><label>Tuần / bài tập<input name="assignment" required placeholder="Final project"></label></div><div class="rubric">${rubricRows()}</div><label>Nhận xét giáo viên<textarea name="feedback" required></textarea></label><p class="score">Tổng: <span id="live-score">0.0</span> / 40 · Quy đổi: <span id="converted-score">0.0</span> / 10</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="button" type="submit">Lưu điểm</button><button id="export-grades" class="button secondary" type="button">Xuất CSV</button></div></form>${savedList("teacherGrades", "Bảng điểm cục bộ")}`);
  bindScore("grade-form", true); bindForm("grade-form", "teacherGrades", withScore, teacherGrade);
  document.querySelector("#export-grades").addEventListener("click", exportGrades);
}

function withScore(data) {
  const total = ["correctness", "quality", "explanation", "delivery"].reduce((sum, key) => sum + Number(data[key] || 0), 0);
  return { ...data, total, score10: total / 4, createdAt: new Date().toISOString() };
}
function bindScore(formId, converted = false) {
  const form = document.querySelector(`#${formId}`);
  form.addEventListener("input", () => {
    const data = Object.fromEntries(new FormData(form));
    const record = withScore(data);
    document.querySelector("#live-score").textContent = record.total.toFixed(1);
    if (converted) document.querySelector("#converted-score").textContent = record.score10.toFixed(1);
  });
}
function bindForm(id, key, transform, rerender) {
  document.querySelector(`#${id}`).addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    persistRecord(key, transform(data)); notify("Đã lưu trên trình duyệt"); rerender();
  });
}
function courseSelect(label, name, required = false) {
  return `<label>${label}<select name="${name}" ${required ? "required" : ""}><option value="">Chọn khóa học</option>${catalog.courses.map((course) => `<option value="${course.id}">${escapeHtml(course.title)}</option>`).join("")}</select></label>`;
}
function savedList(key, title) {
  const records = store.get(key, []);
  return `<section class="form-card"><div class="section-head"><div><h2>${title}</h2><p>${records.length} bản ghi chỉ có trên thiết bị này.</p></div></div><div class="saved-list">${records.slice(0, 8).map((record) => `<div class="saved-item"><span><strong>${escapeHtml(record.studentName || record.submission || record.course || "Phản hồi")}</strong><br><small>${new Date(record.createdAt).toLocaleString("vi-VN")}</small></span>${record.total !== undefined ? `<strong>${Number(record.score10).toFixed(1)}/10</strong>` : ""}</div>`).join("") || `<div class="card empty">Chưa có bản ghi.</div>`}</div></section>`;
}
function formPage(title, subtitle, content) { app.innerHTML = `<section class="shell"><div class="page-head"><a class="crumb" href="#/">← Trang chủ</a><h1>${title}</h1><p>${subtitle}</p></div>${content}</section>`; }
function exportGrades() {
  const records = store.get("teacherGrades", []);
  if (!records.length) return notify("Chưa có điểm để xuất");
  const headers = ["studentId", "studentName", "course", "assignment", "correctness", "quality", "explanation", "delivery", "total", "score10", "feedback", "createdAt"];
  const csv = [headers, ...records.map((record) => headers.map((header) => record[header] ?? ""))].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
  const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" })); link.download = `bang-diem-${new Date().toISOString().slice(0, 10)}.csv`; link.click(); URL.revokeObjectURL(link.href);
}
function notFound() { app.innerHTML = `<section class="shell"><div class="card empty"><h1>Không tìm thấy trang</h1><a class="button" href="#/">Về trang chủ</a></div></section>`; }

function route() {
  const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (!parts.length) home();
  else if (parts[0] === "course") lesson(parts[1], parts[2]);
  else if (parts[0] === "survey") survey();
  else if (parts[0] === "peer-review") peerReview();
  else if (parts[0] === "teacher-grade") teacherGrade();
  else notFound();
  window.scrollTo({ top: 0 });
}

const theme = store.get("theme", "light");
document.documentElement.dataset.theme = theme;
document.querySelector("#theme-toggle").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next; store.set("theme", next);
});
window.addEventListener("hashchange", route);
if (catalog.courses.length) route();
