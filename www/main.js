import "./style.css";
const products = [
  { id: 1, category: "Game", name: "MLBB 86 Diamonds", price: 20000, note: "Demo product" },
  { id: 2, category: "Game", name: "MLBB 172 Diamonds", price: 39000, note: "Demo product" },
  { id: 3, category: "Game", name: "Free Fire 100 Diamonds", price: 16000, note: "Demo product" },
  { id: 4, category: "Pulsa", name: "Pulsa Telkomsel 10K", price: 13000, note: "Demo product" },
  { id: 5, category: "Pulsa", name: "Pulsa Indosat 10K", price: 12000, note: "Demo product" },
  { id: 6, category: "Data", name: "Paket Data 5 GB", price: 18000, note: "Demo product" }
];

const rupiah = n => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0
}).format(n);

let activeCategory = "Semua";
let orders = [];

document.querySelector("#app").innerHTML = `
  <header class="topbar">
    <div class="brand-mark">V</div>
    <div><b>VALENT DIGITAL</b><small>TOP UP • PULSA • DATA</small></div>
    <span class="demo-pill">DEMO</span>
  </header>
  <main>
    <section class="hero">
      <p class="eyebrow">TOKO DIGITAL ANDA</p>
      <h1>Transaksi digital,<br><span>lebih praktis.</span></h1>
      <p>Pilih produk dan buat pesanan demo dengan mudah.</p>
    </section>
    <section class="section-head"><h2>Katalog</h2><span>Harga contoh</span></section>
    <nav class="filters" id="filters"></nav>
    <section class="products" id="products"></section>
    <section class="orders-panel">
      <div class="section-head"><h2>Pesanan demo</h2><span id="order-count">0 pesanan</span></div>
      <div id="orders"><p class="empty">Belum ada pesanan.</p></div>
    </section>
    <footer>VALENT DIGITAL · PROTOTIPE · BELUM MENERIMA PEMBAYARAN</footer>
  </main>
  <dialog id="order-dialog">
    <form method="dialog" id="order-form">
      <button class="close" value="cancel" aria-label="Tutup">×</button>
      <p class="eyebrow">BUAT PESANAN DEMO</p>
      <h2 id="selected-name"></h2>
      <p class="price" id="selected-price"></p>
      <label>Nama pelanggan<input id="customer" maxlength="50" placeholder="Nama kamu" required></label>
      <label id="target-label">ID game / nomor tujuan<input id="target" maxlength="40" placeholder="Masukkan ID atau nomor" required></label>
      <p class="hint">Jangan masukkan password, PIN, atau OTP.</p>
      <button class="primary" id="submit-order" value="default">Buat pesanan demo</button>
    </form>
  </dialog>
`;

const filters = ["Semua", "Game", "Pulsa", "Data"];
const filterEl = document.querySelector("#filters");
filters.forEach(c => {
  const b = document.createElement("button");
  b.textContent = c;
  b.className = c === activeCategory ? "filter active" : "filter";
  b.onclick = () => { activeCategory = c; render(); };
  filterEl.append(b);
});

function render() {
  [...filterEl.children].forEach(b => b.classList.toggle("active", b.textContent === activeCategory));
  const list = products.filter(p => activeCategory === "Semua" || p.category === activeCategory);
  document.querySelector("#products").innerHTML = list.map(p => `
    <article class="product">
      <div class="product-icon">${p.category === "Game" ? "✦" : p.category === "Pulsa" ? "▣" : "◈"}</div>
      <div class="product-info"><small>${p.category}</small><b>${p.name}</b><strong>${rupiah(p.price)}</strong></div>
      <button class="buy" data-id="${p.id}">Pilih</button>
    </article>`).join("");
  document.querySelectorAll(".buy").forEach(b => b.onclick = () => openOrder(Number(b.dataset.id)));
}
function openOrder(id) {
  const p = products.find(x => x.id === id);
  document.querySelector("#selected-name").textContent = p.name;
  document.querySelector("#selected-price").textContent = rupiah(p.price);
  document.querySelector("#target-label").firstChild.textContent = p.category === "Game" ? "ID game" : "Nomor HP";
  document.querySelector("#target").placeholder = p.category === "Game" ? "Masukkan ID game" : "Masukkan nomor HP";
  document.querySelector("#order-form").dataset.productId = String(id);
  document.querySelector("#order-dialog").showModal();
}
document.querySelector("#order-form").addEventListener("submit", e => {
  e.preventDefault();
  const form = e.currentTarget;
  const p = products.find(x => x.id === Number(form.dataset.productId));
  const customer = document.querySelector("#customer").value.trim();
  const target = document.querySelector("#target").value.trim();
  if (!customer || !target) return;
  orders.unshift({ code: "VD" + Date.now().toString().slice(-7), name: p.name, price: p.price, customer, target, status: "Menunggu demo" });
  document.querySelector("#order-dialog").close();
  form.reset();
  renderOrders();
});
function renderOrders() {
  document.querySelector("#order-count").textContent = `${orders.length} pesanan`;
  document.querySelector("#orders").innerHTML = orders.length ? orders.map(o => `
    <article class="order"><div><b>${o.name}</b><small>${o.code} · ${o.customer}</small><small>Tujuan: ${o.target}</small></div><div class="order-right"><b>${rupiah(o.price)}</b><small>${o.status}</small></div></article>`).join("") : '<p class="empty">Belum ada pesanan.</p>';
}
render();
