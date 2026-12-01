"use strict";

const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const initials = (n) => n.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
const hue = (n) => [...n].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
const ic = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const avatar = (n) => `<span class="av" style="--h:${hue(n)}">${esc(initials(n))}</span>`;

const ME = "Alex Rivera";
const SEED_POSTS = [
    {
        id: 1, autor: "Camila Torres", rol: "Diseñadora UX", tiempo: "hace 2 h", likes: 24, liked: false, abierto: false, comentarios: [],
        texto: "Hoy terminé el prototipo de una app para organizar turnos de voluntariado. Lo más difícil fue simplificar el formulario a tres pasos."
    },
    {
        id: 2, autor: "Diego Herrera", rol: "Desarrollador front-end", tiempo: "hace 5 h", likes: 41, liked: false, abierto: false,
        comentarios: [{ autor: "Camila Torres", texto: "¡Excelente consejo!" }],
        texto: "Consejo para tu portafolio: muestra menos proyectos, pero explica qué problema resolvió cada uno y qué aprendiste."
    },
    {
        id: 3, autor: "Sofía Alvarado", rol: "Estudiante de ingeniería", tiempo: "ayer", likes: 12, liked: false, abierto: false, comentarios: [],
        texto: "Mi primera página responsive ya se ve bien en 375 px. Ahora toca mejorar el puntaje de accesibilidad en Lighthouse."
    },
];
const PEOPLE = [
    { id: "p1", nombre: "Mateo Ruiz", rol: "Analista de datos" },
    { id: "p2", nombre: "Lucía Paredes", rol: "Diseñadora gráfica" },
    { id: "p3", nombre: "Andrés Molina", rol: "Desarrollador back-end" },
    { id: "p4", nombre: "Valentina Cruz", rol: "Redactora técnica" },
];
const JOBS = [
    { id: "j1", titulo: "Desarrollador web junior", empresa: "Brisa Digital", lugar: "Miami, FL", tipo: "Híbrido", hace: "hace 1 día", desc: "Maquetación con HTML, CSS y JavaScript para sitios de clientes locales." },
    { id: "j2", titulo: "Diseñador de interfaces", empresa: "Taller Norte", lugar: "Remoto", tipo: "Remoto", hace: "hace 2 días", desc: "Diseño de pantallas móviles y sistema de componentes reutilizables." },
    { id: "j3", titulo: "Auxiliar de soporte técnico", empresa: "Red Costa", lugar: "Fort Lauderdale, FL", tipo: "Presencial", hace: "hace 3 días", desc: "Atención a usuarios y documentación de incidencias frecuentes." },
    { id: "j4", titulo: "Practicante de QA", empresa: "Nube Sur", lugar: "Remoto", tipo: "Remoto", hace: "hace 4 días", desc: "Pruebas manuales, reporte de errores y revisión de accesibilidad." },
    { id: "j5", titulo: "Desarrollador JavaScript", empresa: "Plaza Código", lugar: "Doral, FL", tipo: "Híbrido", hace: "hace 1 semana", desc: "Funciones interactivas y consumo de APIs en aplicaciones web." },
];

const store = {
    get(k, fallback) { try { const v = localStorage.getItem("ep-" + k); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
    set(k, v) { try { localStorage.setItem("ep-" + k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } },
};
let posts = store.get("posts", SEED_POSTS);
let connected = new Set(store.get("connected", []));
let saved = new Set(store.get("saved", []));
let query = "";
let modo = "Todos";

let toastTimer;
function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2200);
}

const VIEWS = ["inicio", "perfil", "empleos"];
function route() {
    const v = location.hash.slice(1);
    const actual = VIEWS.includes(v) ? v : "inicio";
    VIEWS.forEach((name) => { $("#view-" + name).hidden = name !== actual; });
    document.querySelectorAll(".nav a").forEach((a) => {
        if (a.getAttribute("href") === "#" + actual) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
    });
    window.scrollTo(0, 0);
}

function renderFeed() {
    const lista = posts.filter((p) => (p.texto + p.autor).toLowerCase().includes(query));
    $("#feed").innerHTML = lista.length ? lista.map(postHTML).join("") : '<p class="card empty">No hay publicaciones que coincidan con tu búsqueda.</p>';
}
function postHTML(p) {
    const com = p.comentarios.map((c) => `<li>${avatar(c.autor)}<div><strong>${esc(c.autor)}</strong><br>${esc(c.texto)}</div></li>`).join("");
    return `<article class="card post" data-id="${p.id}">
    <div class="post-head">${avatar(p.autor)}<div><strong>${esc(p.autor)}</strong><span class="muted">${esc(p.rol)} · ${esc(p.tiempo)}</span></div>${p.autor === ME ? `<button type="button" class="iconbtn del" data-act="del" aria-label="Eliminar publicación">${ic("trash")}</button>` : ""}</div>
    <p class="post-text">${esc(p.texto)}</p>
    <p class="post-meta">${p.likes} reacciones · ${p.comentarios.length} comentarios</p>
    <div class="post-actions">
      <button type="button" data-act="like" aria-pressed="${p.liked}">${ic("like")}${p.liked ? "Te gusta" : "Me gusta"}</button>
      <button type="button" data-act="com" aria-expanded="${p.abierto}">${ic("comment")}Comentar</button>
    </div>
    ${p.abierto ? `<div class="comments"><ul class="list">${com}</ul>
      <form data-act="send"><label class="sr" for="c${p.id}">Escribe un comentario</label><input id="c${p.id}" maxlength="200" placeholder="Escribe un comentario…" required><button class="btn sm" type="submit">${ic("send")}Enviar</button></form></div>` : ""}
  </article>`;
}
const findPost = (el) => posts.find((p) => p.id === Number(el.closest(".post").dataset.id));

$("#feed").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-act]");
    if (!b) return;
    const p = findPost(b);
    if (b.dataset.act === "del") { posts = posts.filter((x) => x !== p); store.set("posts", posts); renderFeed(); toast("Publicación eliminada"); return; }
    if (b.dataset.act === "like") { p.liked = !p.liked; p.likes += p.liked ? 1 : -1; }
    if (b.dataset.act === "com") p.abierto = !p.abierto;
    store.set("posts", posts);
    renderFeed();
    if (b.dataset.act === "com" && p.abierto) $("#c" + p.id).focus();
});
$("#feed").addEventListener("submit", (e) => {
    e.preventDefault();
    const p = findPost(e.target);
    const input = e.target.querySelector("input");
    const texto = input.value.trim();
    if (!texto) return;
    p.comentarios.push({ autor: ME, texto });
    store.set("posts", posts);
    renderFeed();
    $("#c" + p.id).focus();
});

