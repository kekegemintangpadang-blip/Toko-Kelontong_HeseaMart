/**
 * homePage.js
 * Peningkatan Beranda Hesea Mart:
 * - Pencarian produk langsung & filter kategori instan
 * - Etalase produk unggulan/terlaris dengan Quick-View & Tambah ke Keranjang
 * - Pintasan ke Pesanan Saya (Pick-up) & Cek Kasbon Pelanggan
 */

(function () {
  // 1. Injeksi CSS komponen beranda agar selaras dengan variables.css & customer.css
  if (!document.getElementById('hesea-home-enhanced-styles')) {
    const style = document.createElement('style');
    style.id = 'hesea-home-enhanced-styles';
    style.textContent = `
      .hm-home-section {
        max-width: 1140px;
        margin: 28px auto;
        padding: 0 20px;
      }
      .hm-quick-services {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 14px;
        margin-bottom: 28px;
      }
      @media (max-width: 768px) {
        .hm-quick-services { grid-template-columns: 1fr; }
      }
      .hm-service-card {
        background: var(--surface-color, #ffffff);
        border: 1px solid var(--border-color, #e2e8f0);
        border-radius: 14px;
        padding: 16px 18px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        text-decoration: none;
        color: var(--text-color, #0f172a);
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      }
      .hm-service-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06);
        border-color: var(--primary-color, #16a34a);
      }
      .hm-service-title {
        font-weight: 700;
        font-size: 0.96rem;
        margin-bottom: 3px;
      }
      .hm-service-desc {
        font-size: 0.83rem;
        color: var(--text-muted, #475569);
        line-height: 1.4;
      }
      .hm-service-arrow {
        width: 34px;
        height: 34px;
        border-radius: 10px;
        background: #dcfce7;
        color: #15803d;
        display: grid;
        place-items: center;
        font-weight: 800;
        flex-shrink: 0;
      }

      /* Search & Filter Toolbar */
      .hm-showcase-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        gap: 16px;
        margin-bottom: 16px;
        flex-wrap: wrap;
      }
      .hm-showcase-header h2 {
        margin: 0 0 4px;
        font-size: 1.4rem;
        color: var(--text-color, #0f172a);
      }
      .hm-showcase-header p {
        margin: 0;
        font-size: 0.9rem;
        color: var(--text-muted, #475569);
      }
      .hm-home-search-box {
        display: flex;
        gap: 8px;
        flex: 1;
        max-width: 440px;
        min-width: 250px;
      }
      .hm-home-search-input {
        flex: 1;
        padding: 10px 14px;
        border-radius: 10px;
        border: 1px solid #cbd5e1;
        font-size: 0.92rem;
        outline: none;
        background: #ffffff;
      }
      .hm-home-search-input:focus {
        border-color: var(--primary-color, #16a34a);
        box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.14);
      }
      .hm-home-search-btn {
        padding: 10px 16px;
        border-radius: 10px;
        border: none;
        background: var(--primary-color, #16a34a);
        color: #ffffff;
        font-weight: 600;
        font-size: 0.9rem;
        cursor: pointer;
        white-space: nowrap;
      }
      .hm-home-search-btn:hover {
        background: var(--primary-dark, #15803d);
      }

      /* Category Chips */
      .hm-cat-pills {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 20px;
      }
      .hm-cat-pill {
        padding: 8px 15px;
        border-radius: 999px;
        border: 1px solid var(--border-color, #e2e8f0);
        background: #ffffff;
        color: var(--text-muted, #475569);
        font-size: 0.86rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .hm-cat-pill:hover {
        border-color: var(--primary-color, #16a34a);
        color: var(--primary-dark, #15803d);
      }
      .hm-cat-pill.active {
        background: var(--primary-color, #16a34a);
        color: #ffffff;
        border-color: var(--primary-color, #16a34a);
      }

      /* Product Grid */
      .hm-home-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 16px;
      }
      @media (max-width: 960px) {
        .hm-home-grid { grid-template-columns: repeat(2, 1fr); }
      }
      @media (max-width: 520px) {
        .hm-home-grid { grid-template-columns: 1fr; }
      }
      .hm-prod-card {
        background: var(--surface-color, #ffffff);
        border: 1px solid var(--border-color, #e2e8f0);
        border-radius: 14px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      }
      .hm-prod-card:hover {
        transform: translateY(-3px);
        box-shadow: 0 10px 22px rgba(15, 23, 42, 0.07);
      }
      .hm-prod-thumb {
        background: #f8fafc;
        height: 165px;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 12px;
        position: relative;
        cursor: pointer;
      }
      .hm-prod-thumb img {
        max-width: 100%;
        max-height: 140px;
        object-fit: contain;
        border-radius: 8px;
      }
      .hm-stock-tag {
        position: absolute;
        top: 10px;
        right: 10px;
        font-size: 0.74rem;
        font-weight: 700;
        padding: 3px 9px;
        border-radius: 999px;
      }
      .hm-stock-ok  { background: #dcfce7; color: #15803d; }
      .hm-stock-low { background: #fef3c7; color: #b45309; }
      .hm-stock-out { background: #fee2e2; color: #b91c1c; }

      .hm-prod-body {
        padding: 14px;
        display: flex;
        flex-direction: column;
        flex: 1;
      }
      .hm-prod-cat {
        font-size: 0.76rem;
        font-weight: 600;
        color: #64748b;
        margin-bottom: 4px;
      }
      .hm-prod-name {
        font-size: 0.98rem;
        font-weight: 700;
        color: var(--text-color, #0f172a);
        margin: 0 0 8px;
        line-height: 1.35;
        cursor: pointer;
      }
      .hm-prod-name:hover {
        color: var(--primary-dark, #15803d);
      }
      .hm-prod-price {
        font-size: 1.08rem;
        font-weight: 800;
        color: var(--primary-dark, #15803d);
        margin-top: auto;
        margin-bottom: 12px;
      }
      .hm-prod-price span {
        font-size: 0.8rem;
        font-weight: 500;
        color: #64748b;
      }
      .hm-prod-actions {
        display: flex;
        gap: 8px;
      }
      .hm-btn-detail {
        padding: 8px 11px;
        border-radius: 9px;
        border: 1px solid #cbd5e1;
        background: #f8fafc;
        color: #334155;
        font-size: 0.82rem;
        font-weight: 600;
        cursor: pointer;
      }
      .hm-btn-detail:hover { background: #e2e8f0; }
      .hm-btn-cart {
        flex: 1;
        padding: 8px 12px;
        border-radius: 9px;
        border: none;
        background: var(--primary-color, #16a34a);
        color: #ffffff;
        font-size: 0.84rem;
        font-weight: 600;
        cursor: pointer;
      }
      .hm-btn-cart:hover:not(:disabled) {
        background: var(--primary-dark, #15803d);
      }
      .hm-btn-cart:disabled {
        background: #cbd5e1;
        color: #64748b;
        cursor: not-allowed;
      }

      .hm-showcase-footer {
        margin-top: 24px;
        text-align: center;
      }
      .hm-btn-all-catalog {
        display: inline-block;
        padding: 12px 24px;
        border-radius: 12px;
        background: #f0fdf4;
        border: 1px solid #86efac;
        color: #15803d;
        font-weight: 700;
        font-size: 0.94rem;
        text-decoration: none;
        transition: all 0.15s ease;
      }
      .hm-btn-all-catalog:hover {
        background: #dcfce7;
      }
    `;
    document.head.appendChild(style);
  }

  let selectedCategory = 'all';
  let searchKeyword = '';

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatRupiah(num) {
    if (window.Formatters && typeof window.Formatters.formatCurrency === 'function') {
      return window.Formatters.formatCurrency(num);
    }
    return 'Rp ' + (Number(num) || 0).toLocaleString('id-ID');
  }

  /**
   * Mengambil daftar produk dari StorageService, localStorage, atau dummyData
   */
  function getProductsData() {
    let list = [];

    if (window.StorageService) {
      if (typeof window.StorageService.getProducts === 'function') {
        list = window.StorageService.getProducts() || [];
      } else if (typeof window.StorageService.getAllProducts === 'function') {
        list = window.StorageService.getAllProducts() || [];
      }
    }

    if (!Array.isArray(list) || list.length === 0) {
      const candidateKeys = ['hesea_products', 'heseaMart_products', 'heseamart_products', 'products'];
      for (const key of candidateKeys) {
        try {
          const raw = localStorage.getItem(key);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) {
              list = parsed;
              break;
            }
          }
        } catch (err) {
          // Abaikan
        }
      }
    }

    if ((!Array.isArray(list) || list.length === 0) && window.DUMMY_PRODUCTS) {
      list = window.DUMMY_PRODUCTS;
    }

    return Array.isArray(list) ? list : [];
  }

  /**
   * Menambahkan produk ke keranjang secara kompatibel dengan StorageService & CustomerCommon
   */
  function addProductToCart(product, qty = 1) {
    const id = product.id;
    const nama = product.nama || product.name || 'Produk';
    const harga = Number(product.harga ?? product.price ?? 0);
    const satuan = product.satuan || product.unit || 'pcs';
    const stok = Number(product.stok ?? product.stock ?? 99);

    if (stok <= 0) {
      notify(`${nama} sedang habis stoknya.`, 'error');
      return;
    }

    // 1. Gunakan method StorageService jika tersedia
    if (window.StorageService && typeof window.StorageService.addToCart === 'function') {
      window.StorageService.addToCart(product, qty);
    } else if (window.CustomerCommon && typeof window.CustomerCommon.addToCart === 'function') {
      window.CustomerCommon.addToCart(id, qty);
    } else {
      // 2. Fallback simpan langsung ke localStorage keranjang
      const cartKey = ['hesea_cart', 'heseaMart_cart', 'heseamart_cart', 'cart'].find(
        (k) => localStorage.getItem(k) !== null
      ) || 'hesea_cart';

      let cart = [];
      try {
        cart = JSON.parse(localStorage.getItem(cartKey)) || [];
      } catch (err) {
        cart = [];
      }

      const existingIdx = cart.findIndex((item) => String(item.id || item.productId) === String(id));
      if (existingIdx >= 0) {
        const currentQty = Number(cart[existingIdx].qty || cart[existingIdx].jumlah || 1);
        cart[existingIdx].qty = Math.min(stok, currentQty + qty);
        cart[existingIdx].jumlah = cart[existingIdx].qty;
      } else {
        cart.push({
          id,
          productId: id,
          nama,
          name: nama,
          harga,
          price: harga,
          satuan,
          unit: satuan,
          qty,
          jumlah: qty,
          gambar: product.gambar || product.image || ''
        });
      }

      localStorage.setItem(cartKey, JSON.stringify(cart));
    }

    // Perbarui lencana keranjang di navbar jika fungsi tersedia
    if (window.CustomerCommon && typeof window.CustomerCommon.updateCartBadge === 'function') {
      window.CustomerCommon.updateCartBadge();
    } else {
      updateFallbackCartBadge();
    }

    notify(`${nama} (${qty} ${satuan}) masuk ke keranjang!`, 'success');
  }

  function updateFallbackCartBadge() {
    const badgeEls = document.querySelectorAll('.cart-badge, #cart-count, [data-cart-count]');
    if (badgeEls.length === 0) return;

    const cartKey = ['hesea_cart', 'heseaMart_cart', 'heseamart_cart', 'cart'].find(
      (k) => localStorage.getItem(k) !== null
    );
    if (!cartKey) return;

    try {
      const cart = JSON.parse(localStorage.getItem(cartKey)) || [];
      const totalQty = cart.reduce((sum, item) => sum + Number(item.qty || item.jumlah || 1), 0);
      badgeEls.forEach((el) => {
        el.textContent = totalQty;
      });
    } catch (err) {
      // Abaikan
    }
  }

  function notify(message, type = 'success') {
    if (window.HeseaUI && typeof window.HeseaUI.toast === 'function') {
      window.HeseaUI.toast(message, type, 2600);
    } else {
      alert(message);
    }
  }

  function openProductDetail(product) {
    if (window.HeseaUI && typeof window.HeseaUI.showProductModal === 'function') {
      window.HeseaUI.showProductModal(product, (prod, qty) => {
        addProductToCart(prod, qty);
      });
    } else {
      window.location.href = `katalog.html?search=${encodeURIComponent(product.nama || product.name || '')}`;
    }
  }

  function getProductImageHtml(product) {
    if (window.SVGGenerator && typeof window.SVGGenerator.renderProductImage === 'function') {
      return window.SVGGenerator.renderProductImage(product, 'hm-prod-img');
    }
    const nama = product.nama || product.name || 'Produk';
    const src = product.gambar || product.image || '';
    return `<img src="${escapeHtml(src)}" alt="${escapeHtml(nama)}" loading="lazy" onerror="if(window.HeseaUI) HeseaUI.handleImgError(this, '${escapeHtml(nama)}', '${escapeHtml(product.kategori || product.category || '')}')" />`;
  }

  function matchCategoryGroup(product, groupKey) {
    if (groupKey === 'all') return true;
    const text = `${product.nama || product.name || ''} ${product.kategori || product.category || ''}`.toLowerCase();

    if (groupKey === 'gas-galon') {
      return text.includes('lpg') || text.includes('gas') || text.includes('galon') || text.includes('air');
    }
    if (groupKey === 'sembako') {
      return (
        text.includes('sembako') ||
        text.includes('beras') ||
        text.includes('minyak') ||
        text.includes('telur') ||
        text.includes('gula') ||
        text.includes('tepung')
      );
    }
    if (groupKey === 'mie-makanan') {
      return (
        text.includes('mi ') ||
        text.includes('mie') ||
        text.includes('indomie') ||
        text.includes('makanan') ||
        text.includes('snack') ||
        text.includes('roti') ||
        text.includes('biskuit')
      );
    }
    if (groupKey === 'rokok-minuman') {
      return (
        text.includes('rokok') ||
        text.includes('minuman') ||
        text.includes('kopi') ||
        text.includes('teh') ||
        text.includes('susu')
      );
    }
    if (groupKey === 'atk') {
      return (
        text.includes('tulis') ||
        text.includes('atk') ||
        text.includes('buku') ||
        text.includes('pulpen') ||
        text.includes('pena')
      );
    }
    return text.includes(groupKey.toLowerCase());
  }

  function renderProductCards(gridEl) {
    const products = getProductsData();

    const filtered = products.filter((p) => {
      if (!matchCategoryGroup(p, selectedCategory)) return false;
      if (!searchKeyword) return true;
      const q = searchKeyword.toLowerCase();
      const nama = String(p.nama || p.name || '').toLowerCase();
      const kat = String(p.kategori || p.category || '').toLowerCase();
      return nama.includes(q) || kat.includes(q);
    });

    // Tampilkan maksimal 8 produk pilihan di beranda agar tetap ringkas
    const displayed = filtered.slice(0, 8);

    if (displayed.length === 0) {
      gridEl.innerHTML = `
        <div style="grid-column: 1 / -1; background:#ffffff; border:1px dashed #cbd5e1; border-radius:14px; padding:32px; text-align:center;">
          <p style="margin:0 0 12px; color:#475569;">Barang dengan kata kunci atau kategori tersebut belum ditemukan di etalase beranda.</p>
          <a href="katalog.html" class="hm-btn-all-catalog">Buka Semua Katalog</a>
        </div>
      `;
      return;
    }

    gridEl.innerHTML = '';
    displayed.forEach((product) => {
      const nama = product.nama || product.name || 'Produk Hesea Mart';
      const kategori = product.kategori || product.category || 'Kebutuhan Harian';
      const harga = Number(product.harga ?? product.price ?? 0);
      const stok = Number(product.stok ?? product.stock ?? 0);
      const minStok = Number(product.minStok ?? product.minStock ?? 5);
      const satuan = product.satuan || product.unit || 'pcs';

      let stockLabel = `Stok: ${stok}`;
      let stockClass = 'hm-stock-ok';
      if (stok <= 0) {
        stockLabel = 'Habis';
        stockClass = 'hm-stock-out';
      } else if (stok <= minStok) {
        stockLabel = `Sisa ${stok}`;
        stockClass = 'hm-stock-low';
      }

      const card = document.createElement('article');
      card.className = 'hm-prod-card';
      card.innerHTML = `
        <div class="hm-prod-thumb" data-action="detail">
          <span class="hm-stock-tag ${stockClass}">${escapeHtml(stockLabel)}</span>
          ${getProductImageHtml(product)}
        </div>
        <div class="hm-prod-body">
          <div class="hm-prod-cat">${escapeHtml(kategori)}</div>
          <h3 class="hm-prod-name" data-action="detail">${escapeHtml(nama)}</h3>
          <div class="hm-prod-price">${formatRupiah(harga)} <span>/ ${escapeHtml(satuan)}</span></div>
          <div class="hm-prod-actions">
            <button type="button" class="hm-btn-detail" data-action="detail">Detail</button>
            <button type="button" class="hm-btn-cart" data-action="add" ${stok <= 0 ? 'disabled' : ''}>
              ${stok > 0 ? '+ Keranjang' : 'Kosong'}
            </button>
          </div>
        </div>
      `;

      card.querySelectorAll('[data-action="detail"]').forEach((el) => {
        el.addEventListener('click', () => openProductDetail(product));
      });
      card.querySelector('[data-action="add"]').addEventListener('click', () => {
        addProductToCart(product, 1);
      });

      gridEl.appendChild(card);
    });
  }

  function initHomePage() {
    // Jika index.html sudah memiliki wadah #featured-products, isi langsung
    const existingGrid =
      document.getElementById('featured-products') ||
      document.getElementById('popular-products') ||
      document.getElementById('home-products');

    // Sisipkan bagian beranda interaktif lengkap
    const section = document.createElement('section');
    section.className = 'hm-home-section';
    section.setAttribute('aria-label', 'Layanan & Etalase Hesea Mart');
    section.innerHTML = `
      <!-- Kartu Pintasan Alur Pelanggan -->
      <div class="hm-quick-services">
        <a href="katalog.html" class="hm-service-card">
          <div>
            <div class="hm-service-title">Pesan Gas LPG &amp; Galon</div>
            <div class="hm-service-desc">Cek stok real-time &amp; pesan online, lalu ambil langsung di toko tanpa antre.</div>
          </div>
          <span class="hm-service-arrow">&rarr;</span>
        </a>
        <a href="pesanan-saya.html" class="hm-service-card">
          <div>
            <div class="hm-service-title">Lacak Status Pesanan</div>
            <div class="hm-service-desc">Pantau status pesanan (Diproses / Siap Diambil) &amp; cetak ulang nota kasir.</div>
          </div>
          <span class="hm-service-arrow">&rarr;</span>
        </a>
        <a href="cek-kasbon.html" class="hm-service-card">
          <div>
            <div class="hm-service-title">Cek Catatan Kasbon</div>
            <div class="hm-service-desc">Khusus warga sekitar Griya Kampus &amp; anak kos untuk cek sisa tagihan.</div>
          </div>
          <span class="hm-service-arrow">&rarr;</span>
        </a>
      </div>

      <!-- Header Pencarian & Etalase -->
      <div class="hm-showcase-header">
        <div>
          <h2>Kebutuhan Harian &amp; Produk Pilihan</h2>
          <p>Buka setiap hari pukul 08.00 – 23.00 WIB &bull; Pembayaran Tunai &amp; QRIS di Toko</p>
        </div>
        <form class="hm-home-search-box" id="hm-home-search-form">
          <input
            type="text"
            id="hm-home-search-input"
            class="hm-home-search-input"
            placeholder="Cari beras, minyak, gas LPG, galon, mi..."
            autocomplete="off"
          />
          <button type="submit" class="hm-home-search-btn">Cari</button>
        </form>
      </div>

      <!-- Filter Kategori Instan -->
      <div class="hm-cat-pills" id="hm-home-cat-pills">
        <button type="button" class="hm-cat-pill active" data-cat="all">Semua Produk</button>
        <button type="button" class="hm-cat-pill" data-cat="gas-galon">Gas LPG &amp; Galon</button>
        <button type="button" class="hm-cat-pill" data-cat="sembako">Beras, Minyak &amp; Telur</button>
        <button type="button" class="hm-cat-pill" data-cat="mie-makanan">Mi Instan &amp; Snack</button>
        <button type="button" class="hm-cat-pill" data-cat="rokok-minuman">Rokok &amp; Minuman</button>
        <button type="button" class="hm-cat-pill" data-cat="atk">Alat Tulis (ATK)</button>
      </div>

      <!-- Grid Produk -->
      <div class="hm-home-grid" id="hm-home-showcase-grid"></div>

      <div class="hm-showcase-footer">
        <a href="katalog.html" class="hm-btn-all-catalog">Lihat Seluruh Katalog Barang &rarr;</a>
      </div>
    `;

    // Pasang ke posisi terbaik di index.html agar tidak menimpa hero banner
    if (existingGrid && existingGrid.parentElement) {
      existingGrid.parentElement.insertBefore(section, existingGrid);
      existingGrid.style.display = 'none';
    } else {
      const mainEl = document.querySelector('main');
      const footerEl = document.querySelector('footer');
      if (mainEl) {
        mainEl.appendChild(section);
      } else if (footerEl && footerEl.parentElement) {
        footerEl.parentElement.insertBefore(section, footerEl);
      } else {
        document.body.appendChild(section);
      }
    }

    const gridEl = document.getElementById('hm-home-showcase-grid');
    const searchForm = document.getElementById('hm-home-search-form');
    const searchInput = document.getElementById('hm-home-search-input');
    const catButtons = section.querySelectorAll('.hm-cat-pill');

    catButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        catButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        selectedCategory = btn.dataset.cat || 'all';
        renderProductCards(gridEl);
      });
    });

    searchInput.addEventListener('input', (e) => {
      searchKeyword = e.target.value.trim();
      renderProductCards(gridEl);
    });

    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      searchKeyword = searchInput.value.trim();
      renderProductCards(gridEl);
    });

    renderProductCards(gridEl);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHomePage);
  } else {
    initHomePage();
  }
})();