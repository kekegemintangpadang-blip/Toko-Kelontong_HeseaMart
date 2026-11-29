/**
 * uiFeedback.js
 * Komponen UI Global Hesea Mart:
 * 1. HeseaUI.toast(pesan, tipe, durasi)
 * 2. HeseaUI.confirm({ title, message, confirmText, cancelText, danger })
 * 3. HeseaUI.showProductModal(produk, callbackTambahKeranjang)
 * 4. HeseaUI.handleImgError(imgElement, namaProduk, kategori)
 */

(function () {
  if (window.HeseaUI) return;

  // 1. Injeksi CSS otomatis agar langsung rapi tanpa file CSS tambahan
  const style = document.createElement('style');
  style.id = 'hesea-ui-feedback-styles';
  style.textContent = `
    #hesea-toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 99999;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 360px;
      width: calc(100% - 40px);
      pointer-events: none;
    }
    .hesea-toast {
      pointer-events: auto;
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 16px;
      border-radius: 12px;
      background: #ffffff;
      color: #1e293b;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.14);
      border-left: 5px solid #16a34a;
      font-family: inherit;
      font-size: 0.92rem;
      line-height: 1.4;
      animation: heseaSlideIn 0.25s ease forwards;
    }
    .hesea-toast.success { border-left-color: #16a34a; }
    .hesea-toast.error   { border-left-color: #dc2626; }
    .hesea-toast.warning { border-left-color: #d97706; }
    .hesea-toast.info    { border-left-color: #2563eb; }
    .hesea-toast-icon {
      font-size: 1.15rem;
      line-height: 1.2;
      flex-shrink: 0;
    }
    .hesea-toast-body { flex: 1; }
    .hesea-toast-close {
      background: none;
      border: none;
      color: #94a3b8;
      cursor: pointer;
      font-size: 1.1rem;
      padding: 0 2px;
      line-height: 1;
    }
    .hesea-toast-close:hover { color: #334155; }

    /* Overlay & Modal Umum */
    .hesea-modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.55);
      backdrop-filter: blur(2px);
      z-index: 99990;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      animation: heseaFadeIn 0.2s ease;
    }
    .hesea-modal-card {
      background: #ffffff;
      color: #1e293b;
      border-radius: 16px;
      width: 100%;
      max-width: 440px;
      padding: 24px;
      box-shadow: 0 20px 35px rgba(15, 23, 42, 0.22);
      animation: heseaScaleIn 0.2s ease;
    }
    .hesea-modal-card.product-modal {
      max-width: 680px;
      padding: 0;
      overflow: hidden;
    }
    .hesea-modal-title {
      margin: 0 0 8px;
      font-size: 1.15rem;
      font-weight: 700;
      color: #0f172a;
    }
    .hesea-modal-text {
      margin: 0 0 20px;
      font-size: 0.94rem;
      color: #475569;
      line-height: 1.55;
    }
    .hesea-modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }
    .hesea-btn {
      padding: 10px 18px;
      border-radius: 10px;
      font-size: 0.9rem;
      font-weight: 600;
      cursor: pointer;
      border: 1px solid transparent;
      transition: all 0.15s ease;
    }
    .hesea-btn-secondary {
      background: #f1f5f9;
      color: #334155;
      border-color: #e2e8f0;
    }
    .hesea-btn-secondary:hover { background: #e2e8f0; }
    .hesea-btn-primary {
      background: var(--primary-color, var(--primary, #16a34a));
      color: #ffffff;
    }
    .hesea-btn-primary:hover { filter: brightness(0.92); }
    .hesea-btn-danger {
      background: #dc2626;
      color: #ffffff;
    }
    .hesea-btn-danger:hover { background: #b91c1c; }

    /* Quick-View Produk */
    .hesea-qv-grid {
      display: grid;
      grid-template-columns: 1fr 1.15fr;
    }
    @media (max-width: 640px) {
      .hesea-qv-grid { grid-template-columns: 1fr; }
    }
    .hesea-qv-media {
      background: #f8fafc;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      min-height: 240px;
      border-right: 1px solid #f1f5f9;
    }
    .hesea-qv-media img,
    .hesea-qv-media svg {
      max-width: 100%;
      max-height: 220px;
      object-fit: contain;
      border-radius: 10px;
    }
    .hesea-qv-content {
      padding: 24px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      position: relative;
    }
    .hesea-qv-close {
      position: absolute;
      top: 14px;
      right: 14px;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: none;
      background: #f1f5f9;
      color: #475569;
      font-size: 1.2rem;
      cursor: pointer;
    }
    .hesea-qv-close:hover { background: #e2e8f0; color: #0f172a; }
    .hesea-qv-badge {
      display: inline-block;
      font-size: 0.75rem;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 999px;
      background: #dcfce7;
      color: #15803d;
      margin-bottom: 8px;
      width: fit-content;
    }
    .hesea-qv-price {
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--primary-color, var(--primary, #16a34a));
      margin: 8px 0 12px;
    }
    .hesea-qv-price span {
      font-size: 0.88rem;
      font-weight: 500;
      color: #64748b;
    }
    .hesea-qv-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 14px;
      font-size: 0.84rem;
    }
    .hesea-qv-chip {
      background: #f1f5f9;
      color: #334155;
      padding: 4px 10px;
      border-radius: 8px;
    }
    .hesea-qv-qty-row {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-top: 16px;
    }
    .hesea-qv-qty-box {
      display: inline-flex;
      align-items: center;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      overflow: hidden;
    }
    .hesea-qv-qty-box button {
      width: 34px;
      height: 36px;
      border: none;
      background: #f8fafc;
      font-size: 1.1rem;
      cursor: pointer;
    }
    .hesea-qv-qty-box input {
      width: 46px;
      height: 36px;
      border: none;
      text-align: center;
      font-weight: 600;
      font-size: 0.95rem;
    }

    @keyframes heseaSlideIn {
      from { opacity: 0; transform: translateX(24px); }
      to   { opacity: 1; transform: translateX(0); }
    }
    @keyframes heseaFadeIn {
      from { opacity: 0; }
      to   { opacity: 1; }
    }
    @keyframes heseaScaleIn {
      from { opacity: 0; transform: scale(0.95); }
      to   { opacity: 1; transform: scale(1); }
    }
  `;
  document.head.appendChild(style);

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatRupiah(angka) {
    const num = Number(angka) || 0;
    return 'Rp ' + num.toLocaleString('id-ID');
  }

  function getToastContainer() {
    let container = document.getElementById('hesea-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'hesea-toast-container';
      document.body.appendChild(container);
    }
    return container;
  }

  const HeseaUI = {
    /**
     * Menampilkan notifikasi toast di pojok kanan atas
     * @param {string} message - Isi pesan
     * @param {'success'|'error'|'warning'|'info'} type - Jenis notifikasi
     * @param {number} duration - Durasi tampil dalam milidetik
     */
    toast(message, type = 'success', duration = 3000) {
      const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
      };
      const container = getToastContainer();
      const toastEl = document.createElement('div');
      toastEl.className = `hesea-toast ${type}`;
      toastEl.innerHTML = `
        <span class="hesea-toast-icon">${icons[type] || icons.info}</span>
        <div class="hesea-toast-body">${escapeHtml(message)}</div>
        <button type="button" class="hesea-toast-close" aria-label="Tutup">&times;</button>
      `;

      const removeToast = () => {
        toastEl.style.opacity = '0';
        toastEl.style.transform = 'translateX(20px)';
        toastEl.style.transition = 'all 0.2s ease';
        setTimeout(() => toastEl.remove(), 200);
      };

      toastEl.querySelector('.hesea-toast-close').addEventListener('click', removeToast);
      container.appendChild(toastEl);

      if (duration > 0) {
        setTimeout(removeToast, duration);
      }
    },

    /**
     * Modal konfirmasi kustom pengganti window.confirm()
     * Mengembalikan Promise<boolean>
     */
    confirm({
      title = 'Konfirmasi Tindakan',
      message = 'Apakah Anda yakin ingin melanjutkan?',
      confirmText = 'Ya, Lanjutkan',
      cancelText = 'Batal',
      danger = false
    } = {}) {
      return new Promise((resolve) => {
        const backdrop = document.createElement('div');
        backdrop.className = 'hesea-modal-backdrop';
        backdrop.innerHTML = `
          <div class="hesea-modal-card" role="dialog" aria-modal="true">
            <h3 class="hesea-modal-title">${escapeHtml(title)}</h3>
            <p class="hesea-modal-text">${escapeHtml(message)}</p>
            <div class="hesea-modal-actions">
              <button type="button" class="hesea-btn hesea-btn-secondary" data-action="cancel">${escapeHtml(cancelText)}</button>
              <button type="button" class="hesea-btn ${danger ? 'hesea-btn-danger' : 'hesea-btn-primary'}" data-action="confirm">${escapeHtml(confirmText)}</button>
            </div>
          </div>
        `;

        const close = (result) => {
          backdrop.remove();
          resolve(result);
        };

        backdrop.querySelector('[data-action="cancel"]').addEventListener('click', () => close(false));
        backdrop.querySelector('[data-action="confirm"]').addEventListener('click', () => close(true));
        backdrop.addEventListener('click', (e) => {
          if (e.target === backdrop) close(false);
        });

        document.body.appendChild(backdrop);
      });
    },

    /**
     * Fallback gambar otomatis jika foto di assets/ gagal dimuat
     * Menggunakan generator SVG bawaan toko jika tersedia, atau placeholder SVG bersih
     */
    handleImgError(imgEl, productName = 'Produk', category = 'Sembako') {
      if (!imgEl || imgEl.dataset.fallbackApplied) return;
      imgEl.dataset.fallbackApplied = 'true';

      if (window.SVGGenerator && typeof window.SVGGenerator.generateProductSVG === 'function') {
        const svgMarkup = window.SVGGenerator.generateProductSVG(productName, category);
        imgEl.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgMarkup);
        return;
      }

      const initial = escapeHtml((productName || 'HM').slice(0, 2).toUpperCase());
      const fallbackSvg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
          <rect width="240" height="240" rx="20" fill="#ecfdf5"/>
          <circle cx="120" cy="102" r="42" fill="#16a34a" opacity="0.15"/>
          <text x="120" y="112" text-anchor="middle" font-family="sans-serif" font-size="28" font-weight="bold" fill="#15803d">${initial}</text>
          <text x="120" y="168" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#475569">${escapeHtml(category)}</text>
        </svg>
      `;
      imgEl.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fallbackSvg);
    },

    /**
     * Modal Quick-View Detail Produk
     * @param {Object} product - Objek produk { id, name/nama, category/kategori, price/harga, stock/stok, unit/satuan, description/deskripsi, image/gambar }
     * @param {Function} onAddToCart - Callback (product, qty) => void
     */
    showProductModal(product, onAddToCart) {
      if (!product) return;

      const nama = product.nama || product.name || 'Produk Hesea Mart';
      const kategori = product.kategori || product.category || 'Kebutuhan Harian';
      const harga = product.harga ?? product.price ?? 0;
      const stok = Number(product.stok ?? product.stock ?? 0);
      const satuan = product.satuan || product.unit || 'pcs';
      const deskripsi =
        product.deskripsi ||
        product.description ||
        `Tersedia eceran di Hesea Mart Padang Bulan. Cocok untuk kebutuhan harian rumah tangga maupun anak kos. Pengambilan pesanan langsung di toko (08.00–23.00 WIB).`;
      const gambar = product.gambar || product.image || '';

      const backdrop = document.createElement('div');
      backdrop.className = 'hesea-modal-backdrop';
      backdrop.innerHTML = `
        <div class="hesea-modal-card product-modal" role="dialog" aria-modal="true">
          <div class="hesea-qv-grid">
            <div class="hesea-qv-media">
              <img src="${escapeHtml(gambar)}" alt="${escapeHtml(nama)}" id="hesea-qv-img" />
            </div>
            <div class="hesea-qv-content">
              <button type="button" class="hesea-qv-close" aria-label="Tutup">&times;</button>
              <div>
                <span class="hesea-qv-badge">${escapeHtml(kategori)}</span>
                <h3 class="hesea-modal-title">${escapeHtml(nama)}</h3>
                <div class="hesea-qv-price">${formatRupiah(harga)} <span>/ ${escapeHtml(satuan)}</span></div>
                <div class="hesea-qv-meta">
                  <span class="hesea-qv-chip">Satuan: <strong>${escapeHtml(satuan)}</strong></span>
                  <span class="hesea-qv-chip">Stok: <strong>${stok > 0 ? stok + ' ' + escapeHtml(satuan) : 'Habis'}</strong></span>
                  <span class="hesea-qv-chip">Ambil di Toko</span>
                </div>
                <p class="hesea-modal-text">${escapeHtml(deskripsi)}</p>
              </div>
              <div class="hesea-qv-qty-row">
                <div class="hesea-qv-qty-box">
                  <button type="button" data-qty="minus" ${stok <= 0 ? 'disabled' : ''}>−</button>
                  <input type="number" id="hesea-qv-qty" value="${stok > 0 ? 1 : 0}" min="1" max="${Math.max(stok, 1)}" ${stok <= 0 ? 'disabled' : ''} />
                  <button type="button" data-qty="plus" ${stok <= 0 ? 'disabled' : ''}>+</button>
                </div>
                <button type="button" class="hesea-btn hesea-btn-primary" id="hesea-qv-add" style="flex:1;" ${stok <= 0 ? 'disabled' : ''}>
                  ${stok > 0 ? '+ Masukkan Keranjang' : 'Stok Kosong'}
                </button>
              </div>
            </div>
          </div>
        </div>
      `;

      const imgEl = backdrop.querySelector('#hesea-qv-img');
      if (!gambar) {
        HeseaUI.handleImgError(imgEl, nama, kategori);
      } else {
        imgEl.addEventListener('error', () => HeseaUI.handleImgError(imgEl, nama, kategori));
      }

      const qtyInput = backdrop.querySelector('#hesea-qv-qty');
      backdrop.querySelector('[data-qty="minus"]').addEventListener('click', () => {
        const val = Math.max(1, (parseInt(qtyInput.value, 10) || 1) - 1);
        qtyInput.value = val;
      });
      backdrop.querySelector('[data-qty="plus"]').addEventListener('click', () => {
        const val = Math.min(stok, (parseInt(qtyInput.value, 10) || 1) + 1);
        qtyInput.value = val;
      });

      backdrop.querySelector('#hesea-qv-add').addEventListener('click', () => {
        const qty = Math.min(stok, Math.max(1, parseInt(qtyInput.value, 10) || 1));
        if (typeof onAddToCart === 'function') {
          onAddToCart(product, qty);
        } else {
          HeseaUI.toast(`${nama} (${qty} ${satuan}) ditambahkan ke keranjang!`, 'success');
        }
        backdrop.remove();
      });

      backdrop.querySelector('.hesea-qv-close').addEventListener('click', () => backdrop.remove());
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.remove();
      });

      document.body.appendChild(backdrop);
    }
  };

  window.HeseaUI = HeseaUI;
})();