const area = $("#post-text");
area.addEventListener("input", () => { $("#count").textContent = area.value.length + "/400"; });
$("#composer").addEventListener("submit", (e) => {
    e.preventDefault();
    const texto = area.value.trim();
    if (!texto) { toast("Escribe algo antes de publicar."); area.focus(); return; }
    posts.unshift({ id: Date.now(), autor: ME, rol: "Desarrolladora web junior", tiempo: "ahora", likes: 0, liked: false, abierto: false, comentarios: [], texto });
    store.set("posts", posts);
    area.value = "";
    $("#count").textContent = "0/400";
    query = ""; $("#q").value = "";
    renderFeed();
    toast("Publicado");
});

function renderPeople() {
    $("#suggest").innerHTML = PEOPLE.map((p) => `<li class="person">${avatar(p.nombre)}
    <div><strong>${esc(p.nombre)}</strong><span class="muted">${esc(p.rol)}</span></div>
    <button class="btn ghost sm" type="button" data-id="${p.id}" aria-pressed="${connected.has(p.id)}">${connected.has(p.id) ? ic("check") + "Pendiente" : ic("plus") + "Conectar"}</button></li>`).join("");
}
$("#suggest").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const id = b.dataset.id;
    const nombre = PEOPLE.find((p) => p.id === id).nombre;
    if (connected.has(id)) { connected.delete(id); toast("Solicitud cancelada"); }
    else { connected.add(id); toast("Solicitud enviada a " + nombre); }
    store.set("connected", [...connected]);
    renderPeople();
});

function renderFilters() {
    $("#filters").innerHTML = ["Todos", "Remoto", "Híbrido", "Presencial", "Guardados"]
        .map((m) => `<button type="button" data-modo="${m}" aria-pressed="${m === modo}">${m}</button>`).join("");
}
function renderJobs() {
    const bd = $("#badge");
    bd.textContent = saved.size;
    bd.hidden = !saved.size;
    const lista = JOBS.filter((j) => (modo === "Todos" || (modo === "Guardados" ? saved.has(j.id) : j.tipo === modo)) && (j.titulo + j.empresa + j.desc).toLowerCase().includes(query));
    $("#jobs-count").textContent = lista.length + (lista.length === 1 ? " empleo encontrado" : " empleos encontrados");
    $("#jobs").innerHTML = !lista.length ? '<p class="card empty">No hay empleos en esta vista.</p>' : lista.map((j) => `<article class="card job">
    <div class="job-top"><div><h3>${esc(j.titulo)}</h3><p>${esc(j.empresa)} · ${esc(j.lugar)}</p></div>
    <button class="btn ghost sm" type="button" data-id="${j.id}" aria-pressed="${saved.has(j.id)}">${ic("bookmark")}${saved.has(j.id) ? "Guardado" : "Guardar"}</button></div>
    <p>${esc(j.desc)}</p>
    <p class="chips"><span>${esc(j.tipo)}</span></p>
    <p class="muted">Publicado ${esc(j.hace)}</p></article>`).join("");
}
$("#filters").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    modo = b.dataset.modo;
    renderFilters();
    renderJobs();
});
$("#jobs").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const id = b.dataset.id;
    if (saved.has(id)) { saved.delete(id); toast("Empleo quitado de guardados"); }
    else { saved.add(id); toast("Empleo guardado"); }
    store.set("saved", [...saved]);
    renderJobs();
});

$("#q").addEventListener("input", (e) => {
    query = e.target.value.trim().toLowerCase();
    if (location.hash === "#perfil") location.hash = "#inicio";
    renderFeed();
    renderJobs();
});

$("#btn-contact").addEventListener("click", () => toast("Mensaje listo para escribir (demo)"));
$("#btn-share").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(location.href); toast("Enlace copiado"); }
    catch { toast("No se pudo copiar el enlace"); }
});

const root = document.documentElement;
function setTheme(t) {
    root.dataset.theme = t;
    store.set("theme", t);
    const b = $("#btn-theme");
    b.innerHTML = ic(t === "dark" ? "sun" : "moon");
    b.setAttribute("aria-label", t === "dark" ? "Activar tema claro" : "Activar tema oscuro");
}
$("#btn-theme").addEventListener("click", () => setTheme(root.dataset.theme === "dark" ? "light" : "dark"));
setTheme(store.get("theme", matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

window.addEventListener("hashchange", route);
renderFeed();
renderPeople();
renderFilters();
renderJobs();
route();