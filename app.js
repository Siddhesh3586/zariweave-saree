"use strict";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
const store = {
  get(k, d) { try { const v = localStorage.getItem("zariweave." + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("zariweave." + k, JSON.stringify(v)); } catch {} }
};

/* ---------- catalogue (sample data) ---------- */
const BASE_PRODUCTS = [
  { id:"p1", name:"Sindoor Banarasi Silk", collection:"Wedding", fabric:"Pure silk · gold zari", price:14999, mrp:21999, color:"#7a1e2b", mood:"Bride" },
  { id:"p2", name:"Haldi Marigold Organza", collection:"Festive", fabric:"Organza · sequin buti", price:6499, mrp:8999, color:"#d98a1f", mood:"Haldi" },
  { id:"p3", name:"Indigo Temple Cotton", collection:"Everyday", fabric:"Handloom cotton", price:2499, mrp:3499, color:"#31556e", mood:"Workday" },
  { id:"p4", name:"Emerald Kanjivaram", collection:"Wedding", fabric:"Mulberry silk · temple border", price:18999, mrp:25999, color:"#14532d", mood:"Muhurtham" },
  { id:"p5", name:"Gulabi Festive Georgette", collection:"Festive", fabric:"Georgette · floral jaal", price:4999, mrp:6999, color:"#b83a5e", mood:"Sangeet" },
  { id:"p6", name:"Ivory Khadi Everyday", collection:"Everyday", fabric:"Khadi cotton · woven stripe", price:1999, mrp:2799, color:"#c9a86a", mood:"Morning" },
  { id:"p7", name:"Wine Velvet-Border Silk", collection:"Wedding", fabric:"Silk blend · velvet border", price:11999, mrp:16499, color:"#4a1030", mood:"Reception" },
  { id:"p8", name:"Teal Peacock Chiffon", collection:"Festive", fabric:"Chiffon · peacock motif", price:5499, mrp:7499, color:"#0f766e", mood:"Diwali" },
  { id:"p9", name:"Terracotta Block-Print Cotton", collection:"Everyday", fabric:"Mulmul cotton · block print", price:1799, mrp:2499, color:"#b45309", mood:"Market" }
];
let products = [...BASE_PRODUCTS, ...store.get("customProducts", [])];
let cart = store.get("cart", []);           // {key,name,meta,price,color,qty}
if (!Array.isArray(cart)) cart = [];
cart = cart.filter(c => c && c.name && isFinite(+c.price)).map(c => ({ ...c, price:+c.price, qty:Math.max(1, parseInt(c.qty,10)||1), color:c.color||"#7a1e2b", meta:c.meta||"", key:c.key||c.name }));
let wishlist = new Set(store.get("wishlist", []));
let orders = store.get("orders", []);
let activeFilter = "All";

/* ---------- hero arches: six moods ---------- */
const MOODS = [
  { label:"Bride", sub:"Wedding", color:"#7a1e2b" },
  { label:"Haldi", sub:"Festive", color:"#d98a1f" },
  { label:"Workday", sub:"Everyday", color:"#31556e" },
  { label:"Sangeet", sub:"Festive", color:"#b83a5e" },
  { label:"Muhurtham", sub:"Wedding", color:"#14532d" },
  { label:"Morning", sub:"Everyday", color:"#c9a86a" }
];
$("#arches").innerHTML = MOODS.map(m => `
  <button class="arch" data-mood-filter="${m.sub}" style="background:linear-gradient(180deg,${m.color},${shade(m.color,-28)})" aria-label="Shop ${m.sub} sarees — ${m.label} mood">
    <span class="weave"></span><span class="motif-row">◆ ◆ ◆</span>
    <span class="arch-label"><b>${m.label}</b><span>${m.sub}</span></span>
  </button>`).join("");
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = v => Math.max(0, Math.min(255, v + amt));
  return "#" + [c(n >> 16), c(n >> 8 & 255), c(n & 255)].map(v => v.toString(16).padStart(2, "0")).join("");
}
$$("#arches .arch").forEach(a => a.addEventListener("click", () => {
  setFilter(a.dataset.moodFilter);
  $("#shop").scrollIntoView({ behavior:"smooth" });
}));

