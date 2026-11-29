// ==========================================================================
// CUSTOMER COMMON: NAVBAR, BADGE KERANJANG, MODAL DETAIL PRODUK & FOOTER
// ==========================================================================

function updateCartBadge() {
  const cart = StorageService.getCart();
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll(".js-cart-count").forEach((el) => {
    el.textContent = totalItems;
  });
}

function getStockStatusBadge(stok) {
  if (stok <= 0) {
    return `<span class="badge badge-danger">Stok Habis</span>`;
  }
  if (stok <= STORE_CONFIG.batasStokMenipis) {
    return `<span class="badge badge-warning">Stok Menipis (${stok})</span>`;
  }
  return `<span class="badge badge-success">Tersedia (${stok})</span>`;
}

function renderProductCardHTML(product) {
  const habis = product.stok <= 0;
  return `
    <article class="product-card">
      <div class="product-thumb" onclick="openProductDetailModal('${product.id}')">
        <img src="${product.gambar}" alt="${escapeHTML(product.nama)}" loading="lazy" />
      </div>
      <div class="product-body">
        <div class="product-meta-top">
          <span class="product-category">${escapeHTML(product.kategori)}</span>
          ${getStockStatusBadge(product.stok)}
        </div>
        <h3 class="product-title" onclick="openProductDetailModal('${product.id}')">
          ${escapeHTML(product.nama)}
        </h3>
        <div class="product-price">${formatRupiah(product.hargaJual)}</div>
        <div class="product-stock-note">
          ${habis ? "Maaf, barang sedang kosong di rak." : `Tersedia di toko: ${product.stok} unit`}
        </div>
        <div class="product-actions">
          <button type="button" class="btn btn-secondary btn-sm" onclick="openProductDetailModal('${product.id}')">
            Detail
          </button>
          <button
            type="button"
            class="btn btn-primary btn-sm"
            ${habis ? "disabled" : ""}
            onclick="handleQuickAddToCart('${product.id}')"
          >
            ${habis ? "Stok Habis" : "+ Pesan"}
          </button>
        </div>
      </div>
    </article>
  `;
}

function handleQuickAddToCart(productId) {
  const res = StorageService.addToCart(productId, 1);
  if (!res.ok) {
    showToast(res.message, true);
    return;
  }
  updateCartBadge();
  showToast(`"${res.product.nama}" ditambahkan ke daftar pesanan.`);
}

function ensureDetailModalExists() {
  if (document.getElementById("product-detail-modal")) return;

  const modalHTML = `
    <div id="product-detail-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="detail-modal-title">
      <div class="modal-box">
        <div class="modal-header">
          <h3 id="detail-modal-title">Detail Produk</h3>
          <button type="button" class="modal-close" onclick="closeProductDetailModal()" aria-label="Tutup">&times;</button>
        </div>
        <div class="modal-body" id="detail-modal-body"></div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", modalHTML);

  document.getElementById("product-detail-modal").addEventListener("click", (e) => {
    if (e.target.id === "product-detail-modal") {
      closeProductDetailModal();
    }
  });
}

function openProductDetailModal(productId) {
  ensureDetailModalExists();
  const product = StorageService.getProductById(productId);
  if (!product) return;

  const habis = product.stok <= 0;
  const body = document.getElementById("detail-modal-body");
  body.innerHTML = `
    <div style="display:grid; grid-template-columns: 1fr 1.2fr; gap: 18px; align-items: start;">
      <div style="background: var(--green-50); border: 1px solid var(--border-color); border-radius: 12px; padding: 14px; text-align:center;">
        <img src="${product.gambar}" alt="${escapeHTML(product.nama)}" style="width:100%; max-height:190px; object-fit:contain;" />
      </div>
      <div>
        <div style="margin-bottom:8px; display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <span class="product-category">${escapeHTML(product.kategori)}</span>
          ${getStockStatusBadge(product.stok)}
        </div>
        <h2 style="font-size:1.25rem; color:var(--text-main); margin-bottom:6px;">${escapeHTML(product.nama)}</h2>
        <div style="font-size:1.4rem; font-weight:800; color:var(--green-900); margin-bottom:10px;">
          ${formatRupiah(product.hargaJual)}
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:14px;">
          ${escapeHTML(product.deskripsi)}
        </p>
        <div class="alert alert-info" style="font-size:0.82rem; padding:9px 12px;">
          <strong>Info Pengambilan:</strong> Pesanan diambil langsung di Hesea Mart (08.00–23.00 WIB).
        </div>
        ${
          habis
            ? `<button type="button" class="btn btn-danger" style="width:100%;" disabled>Stok Habis - Tidak Dapat Dipesan</button>`
            : `
              <div style="display:flex; gap:10px; align-items:center; margin-top:12px;">
                <input type="number" id="modal-order-qty" class="form-control" value="1" min="1" max="${product.stok}" style="width:90px;" />
                <button type="button" class="btn btn-primary" style="flex:1;" onclick="addFromDetailModal('${product.id}')">
                  + Tambah ke Daftar Pesanan
                </button>
              </div>
            `
        }
      </div>
    </div>
  `;

  document.getElementById("product-detail-modal").classList.add("active");
}

function closeProductDetailModal() {
  const modal = document.getElementById("product-detail-modal");
  if (modal) modal.classList.remove("active");
}

function addFromDetailModal(productId) {
  const qtyInput = document.getElementById("modal-order-qty");
  const qty = Math.max(1, Number(qtyInput ? qtyInput.value : 1));
  const res = StorageService.addToCart(productId, qty);
  if (!res.ok) {
    showToast(res.message, true);
    return;
  }
  updateCartBadge();
  closeProductDetailModal();
  showToast(`${qty}x "${res.product.nama}" berhasil masuk ke daftar pesanan.`);
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();

  const toggleBtn = document.getElementById("nav-toggle-btn");
  const navMenu = document.getElementById("customer-nav-links");
  if (toggleBtn && navMenu) {
    toggleBtn.addEventListener("click", () => {
      navMenu.classList.toggle("open");
    });
  }
});
