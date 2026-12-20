const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const D = DATA;
const GROUPS = { project: D.projects, ach: D.achievements, edu: D.education };

$("#nameScript").textContent = D.name; $("#aboutText").textContent = D.about; $("#yr").textContent = new Date().getFullYear();
$("#notes").innerHTML = D.notes.map(([t, d]) => `<div class="note reveal"><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join("");
$("#profile").innerHTML = D.profile.map(([k, v]) => `<div><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join("");
$("#skills").innerHTML = D.skills.map((s) => `<span class="chip reveal">${esc(s)}</span>`).join("");

const card = (kind) => (p) => `<button class="card reveal" data-kind="${kind}" data-id="${p.id}" data-cat="${esc(p.cat || "")}">
  <span class="ico">${p.icon}</span><h3>${esc(p.title)}</h3><span class="sub">${esc(p.sub)}</span>
  <div>${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div><span class="more">✦ open details</span></button>`;
$("#projectCards").innerHTML = D.projects.map(card("project")).join("");
$("#achCards").innerHTML = D.achievements.map(card("ach")).join("");
$("#eduList").innerHTML = D.education.map(card("edu")).join("");

const cats = ["All", ...new Set(D.projects.map((p) => p.cat))];
$("#filters").innerHTML = cats.map((c, i) => `<button class="${i ? "" : "on"}" data-c="${c}">${c}</button>`).join("");
$("#filters").onclick = (e) => {
  const c = e.target.dataset.c; if (!c) return;
  $$("#filters button").forEach((b) => b.classList.toggle("on", b === e.target));
  $$("#projectCards .card").forEach((k) => k.classList.toggle("hide", c !== "All" && k.dataset.cat !== c));
};

const c = D.contact;
$("#contactLinks").innerHTML = `<a href="mailto:${esc(c.email)}">✉ ${esc(c.email)}</a><a href="${esc(c.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a><a href="${esc(c.github)}" target="_blank" rel="noopener">GitHub ↗</a>`;

/* details popup with previous / next inside the same group */
let cur = { kind: "", i: 0 };
function openItem(kind, i) {
  const list = GROUPS[kind], p = list[(i + list.length) % list.length];
  cur = { kind, i: list.indexOf(p) };
  $("#mBody").innerHTML = `<span class="ico">${p.icon}</span><h3>${esc(p.title)}</h3><span class="type small">${esc(p.sub)}</span>
    <div style="margin:12px 0">${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
    ${p.body.map((t) => `<p>${esc(t)}</p>`).join("")}
    ${p.points.length ? `<ul>${p.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
    ${p.links.length ? `<div class="mlinks">${p.links.map(([l, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)} ↗</a>`).join("")}</div>` : ""}`;
  $("#modal").classList.add("open"); $("#modal").setAttribute("aria-hidden", "false");
}
const closeModal = () => { $("#modal").classList.remove("open"); $("#modal").setAttribute("aria-hidden", "true"); };
document.addEventListener("click", (e) => {
  const k = e.target.closest(".card");
  if (k) openItem(k.dataset.kind, GROUPS[k.dataset.kind].findIndex((p) => p.id === k.dataset.id));
  if (e.target === $("#modal") || e.target === $("#mClose")) closeModal();
});
$("#mPrev").onclick = () => openItem(cur.kind, cur.i - 1);
$("#mNext").onclick = () => openItem(cur.kind, cur.i + 1);
document.addEventListener("keydown", (e) => {
  if (!$("#modal").classList.contains("open")) return;
  if (e.key === "Escape") closeModal();
  if (e.key === "ArrowLeft") openItem(cur.kind, cur.i - 1);
  if (e.key === "ArrowRight") openItem(cur.kind, cur.i + 1);
});

/* scroll reveal + active nav */
const io = new IntersectionObserver((es) => es.forEach((x) => x.isIntersecting && x.target.classList.add("in")), { threshold: 0.12 });
$$(".reveal").forEach((el) => io.observe(el));
const so = new IntersectionObserver((es) => es.forEach((x) => x.isIntersecting && $$(".links a").forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + x.target.id))), { threshold: 0.5 });
$$("section").forEach((s) => so.observe(s));

/* ID card tilt + rotating role text */
const id = $("#idcard");
id.addEventListener("mousemove", (e) => { const r = id.getBoundingClientRect(); id.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 12}deg) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 12}deg)`; });
id.addEventListener("mouseleave", () => (id.style.transform = ""));
let ri = 0; setInterval(() => { ri = (ri + 1) % D.roles.length; $("#role").textContent = D.roles[ri]; }, 2200); $("#role").textContent = D.roles[0];