/* marquee */
const words = ["Banarasi zari","Kanjivaram silk","Handloom cotton","Temple borders","Festive organza","Everyday khadi"];
$("#marqueeTrack").innerHTML = [...words, ...words].map(w => `<span>✦ ${w}</span>`).join("");

/* ---------- shop ---------- */
function setFilter(f) {
  activeFilter = f;
  $$(".chip").forEach(c => { const on = c.dataset.filter === f; c.classList.toggle("active", on); c.setAttribute("aria-selected", on); });
  renderGrid();
}
$$(".chip").forEach(c => c.addEventListener("click", () => setFilter(c.dataset.filter)));
$("#search").addEventListener("input", renderGrid);
$("#sort").addEventListener("change", renderGrid);
$("#clearFilters").addEventListener("click", () => { $("#search").value = ""; setFilter("All"); });

function visibleProducts() {
  const q = $("#search").value.trim().toLowerCase();
  let list = products.filter(p =>
    (activeFilter === "All" || p.collection === activeFilter) &&
    (!q || (p.name + " " + p.fabric + " " + p.collection + " " + (p.mood||"")).toLowerCase().includes(q)));
  const sort = $("#sort").value;
  if (sort === "low") list.sort((a,b) => a.price - b.price);
  if (sort === "high") list.sort((a,b) => b.price - a.price);
  if (sort === "name") list.sort((a,b) => a.name.localeCompare(b.name));
  return list;
}
function renderGrid() {
  const list = visibleProducts();
  $("#resultLine").textContent = list.length
    ? `Showing ${list.length} ${list.length === 1 ? "drape" : "drapes"}${activeFilter !== "All" ? " · " + activeFilter : ""}`
    : "";
  $("#empty").hidden = list.length > 0;
  $("#grid").innerHTML = list.map(p => {
    const off = p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
    return `<article class="card">
      <div class="card-art" style="background:linear-gradient(180deg,${p.color},${shade(p.color,-30)})">
        <span class="tag">${p.collection}</span>
        <button class="wish ${wishlist.has(p.id) ? "on" : ""}" data-wish="${p.id}" aria-label="Wishlist ${p.name}" aria-pressed="${wishlist.has(p.id)}">${wishlist.has(p.id) ? "♥" : "♡"}</button>
        <span class="weave"></span><span class="motifs">◆ ◆ ◆ ◆ ◆ ◆ ◆ ◆ ◆</span>
        <span class="drape-fold"></span><span class="border-band"></span>
      </div>
      <div class="card-body">
        <h3>${p.name}</h3><p class="fabric">${p.fabric}</p>
        <div class="price-row"><span class="price">${inr(p.price)}</span>
          ${p.mrp ? `<span class="mrp">${inr(p.mrp)}</span><span class="off">${off}% off</span>` : ""}</div>
        <div class="card-actions">
          <button class="btn primary" data-add="${p.id}">Add to bag</button>
          <button class="btn ghost" data-customise="${p.id}">Customise</button>
        </div>
      </div></article>`;
  }).join("");
}
/* Delegated handlers: survive every grid re-render (filter/search/wishlist) */
$("#grid").addEventListener("click", e => {
  const addBtn = e.target.closest("[data-add]");
  if (addBtn) {
    const p = products.find(x => x.id === addBtn.dataset.add);
    if (p) addToCart({ key:p.id, name:p.name, meta:`${p.collection} · ${p.fabric}`, price:+p.price, color:p.color });
    return;
  }
  const custBtn = e.target.closest("[data-customise]");
  if (custBtn) {
    const p = products.find(x => x.id === custBtn.dataset.customise);
    if (!p) return;
    const silk = SILKS.reduce((best, s) => dist(s.color, p.color) < dist(best.color, p.color) ? s : best, SILKS[0]);
    selectSilk(silk.id);
    $("#customizer").scrollIntoView({ behavior:"smooth" });
    toast(`Atelier set to ${silk.name} silk — now pick your border`);
    return;
  }
  const wishBtn = e.target.closest("[data-wish]");
  if (wishBtn) {
    const id = wishBtn.dataset.wish;
    wishlist.has(id) ? wishlist.delete(id) : wishlist.add(id);
    store.set("wishlist", [...wishlist]);
    renderGrid(); renderAdmin();
  }
});
function dist(a, b) {
  const pa = parseInt(a.slice(1),16), pb = parseInt(b.slice(1),16);
  return Math.abs((pa>>16)-(pb>>16)) + Math.abs((pa>>8&255)-(pb>>8&255)) + Math.abs((pa&255)-(pb&255));
}

