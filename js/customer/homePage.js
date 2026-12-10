/** homePage.js - Beranda Hesea Mart */
(function () {
  const DEFAULT_CATS = [
    ['all', '🛒', 'Semua', 'Semua barang'],
    ['sembako', '🍚', 'Sembako', 'Beras, minyak, bumbu'],
    ['minuman', '🥤', 'Minuman', 'Susu, air, teh, kopi'],
    ['makanan', '🍜', 'Makanan', 'Mi instan, snack, roti'],
    ['kebutuhan rumah tangga', '🧴', 'Kebutuhan Rumah Tangga', 'Sabun, kebersihan, mandi'],
    ['gas dan air galon', '🔥', 'Gas dan Air Galon', 'LPG, air galon'],
    ['perlengkapan lainnya', '📦', 'Perlengkapan Lainnya', 'Kebutuhan rumah & toko']
  ];
  const CART_KEYS = ['hesea_cart', 'heseaMart_cart', 'heseamart_cart', 'cart'];
  const EXTRA_ICONS = ['🏷️', '✏️', '🛍️', '⭐'];

  const css = `
  @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&display=swap');
  .hm-home{max-width:1140px;margin:20px auto 40px;padding:0 16px;color:#0f172a}
  .hm-home h2{margin:0 0 4px;font-size:1.5rem}
  .hm-home p{margin:0;color:#475569;font-size:.9rem}
  .hm-search{width:100%;box-sizing:border-box;margin:12px 0;padding:13px 16px;font-size:1rem;border:2px solid #15803d;border-radius:12px}
  .hm-cats{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin-bottom:18px}
  .hm-cat{display:flex;flex-direction:column;align-items:center;gap:4px;padding:14px 8px;background:#fff;color:#0f172a;border:2px solid #e2e8f0;border-radius:14px;font-weight:700;cursor:pointer}
  .hm-cat.active{background:#dcfce7;border-color:#15803d}
  .hm-cat i{font-style:normal;font-size:1.8rem}
  .hm-cat small{font-weight:400;font-size:.72rem;color:#475569}
  .hm-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
  .hm-card{display:flex;flex-direction:column;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px}
  .hm-info{cursor:pointer;flex:1;background:none;border:0;padding:0;text-align:left;color:inherit;font:inherit}
  .hm-thumb{display:flex;align-items:center;justify-content:center;height:140px;background:#ffffff;border-radius:14px;overflow:hidden}
  .hm-thumb img,.hm-thumb svg,.hm-info img,.hm-info svg{display:block;width:100%;height:120px;object-fit:contain;background:#ffffff}
  .hm-name{display:block;margin:8px 0 4px;font-weight:600}
  .hm-price{font-weight:800;font-size:1.1rem}
  .hm-stock{display:block;font-size:.78rem;color:#64748b;margin:2px 0 10px}
  .hm-btn{min-height:42px;padding:8px 16px;border:0;border-radius:10px;background:#15803d;color:#fff;font-weight:700;cursor:pointer}
  .hm-btn:disabled{background:#e2e8f0;color:#94a3b8;cursor:not-allowed}
  .hm-links{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:24px}
  .hm-links a{padding:12px 18px;border:1px solid #cbd5e1;border-radius:10px;color:#0f172a;text-decoration:none;font-weight:600}
  .hm-modal{position:fixed;inset:0;z-index:9999;display:none;place-items:center;padding:16px;background:rgba(15,23,42,.55)}
  .hm-modal.open{display:grid}
  .hm-box{width:100%;max-width:420px;max-height:90vh;overflow:auto;background:#fff;border-radius:16px;padding:20px;box-sizing:border-box}
  .hm-box img,.hm-box svg{display:block;width:100%;height:160px;object-fit:contain;background:#ffffff}
  .hm-row{display:flex;gap:10px;align-items:center;margin-top:14px}
  .hm-qty{width:40px;height:42px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;font-size:1.1rem;cursor:pointer}
  @media(max-width:700px){.hm-grid{grid-template-columns:repeat(2,1fr)}.hm-cat small{display:none}}
  /* Tampilan */
  .hm-hero{background:linear-gradient(120deg,#14532d,#15803d);border-radius:24px;padding:36px 20px;text-align:center}
  .hm-hero h2{color:#fff;font-size:2rem;margin-bottom:6px}
  .hm-hero p{color:#dcfce7}
  .hm-hero .hm-search{display:block;max-width:600px;margin:20px auto 0;border:0;border-radius:999px;padding:15px 22px;box-shadow:0 8px 20px rgba(0,0,0,.2)}
  .hm-cats{margin:20px 0 28px;gap:14px}
  .hm-cat{border:3px solid transparent;border-radius:20px;padding:18px 8px;background:var(--bg)}
  .hm-cat:nth-child(6n+1){--bg:#dcfce7}.hm-cat:nth-child(6n+2){--bg:#ffedd5}.hm-cat:nth-child(6n+3){--bg:#fef9c3}
  .hm-cat:nth-child(6n+4){--bg:#fee2e2}.hm-cat:nth-child(6n+5){--bg:#e0f2fe}.hm-cat:nth-child(6n){--bg:#f3e8ff}
  .hm-cat.active{background:var(--bg);border-color:#15803d}
  .hm-cat i{display:grid;place-items:center;width:58px;height:58px;border-radius:50%;background:#fff;margin-bottom:4px}
  .hm-grid{gap:18px}
  .hm-card{border:0;border-radius:20px;box-shadow:0 4px 18px rgba(20,83,45,.1)}
  .hm-card:hover{box-shadow:0 10px 28px rgba(20,83,45,.2)}
  .hm-thumb{height:140px;background:#ffffff;border-radius:14px}
  .hm-info img,.hm-info svg{height:120px;background:#ffffff;border-radius:14px}
  .hm-price{color:#15803d;font-size:1.2rem}
  .hm-btn{border-radius:999px}
  .hm-title{margin:32px 0 14px;font-size:1.35rem;color:#14532d}
  .hm-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:0;padding:0;list-style:none}
  .hm-steps li{background:#f0fdf4;border-radius:16px;padding:16px;color:#475569}
  .hm-steps b{display:block;color:#14532d;margin-bottom:4px}
  .hm-links{display:grid;grid-template-columns:1fr 1fr;margin-top:0}
  .hm-links a{padding:20px;border:0;border-radius:16px;background:#e0f2fe}
  .hm-links small{display:block;font-weight:400;color:#475569;margin-top:4px}
  @media(max-width:700px){.hm-hero h2{font-size:1.5rem}.hm-grid{gap:10px}.hm-steps,.hm-links{grid-template-columns:1fr}}
  /* Gaya warung hangat */
  .hm-home{background:#fff8e7;max-width:1180px;padding:0 20px 28px;border-radius:24px;color:#3f2a14}
  .hm-hero{position:relative;margin:0 -20px;padding:62px 20px 36px;border-radius:24px 24px 0 0;background:#1f5c3a}
  .hm-hero::before{content:"";position:absolute;left:0;right:0;top:0;height:34px;border-radius:24px 24px 0 0;background:repeating-linear-gradient(90deg,#c8372d 0 40px,#fff3d6 40px 80px)}
  .hm-hero::after{content:"";position:absolute;left:0;right:0;top:34px;height:14px;background:radial-gradient(circle at 20px 0,#c8372d 19px,transparent 20px) 0 0/80px 14px,radial-gradient(circle at 20px 0,#fff3d6 19px,transparent 20px) 40px 0/80px 14px}
  .hm-hero h2,.hm-title,.hm-price{font-family:'Baloo 2',system-ui,sans-serif}
  .hm-hero h2{font-size:2.3rem;color:#ffd75e}
  .hm-title{color:#8a3b12;font-size:1.6rem}
  .hm-steps li{background:#fff;border:2px dashed #e0b566}
  .hm-steps b{color:#8a3b12}
  .hm-cat{box-shadow:0 5px 0 #e6c88f;background:#fff}
  .hm-cat.active{background:#ffe8a3;border-color:#c8372d}
  .hm-card{border:2px solid #f0dcb4;box-shadow:0 5px 0 #f0dcb4}
  .hm-thumb{background:#ffffff;border:1px solid #f3e4c3}
  .hm-info img,.hm-info svg{background:#ffffff}
  .hm-price{color:#c8372d;font-size:1.35rem}
  .hm-btn{background:#1f5c3a}
  .hm-links a{background:#fff;border:2px solid #f0dcb4}`;

  let category = 'all';
  let keyword = '';
  let products = [];
  let active = null;
  let qty = 1;

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  const rupiah = (n) => {
    if (typeof window.formatRupiah === 'function') return window.formatRupiah(n);
    if (window.Formatters?.formatCurrency) return window.Formatters.formatCurrency(n);
    return 'Rp ' + (Number(n) || 0).toLocaleString('id-ID');
  };

  const info = (p) => ({
    id: p.id,
    nama: p.nama || p.name || 'Produk',
    kategori: (p.kategori || p.category || '').trim(),
    harga: Number(p.hargaJual ?? p.harga_jual ?? p.harga ?? p.price ?? 0),
    stok: Number(p.stok ?? p.stock ?? 0),
    satuan: p.satuan || p.unit || 'pcs',
    deskripsi: p.deskripsi || p.description || 'Ambil langsung di toko, bayar tunai atau QRIS.',
    gambar: (p.gambar || p.image || '').trim()
  });

  function readList(key) {
    try {
      const list = JSON.parse(localStorage.getItem(key));
      return Array.isArray(list) ? list : [];
    } catch (err) {
      return [];
    }
  }

  function extractArray(payload) {
    if (Array.isArray(payload)) return payload;
    if (payload && typeof payload === 'object') {
      for (const prop of ['data', 'products', 'items', 'rows', 'result']) {
        if (Array.isArray(payload[prop])) return payload[prop];
      }
    }
    return [];
  }

  async function loadProducts() {
    const s = window.StorageService;
    let list = [];
    try {
      if (s?.getProducts) list = extractArray(await s.getProducts());
      else if (s?.getAllProducts) list = extractArray(await s.getAllProducts());
    } catch (err) {
      console.error('Gagal mengambil produk lewat StorageService:', err);
    }

    if (!list.length) {
      try {
        const res = await fetch('http://localhost:3000/api/products');
        if (res.ok) list = extractArray(await res.json());
      } catch (err) {
        console.error('Gagal fetch langsung ke /api/products:', err);
      }
    }

    if (!list.length) {
      for (const key of ['hesea_products', 'heseaMart_products', 'heseamart_products', 'products']) {
        const found = extractArray(readList(key));
        if (found.length) {
          list = found;
          break;
        }
      }
    }

    if (!list.length && window.DUMMY_PRODUCTS) {
      list = extractArray(window.DUMMY_PRODUCTS);
    }

    products = list;
  }

  function getCategories() {
    const cats = [...DEFAULT_CATS];
    const seen = new Set(cats.map((c) => c[0].toLowerCase()));
    let extraIdx = 0;

    products.forEach((p) => {
      const kat = info(p).kategori;
      if (!kat) return;
      const key = kat.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        cats.push([
          key,
          EXTRA_ICONS[extraIdx % EXTRA_ICONS.length],
          kat,
          'Kategori produk'
        ]);
        extraIdx += 1;
      }
    });

    return cats;
  }

  function renderCategories(section, grid) {
    const container = section.querySelector('.hm-cats');
    if (!container) return;
    const cats = getCategories();
    if (!cats.some((c) => c[0].toLowerCase() === category.toLowerCase())) {
      category = 'all';
    }

    container.innerHTML = cats.map(([key, icon, label, hint]) => `
      <button type="button" class="hm-cat${key.toLowerCase() === category.toLowerCase() ? ' active' : ''}" data-cat="${esc(key)}">
        <i aria-hidden="true">${icon}</i>${esc(label)}<small>${esc(hint)}</small>
      </button>`).join('');

    container.querySelectorAll('.hm-cat').forEach((btn) => {
      btn.addEventListener('click', () => {
        const currentActive = container.querySelector('.hm-cat.active');
        if (currentActive) currentActive.classList.remove('active');
        btn.classList.add('active');
        category = (btn.dataset.cat || 'all').toLowerCase();
        const shelves = section.querySelector('#hm-shelves');
        if (shelves) shelves.hidden = keyword !== '' || category !== 'all';
        render(grid);
      });
    });
  }

  function fallbackSvg(d) {
    if (window.SVGGenerator?.renderProductImage) {
      return window.SVGGenerator.renderProductImage(d, 'hm-prod-img');
    }
    if (typeof buatIlustrasiProduk === 'function') {
      const src = buatIlustrasiProduk(d.kategori, d.nama);
      if (src) return `<img src="${esc(src)}" alt="${esc(d.nama)}" loading="lazy">`;
    }
    return '';
  }

  function appendImageTo(target, p) {
    const d = info(p);
    target.innerHTML = '';

    const mountFallback = () => {
      target.innerHTML = '';
      const fb = fallbackSvg(d);
      if (!fb) return;
      const frag = document.createRange().createContextualFragment(fb);
      target.appendChild(frag);
    };

    if (!d.gambar) {
      mountFallback();
      return;
    }

    const img = document.createElement('img');
    img.src = d.gambar;
    img.alt = d.nama;
    img.loading = 'lazy';
    img.addEventListener('error', mountFallback, { once: true });
    target.appendChild(img);
  }

  function notify(message, type = 'success') {
    if (typeof window.showToast === 'function') window.showToast(message, type === 'error');
    else if (window.HeseaUI?.toast) window.HeseaUI.toast(message, type, 2600);
    else alert(message);
  }

  async function addToCart(p, amount) {
    const d = info(p);
    if (d.stok <= 0) return notify(`${d.nama} sedang habis.`, 'error');
    const n = Math.min(d.stok, amount);
    const key = CART_KEYS.find((k) => localStorage.getItem(k) !== null) || 'hesea_cart';

    if (window.StorageService?.addToCart) {
      await window.StorageService.addToCart(d.id, n);
    } else if (window.CustomerCommon?.addToCart) {
      window.CustomerCommon.addToCart(d.id, n);
    } else {
      const cart = readList(key);
      let item = cart.find((i) => String(i.id || i.productId) === String(d.id));
      if (!item) {
        item = {
          id: d.id,
          productId: d.id,
          nama: d.nama,
          name: d.nama,
          harga: d.harga,
          price: d.harga,
          satuan: d.satuan,
          unit: d.satuan,
          qty: 0,
          gambar: d.gambar
        };
        cart.push(item);
      }
      item.qty = item.jumlah = Math.min(d.stok, Number(item.qty || item.jumlah || 0) + n);
      localStorage.setItem(key, JSON.stringify(cart));
    }

    if (typeof window.updateCartBadge === 'function') window.updateCartBadge();
    else if (window.CustomerCommon?.updateCartBadge) window.CustomerCommon.updateCartBadge();
    else {
      const total = readList(key).reduce((sum, i) => sum + Number(i.qty || i.jumlah || 1), 0);
      document.querySelectorAll('.cart-badge, #cart-count, [data-cart-count]')
        .forEach((el) => { el.textContent = total; });
    }
    notify(`${d.nama} (${n} ${d.satuan}) masuk ke keranjang!`);
  }

  function render(grid) {
    if (!products.length) {
      grid.innerHTML =
        '<p style="grid-column:1/-1">Data produk belum tersedia. Cek apakah tabel <code>products</code> di database sudah terisi dan endpoint <code>/api/products</code> mengembalikan daftar produk.</p>';
      return;
    }

    const q = keyword.toLowerCase();
    const list = products.filter((p) => {
      const d = info(p);
      const matchCat = category === 'all' || d.kategori.toLowerCase() === category;
      const text = `${d.nama} ${d.kategori} ${d.deskripsi}`.toLowerCase();
      return matchCat && text.includes(q);
    });

    grid.innerHTML = list.length
      ? ''
      : '<p style="grid-column:1/-1">Barang tidak ditemukan. Coba kata atau kategori lain.</p>';
    list.forEach((p) => grid.appendChild(makeCard(p)));
  }

  function makeCard(p) {
    const d = info(p);
    const card = document.createElement('article');
    card.className = 'hm-card';

    const infoBtn = document.createElement('button');
    infoBtn.type = 'button';
    infoBtn.className = 'hm-info';

    const imgWrap = document.createElement('div');
    imgWrap.className = 'hm-thumb';
    appendImageTo(imgWrap, p);

    const nameEl = document.createElement('span');
    nameEl.className = 'hm-name';
    nameEl.textContent = d.nama;

    const priceEl = document.createElement('span');
    priceEl.className = 'hm-price';
    priceEl.textContent = rupiah(d.harga);

    const stockEl = document.createElement('span');
    stockEl.className = 'hm-stock';
    stockEl.textContent = d.stok > 0 ? `Stok ${d.stok} ${d.satuan}` : 'Habis';

    infoBtn.append(imgWrap, nameEl, priceEl, stockEl);
    infoBtn.addEventListener('click', () => openDetail(p));

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'hm-btn';
    addBtn.textContent = '+ Keranjang';
    if (d.stok <= 0) addBtn.disabled = true;
    addBtn.addEventListener('click', () => addToCart(p, 1));

    card.append(infoBtn, addBtn);
    return card;
  }

  function openDetail(p) {
    const d = info(p);
    const modal = document.getElementById('hm-modal');
    if (!modal) return;
    const $ = (id) => modal.querySelector(id);
    active = p;
    qty = 1;
    appendImageTo($('#hm-img'), p);
    $('#hm-title').textContent = d.nama;
    $('#hm-price').textContent = `${rupiah(d.harga)} / ${d.satuan}`;
    $('#hm-desc').textContent = d.deskripsi;
    $('#hm-val').textContent = qty;
    $('#hm-add').disabled = d.stok <= 0;
    modal.classList.add('open');
  }

  function createModal() {
    const modal = document.createElement('div');
    modal.id = 'hm-modal';
    modal.className = 'hm-modal';
    modal.innerHTML = `
      <div class="hm-box" role="dialog" aria-modal="true">
        <div id="hm-img"></div>
        <h3 id="hm-title"></h3>
        <strong id="hm-price"></strong>
        <p id="hm-desc"></p>
        <div class="hm-row">
          <button type="button" class="hm-qty" id="hm-min">−</button>
          <strong id="hm-val">1</strong>
          <button type="button" class="hm-qty" id="hm-plus">+</button>
          <button type="button" class="hm-btn" id="hm-add" style="flex:1">+ Keranjang</button>
        </div>
        <div class="hm-row"><button type="button" class="hm-qty" id="hm-close" style="width:100%">Tutup</button></div>
      </div>`;
    document.body.appendChild(modal);

    const close = () => modal.classList.remove('open');
    const setQty = (n) => {
      if (!active) return;
      qty = Math.max(1, Math.min(info(active).stok || 1, n));
      modal.querySelector('#hm-val').textContent = qty;
    };
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    modal.querySelector('#hm-close').addEventListener('click', close);
    modal.querySelector('#hm-min').addEventListener('click', () => setQty(qty - 1));
    modal.querySelector('#hm-plus').addEventListener('click', () => setQty(qty + 1));
    modal.querySelector('#hm-add').addEventListener('click', () => {
      if (active) addToCart(active, qty);
      close();
    });
  }

  async function init() {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    const section = document.createElement('section');
    section.className = 'hm-home';
    section.innerHTML = `
      <div class="hm-hero">
        <h2>Halo, mau belanja apa hari ini?</h2>
        <p>Pesan online, ambil di toko. Buka 08.00–23.00 WIB, bayar tunai atau QRIS.</p>
        <input type="search" class="hm-search" placeholder="Cari beras, minyak, gas, galon, mi..." aria-label="Cari barang">
      </div>
      <div id="hm-shelves">
        <div><h3 class="hm-title">Belanja hemat</h3><div class="hm-grid" id="hm-cheap"></div></div>
        <div><h3 class="hm-title">Buruan, stok menipis</h3><div class="hm-grid" id="hm-low"></div></div>
      </div>
      <h3 class="hm-title">Kategori</h3>
      <div class="hm-cats"></div>
      <h3 class="hm-title" style="margin-top:0">Daftar barang</h3>
      <div class="hm-grid" id="hm-main-grid"></div>
      <h3 class="hm-title">Cara belanja</h3>
      <ol class="hm-steps">
        <li><b>1. Pilih barang</b>Masukkan ke keranjang.</li>
        <li><b>2. Kirim pesanan</b>Selesaikan dari keranjang.</li>
        <li><b>3. Ambil di toko</b>Bayar tunai atau QRIS.</li>
      </ol>
      <h3 class="hm-title">Layanan pelanggan</h3>
      <div class="hm-links">
        <a href="pesanan-saya.html">Lacak pesanan<small>Cek apakah sudah siap diambil.</small></a>
        <a href="cek-kasbon.html">Cek kasbon<small>Lihat sisa tagihanmu.</small></a>
      </div>`;

    const old = [...document.querySelectorAll('h2, h3')]
      .filter((h) => /Kategori Produk|Produk Kebutuhan Sehari|Jam Operasional/i.test(h.textContent))
      .map((h) => h.closest('section'))
      .filter(Boolean);
    if (old.length) old[0].before(section);
    else (document.querySelector('main') || document.body).appendChild(section);
    old.forEach((el) => { el.style.display = 'none'; });
    createModal();

    const grid = section.querySelector('#hm-main-grid');
    section.querySelector('.hm-search').addEventListener('input', (e) => {
      keyword = e.target.value.trim();
      section.querySelector('#hm-shelves').hidden = keyword !== '' || category !== 'all';
      render(grid);
    });

    await loadProducts();
    renderCategories(section, grid);
    render(grid);

    const ready = products.filter((p) => info(p).stok > 0);
    const fill = (id, list) => {
      const el = section.querySelector(id);
      if (!el) return;
      list.slice(0, 4).forEach((p) => el.appendChild(makeCard(p)));
      el.parentElement.hidden = !list.length;
    };
    fill('#hm-cheap', [...ready].sort((a, b) => info(a).harga - info(b).harga));
    fill('#hm-low', ready.filter((p) => info(p).stok <= 5));

    const cart = document.querySelector('a[href*="keranjang"], a[href*="cart"]');
    if (cart) {
      const float = document.createElement('a');
      float.href = cart.href;
      float.textContent = '🛒 Lihat keranjang';
      float.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:999;padding:14px 20px;border-radius:999px;background:#c8372d;color:#fff;font-weight:700;text-decoration:none;box-shadow:0 6px 18px rgba(0,0,0,.25)';
      document.body.appendChild(float);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();