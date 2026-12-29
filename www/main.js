
import "./style.css";
import { createClient } from "@supabase/supabase-js";

// ISI DARI SUPABASE PROJECT SETTINGS
const SUPABASE_URL = "https://zupdtdgqpgntzykrvlzh.supabase.co/rest/v1/";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_BTqS4mt8YEwyoN5dZy8uaw_YNUEcJdp";

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

const rupiah = n => new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0
}).format(n);

let products = [];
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
      <p>Katalog terhubung ke database demo.</p>
    </section>
    <section class="section-head"><h2>Katalog</h2><span>Harga database</span></section>
    <nav class="filters" id="filters"></nav>
    <section class="products" id="products">
      <p class="empty">Menghubungkan katalog...</p>
    </section>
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

filters.forEach(category => {
  const button = document.createElement("button");
  button.textContent = category;
  button.className = category === activeCategory ? "filter active" : "filter";
  button.onclick = () => {
    activeCategory = category;
    render();
  };
  filterEl.append(button);
});

async function loadProducts() {
  const { data, error } = await supabase
    .from("products")
    .select("id,name,category,description,price")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    document.querySelector("#products").innerHTML =
      `<p class="empty">Katalog gagal dimuat. Periksa koneksi Supabase dan pengaturan database.</p>`;
    console.error(error);
    return;
  }

  products = data || [];
  render();
}

function render() {
  [...filterEl.children].forEach(button => {
    button.classList.toggle("active", button.textContent === activeCategory);
  });

  const list = products.filter(product =>
    activeCategory === "Semua" || product.category === activeCategory
  );

  document.querySelector("#products").innerHTML = list.length
    ? list.map(product => `
      <article class="product">
        <div class="product-icon">
          ${product.category === "Game" ? "✦" : product.category === "Pulsa" ? "▣" : "◈"}
        </div>
        <div class="product-info">
          <small>${product.category}</small>
          <b>${product.name}</b>
          <strong>${rupiah(product.price)}</strong>
        </div>
        <button class="buy" data-id="${product.id}">Pilih</button>
      </article>
    `).join("")
    : `<p class="empty">Belum ada produk dalam kategori ini.</p>`;

  document.querySelectorAll(".buy").forEach(button => {
    button.onclick = () => openOrder(button.dataset.id);
  });
}

function openOrder(id) {
  const product = products.find(item => String(item.id) === String(id));
  if (!product) return;

  document.querySelector("#selected-name").textContent = product.name;
  document.querySelector("#selected-price").textContent = rupiah(product.price);

  document.querySelector("#target-label").firstChild.textContent =
    product.category === "Game" ? "ID game" : "Nomor HP";

  document.querySelector("#target").placeholder =
    product.category === "Game" ? "Masukkan ID game" : "Masukkan nomor HP";

  document.querySelector("#order-form").dataset.productId = String(id);
  document.querySelector("#order-dialog").showModal();
}

document.querySelector("#order-form").addEventListener("submit", event => {
  event.preventDefault();

  const form = event.currentTarget;
  const product = products.find(
    item => String(item.id) === form.dataset.productId
  );

  const customer = document.querySelector("#customer").value.trim();
  const target = document.querySelector("#target").value.trim();

  if (!product || !customer || !target) return;

  orders.unshift({
    code: "VD" + Date.now().toString().slice(-7),
    name: product.name,
    price: product.price,
    customer,
    target,
    status: "Menunggu demo"
  });

  document.querySelector("#order-dialog").close();
  form.reset();
  renderOrders();
});

function renderOrders() {
  document.querySelector("#order-count").textContent =
    `${orders.length} pesanan`;

  document.querySelector("#orders").innerHTML = orders.length
    ? orders.map(order => `
      <article class="order">
        <div>
          <b>${order.name}</b>
          <small>${order.code} · ${order.customer}</small>
          <small>Tujuan: ${order.target}</small>
        </div>
        <div class="order-right">
          <b>${rupiah(order.price)}</b>
          <small>${order.status}</small>
        </div>
      </article>
    `).join("")
    : '<p class="empty">Belum ada pesanan.</p>';
}

renderOrders();
loadProducts();