/* ---------- customizer ---------- */
const SILKS = [
  { id:"maroon", name:"Maroon", color:"#7a1e2b", deep:"#5c1220", price:8999 },
  { id:"emerald", name:"Emerald", color:"#14532d", deep:"#0c3520", price:9499 },
  { id:"royal", name:"Royal Blue", color:"#1e3a6e", deep:"#14294f", price:8799 },
  { id:"marigold", name:"Marigold", color:"#d98a1f", deep:"#a8640f", price:7999 },
  { id:"rani", name:"Rani Pink", color:"#b83a5e", deep:"#8c2745", price:8299 },
  { id:"ivory", name:"Ivory", color:"#e8d9b8", deep:"#c9a86a", price:7499 }
];
const BORDERS = [
  { id:"zari", name:"Gold Zari", note:"classic woven band", price:1500 },
  { id:"temple", name:"Temple", note:"triangle temple edge", price:1200 },
  { id:"floral", name:"Floral Jaal", note:"vine & flower work", price:1800 },
  { id:"plain", name:"Plain Silk", note:"quiet, no border", price:0 }
];
let selSilk = SILKS[0], selBorder = BORDERS[0];

$("#silkSwatches").innerHTML = SILKS.map(s => `
  <button class="swatch" role="radio" aria-checked="${s.id === selSilk.id}" data-silk="${s.id}"
    style="background:linear-gradient(135deg,${s.color},${s.deep})" aria-label="${s.name} silk, ${inr(s.price)}"><span>${s.name}</span></button>`).join("");
$("#borderOptions").innerHTML = BORDERS.map(b => `
  <button class="option" role="radio" aria-checked="${b.id === selBorder.id}" data-border="${b.id}">
    ${b.name}<small>${b.note} · ${b.price ? "+" + inr(b.price) : "included"}</small></button>`).join("");

function selectSilk(id) {
  selSilk = SILKS.find(s => s.id === id) || SILKS[0];
  $$("[data-silk]").forEach(b => b.setAttribute("aria-checked", b.dataset.silk === id));
  renderCustom();
}
$$("[data-silk]").forEach(b => b.addEventListener("click", () => selectSilk(b.dataset.silk)));
$$("[data-border]").forEach(b => b.addEventListener("click", () => {
  selBorder = BORDERS.find(x => x.id === b.dataset.border);
  $$("[data-border]").forEach(x => x.setAttribute("aria-checked", x.dataset.border === selBorder.id));
  renderCustom();
}));
["optBlouse","optFall","optGift"].forEach(id => $("#" + id).addEventListener("change", renderCustom));

function borderSvg(kind) {
  if (kind === "plain") return `<rect x="56" y="372" width="208" height="20" fill="#000" opacity=".14"/>`;
  if (kind === "temple") {
    let tri = "";
    for (let x = 58; x < 258; x += 20) tri += `<path d="M${x} 392 L${x+10} 356 L${x+20} 392 Z" fill="#c49a3c"/>`;
    return tri + `<rect x="56" y="386" width="208" height="6" fill="#8a6420"/>`;
  }
  if (kind === "floral") {
    let f = "";
    for (let x = 72; x < 256; x += 30) f += `<g transform="translate(${x} 372)"><circle r="5" fill="#e3c878"/><circle cx="-8" r="4" fill="#c49a3c"/><circle cx="8" r="4" fill="#c49a3c"/><circle cy="-8" r="4" fill="#c49a3c"/><circle cy="8" r="4" fill="#c49a3c"/></g>`;
    return `<rect x="56" y="352" width="208" height="40" fill="#5c1220" opacity=".35"/>` + f;
  }
  return `<rect x="56" y="348" width="208" height="44" fill="#c49a3c"/>
          <rect x="56" y="356" width="208" height="4" fill="#8a6420"/>
          <rect x="56" y="378" width="208" height="4" fill="#8a6420"/>
          ${Array.from({length:9},(_,i)=>`<path d="M${74+i*22} 362 L${80+i*22} 370 L${74+i*22} 378 L${68+i*22} 370 Z" fill="#5c1220" opacity=".55"/>`).join("")}`;
}
function customLines() {
  const lines = [[`${selSilk.name} silk base`, selSilk.price], [`${selBorder.name} border`, selBorder.price]];
  if ($("#optBlouse").checked) lines.push(["Blouse piece", 899]);
  if ($("#optFall").checked) lines.push(["Fall & pico stitching", 349]);
  if ($("#optGift").checked) lines.push(["Gift box & note", 249]);
  return lines;
}
function renderCustom() {
  $("#drapeBody").setAttribute("fill", selSilk.color);
  $("#drapePallu").setAttribute("fill", selSilk.deep);
  $("#borderGroup").innerHTML = borderSvg(selBorder.id);
  $("#previewTag").textContent = `${selSilk.name} silk · ${selBorder.name} border`;
  const lines = customLines();
  $("#priceLines").innerHTML = lines.map(([n,v]) => `<li><span>${n}</span><b>${v ? inr(v) : "included"}</b></li>`).join("");
  $("#customPrice").textContent = inr(lines.reduce((s,[,v]) => s + v, 0));
}
$("#addCustom").addEventListener("click", () => {
  const extras = [$("#optBlouse").checked && "blouse piece", $("#optFall").checked && "fall & pico", $("#optGift").checked && "gift box"].filter(Boolean).join(", ");
  addToCart({
    key: `custom-${selSilk.id}-${selBorder.id}-${extras}`,
    name: `Custom ${selSilk.name} Silk Saree`,
    meta: `${selBorder.name} border${extras ? " · " + extras : ""}`,
    price: customLines().reduce((s,[,v]) => s + v, 0),
    color: selSilk.color
  });
});

/* ---------- cart ---------- */
function saveCart() { store.set("cart", cart); }
function addToCart(item) {
  if (!item || !item.name || !isFinite(+item.price)) return;
  item = { ...item, price:+item.price, key:item.key||item.name, color:item.color||"#7a1e2b", meta:item.meta||"" };
  const found = cart.find(c => c.key === item.key);
  found ? found.qty++ : cart.push({ ...item, qty:1 });
  saveCart(); renderCart(); renderAdmin();
  toast(`${item.name} added to your bag — tap Bag to view`);
  /* Drawer intentionally NOT auto-opened: it blocked the whole site on
     mobile. It opens only via the Bag button (#cartOpen). */
}
function cartTotals() {
  const sub = cart.reduce((s,c) => s + c.price * c.qty, 0);
  const ship = sub === 0 || sub >= 4999 ? 0 : 149;
  return { sub, ship, total: sub + ship, count: cart.reduce((s,c) => s + c.qty, 0) };
}
function renderCart() {
  const t = cartTotals();
  $("#cartCount").textContent = t.count;
  $("#cartItems").innerHTML = cart.length ? cart.map((c,i) => `
    <div class="cart-item">
      <div class="cart-thumb" style="background:linear-gradient(180deg,${c.color},${shade(c.color,-30)})"></div>
      <div><h4>${c.name}</h4><p class="meta">${c.meta}</p>
        <span class="qty"><button data-dec="${i}" aria-label="Decrease quantity">−</button><b>${c.qty}</b>
        <button data-inc="${i}" aria-label="Increase quantity">+</button></span>
        <button class="remove" data-remove="${i}">Remove</button></div>
      <b>${inr(c.price * c.qty)}</b>
    </div>`).join("")
    : `<div class="cart-empty"><div class="empty-arch"></div><p>Your bag is empty —<br>the loom is waiting.</p></div>`;
  $("#subTotal").textContent = inr(t.sub);
  $("#shipTotal").textContent = t.ship ? inr(t.ship) : "Free";
  $("#grandTotal").textContent = inr(t.total);
  $("#shipNote").textContent = t.sub === 0 ? "" :
    t.ship ? `Add ${inr(4999 - t.sub)} more for free shipping` : "Free shipping unlocked ✦";
  $("#checkout").disabled = !cart.length;
  $$("[data-inc]").forEach(b => b.onclick = () => { cart[+b.dataset.inc].qty++; saveCart(); renderCart(); });
  $$("[data-dec]").forEach(b => b.onclick = () => { const i = +b.dataset.dec; cart[i].qty--; if (cart[i].qty < 1) cart.splice(i,1); saveCart(); renderCart(); });
  $$("[data-remove]").forEach(b => b.onclick = () => { cart.splice(+b.dataset.remove,1); saveCart(); renderCart(); });
}
let drawerTimer;
function openDrawer() {
  const drawer = $("#drawer"), scrim = $("#scrim");
  clearTimeout(drawerTimer);
  drawer.hidden = false; scrim.hidden = false;
  drawer.setAttribute("aria-hidden", "false");
  $("#cartOpen").setAttribute("aria-expanded", "true");
  void drawer.offsetWidth; /* reflow so the slide-in transition runs */
  drawer.classList.add("open"); scrim.classList.add("open");
  $("#cartClose").focus();
}
function closeDrawer(immediate) {
  const drawer = $("#drawer"), scrim = $("#scrim");
  drawer.classList.remove("open"); scrim.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  $("#cartOpen").setAttribute("aria-expanded", "false");
  clearTimeout(drawerTimer);
  if (immediate) { drawer.hidden = true; scrim.hidden = true; }
  else drawerTimer = setTimeout(() => { drawer.hidden = true; scrim.hidden = true; }, 380);
}
closeDrawer(true); /* guarantee closed on page load */
$("#cartOpen").addEventListener("click", openDrawer);
$("#cartClose").addEventListener("click", () => closeDrawer());
$("#scrim").addEventListener("click", () => closeDrawer());
document.addEventListener("keydown", e => { if (e.key === "Escape") closeDrawer(); });

$("#checkout").addEventListener("click", () => {
  if (!cart.length) return;
  const t = cartTotals();
  const order = { id:"ZW-" + Date.now().toString(36).toUpperCase(), items:t.count, total:t.total,
    lines: cart.map(c => `${c.qty} × ${c.name}`).join(", "), when:new Date().toLocaleString("en-IN") };
  orders.unshift(order); store.set("orders", orders);
  cart = []; saveCart(); renderCart(); renderAdmin(); closeDrawer();
  toast(`Demo order ${order.id} placed — see it in Admin demo`);
});

/* ---------- admin demo ---------- */
$("#adminToggle").addEventListener("click", () => {
  const panel = $("#adminPanel");
  panel.hidden = !panel.hidden;
  $("#adminToggle").setAttribute("aria-expanded", String(!panel.hidden));
  if (!panel.hidden) { renderAdmin(); panel.scrollIntoView({ behavior:"smooth" }); }
});
function renderAdmin() {
  const t = cartTotals();
  $("#adminStats").innerHTML = [
    [products.length, "drapes in shop"], [orders.length, "demo orders"],
    [inr(orders.reduce((s,o) => s + o.total, 0)), "demo revenue"],
    [wishlist.size, "wishlisted"], [t.count, "in bag now"]
  ].map(([v,l]) => `<div><b>${v}</b><span>${l}</span></div>`).join("");
  $("#ordersList").innerHTML = orders.length
    ? orders.map(o => `<li><b>${o.id}</b> · ${inr(o.total)} · ${o.items} item(s)<br><span class="muted">${o.lines}<br>${o.when}</span></li>`).join("")
    : `<li class="muted">No demo orders yet — add a drape to the bag and place a demo order.</li>`;
}
$("#adminForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const price = Math.max(499, parseInt(f.get("price"), 10) || 0);
  const p = { id:"custom-" + Date.now().toString(36), name:String(f.get("name")).trim(),
    collection:String(f.get("collection")), fabric:String(f.get("fabric") || "Handloom").trim(),
    price, mrp:Math.round(price * 1.35), color:String(f.get("color")), mood:"New" };
  if (!p.name) return;
  products.unshift(p);
  store.set("customProducts", products.filter(x => x.id.startsWith("custom-")));
  e.target.reset(); setFilter("All"); renderAdmin();
  toast(`${p.name} added to the shop`);
  $("#shop").scrollIntoView({ behavior:"smooth" });
});

/* ---------- toast + init ---------- */
let toastTimer;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 3200);
}
renderGrid(); renderCustom(); renderCart(); renderAdmin();
