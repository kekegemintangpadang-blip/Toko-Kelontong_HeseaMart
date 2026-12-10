// ==========================================================================
// CUSTOMER COMMON: NAVBAR, BADGE KERANJANG, MODAL DETAIL PRODUK & FOOTER
// ==========================================================================

const CART_STORAGE_KEYS = ["hesea_cart", "heseaMart_cart", "heseamart_cart", "cart"];

function getCartItemsSafe() {
  if (window.StorageService?.getCart) {
    const c = window.StorageService.getCart();
    if (Array.isArray(c)) return c;
  }
  for (const k of CART_STORAGE_KEYS) {
    try {
      const parsed = JSON.parse(localStorage.getItem(k) || "[]");
      if (Array.isArray(parsed)) return parsed;
    } catch (_) {}
  }
  return [];
}

function updateCartBadge() {
  const cart = getCartItemsSafe();
  const totalItems = cart.reduce((sum, item) => sum + Number(item.qty ?? item.jumlah ?? 1), 0);
  document.querySelectorAll(".js-cart-count").forEach((el) => {
    el.textContent = totalItems;
  });
}

function getStockStatusBadge(stok) {
  const safeStok = Number(stok ?? 0);
  const batas = Number(window.STORE_CONFIG?.batasStokMenipis ?? 5);
  if (safeStok <= 0) {
    return `<span class="badge badge-danger">Stok Habis</span>`;
  }
  if (safeStok <= batas) {
    return `<span class="badge badge-warning">Stok Menipis (${safeStok})</span>`;
  }
  return `<span class="badge badge-success">Tersedia (${safeStok})</span>`;
}

function normalizeProductData(raw) {
  if (!raw) return null;
  return {
    ...raw,
    id: raw.id,
    nama: raw.nama || raw.name || "Produk",
    kategori: (raw.kategori || raw.category || "Umum").trim(),
    hargaJual: Number(raw.hargaJual ?? raw.harga_jual ?? raw.harga ?? raw.price ?? 0),
    stok: Number(raw.stok ?? raw.stock ?? 0),
    satuan: raw.satuan || raw.unit || "unit",
    deskripsi: raw.deskripsi || raw.description || "Ambil langsung di toko, bayar tunai atau QRIS.",
    gambar: (raw.gambar || raw.image || "").trim()
  };
}

async function resolveProductById(productId) {
  const target = String(productId ?? "");
  if (!target) return null;

  try {
    if (typeof StorageService?.getProductById === "function") {
      const direct = await StorageService.getProductById(productId);
      if (direct && (direct.nama || direct.name || direct.hargaJual !== undefined || direct.harga !== undefined)) {
        return normalizeProductData(direct);
      }
    }
  } catch (_) {}

  try {
    if (typeof StorageService?.getProducts === "function") {
      const list = await StorageService.getProducts();
      if (Array.isArray(list)) {
        const match = list.find((p) => String(p.id) === target);
        if (match) return normalizeProductData(match);
      }
    }
  } catch (_) {}

  return null;
}

function buildDetailFallbackHTML(product) {
  const safeName = escapeHTML(product.nama);
  if (window.SVGGenerator?.renderProductImage) {
    return window.SVGGenerator.renderProductImage(product, "detail-prod-img");
  }
  if (typeof buatIlustrasiProduk === "function") {
    const src = buatIlustrasiProduk(product.kategori, product.nama);
    if (src) {
      return `<img src="${escapeHTML(src)}" alt="${safeName}" style="max-width:100%;max-height:190px;object-fit:contain;background:#ffffff;" />`;
    }
  }
  return `<span style="font-size:0.85rem;color:#64748b;">Gambar belum tersedia</span>`;
}

function createProductImageElement(product, { maxHeight = "", className = "" } = {}) {
  const p = normalizeProductData(product);
  const wrap = document.createElement("div");
  wrap.style.background = "#ffffff";
  wrap.style.display = "flex";
  wrap.style.alignItems = "center";
  wrap.style.justifyContent = "center";
  wrap.style.width = "100%";

  const mountFallback = () => {
    wrap.innerHTML = "";
    const fbHTML = buildDetailFallbackHTML(p);
    if (fbHTML) {
      const frag = document.createRange().createContextualFragment(fbHTML);
      wrap.appendChild(frag);
    }
  };

  if (!p.gambar) {
    mountFallback();
    return wrap;
  }

  const img = document.createElement("img");
  img.src = p.gambar;
  img.alt = p.nama;
  img.loading = "lazy";
  if (className) img.className = className;
  img.style.width = "100%";
  if (maxHeight) img.style.maxHeight = maxHeight;
  img.style.objectFit = "contain";
  img.style.background = "#ffffff";
  img.style.display = "block";
  img.addEventListener("error", mountFallback, { once: true });

  wrap.appendChild(img);
  return wrap;
}

function renderProductCardHTML(product) {
  const p = normalizeProductData(product);
  const habis = p.stok <= 0;
  const imgTag = p.gambar
    ? `<img src="${escapeHTML(p.gambar)}" alt="${escapeHTML(p.nama)}" loading="lazy" style="background:#ffffff;object-fit:contain;" />`
    : buildDetailFallbackHTML(p);

  return `
    <article class="product-card">
      <div class="product-thumb" style="background:#ffffff;" onclick="openProductDetailModal('${escapeHTML(String(p.id))}')">
        ${imgTag}
      </div>
      <div class="product-body">
        <div class="product-meta-top">
          <span class="product-category">${escapeHTML(p.kategori)}</span>
          ${getStockStatusBadge(p.stok)}
        </div>
        <h3 class="product-title" onclick="openProductDetailModal('${escapeHTML(String(p.id))}')">
          ${escapeHTML(p.nama)}
        </h3>
        <div class="product-price">${formatRupiah(p.hargaJual)}</div>
        <div class="product-stock-note">
          ${habis ? "Maaf, barang sedang kosong di rak." : `Tersedia di toko: ${p.stok} ${escapeHTML(p.satuan)}`}
        </div>
        <div class="product-actions">
          <button type="button" class="btn btn-secondary btn-sm" onclick="openProductDetailModal('${escapeHTML(String(p.id))}')">
            Detail
          </button>
          <button
            type="button"
            class="btn btn-primary btn-sm"
            ${habis ? "disabled" : ""}
            onclick="handleQuickAddToCart('${escapeHTML(String(p.id))}')"
          >
            ${habis ? "Stok Habis" : "+ Pesan"}
          </button>
        </div>
      </div>
    </article>
  `;
}

async function addItemToCartSafe(productId, qty = 1) {
  const amount = Math.max(1, Number(qty || 1));

  try {
    if (typeof StorageService?.addToCart === "function") {
      const res = await StorageService.addToCart(productId, amount);
      if (res && res.ok) {
        return {
          ok: true,
          qty: amount,
          product: normalizeProductData(res.product) || (await resolveProductById(productId))
        };
      }
      if (res && res.ok === false && res.message) {
        return { ok: false, message: res.message };
      }
    }
  } catch (err) {
    console.warn("StorageService.addToCart gagal, memakai fallback lokal:", err);
  }

  const product = await resolveProductById(productId);
  if (!product) {
    return { ok: false, message: "Produk tidak ditemukan." };
  }
  if (product.stok <= 0) {
    return { ok: false, message: `${product.nama} sedang habis.` };
  }

  const finalQty = Math.min(product.stok, amount);
  const cartKey = CART_STORAGE_KEYS.find((k) => localStorage.getItem(k) !== null) || "hesea_cart";

  let cart = [];
  try {
    const parsed = JSON.parse(localStorage.getItem(cartKey) || "[]");
    if (Array.isArray(parsed)) cart = parsed;
  } catch (_) {
    cart = [];
  }

  const existing = cart.find((item) => String(item.id ?? item.productId) === String(product.id));
  if (existing) {
    const currentQty = Number(existing.qty ?? existing.jumlah ?? 0);
    const nextQty = Math.min(product.stok, currentQty + finalQty);
    existing.qty = nextQty;
    existing.jumlah = nextQty;
  } else {
    cart.push({
      id: product.id,
      productId: product.id,
      nama: product.nama,
      name: product.nama,
      kategori: product.kategori,
      harga: product.hargaJual,
      hargaJual: product.hargaJual,
      price: product.hargaJual,
      satuan: product.satuan,
      unit: product.satuan,
      gambar: product.gambar,
      qty: finalQty,
      jumlah: finalQty
    });
  }

  localStorage.setItem(cartKey, JSON.stringify(cart));
  return { ok: true, qty: finalQty, product };
}

async function handleQuickAddToCart(productId) {
  const res = await addItemToCartSafe(productId, 1);
  if (!res.ok) {
    showToast(res.message || "Gagal menambahkan produk ke keranjang.", true);
    return;
  }
  updateCartBadge();
  showToast(`"${res.product?.nama || "Produk"}" ditambahkan ke daftar pesanan.`);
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

async function openProductDetailModal(productId) {
  ensureDetailModalExists();
  const modal = document.getElementById("product-detail-modal");
  const body = document.getElementById("detail-modal-body");
  if (!modal || !body) return;

  body.innerHTML = `<p style="padding:16px 0;color:var(--text-muted);">Memuat detail produk...</p>`;
  modal.classList.add("active");

  const product = await resolveProductById(productId);
  if (!product) {
    body.innerHTML = `<p style="padding:16px 0;color:var(--text-muted);">Detail produk tidak ditemukan.</p>`;
    return;
  }

  const habis = product.stok <= 0;

  body.innerHTML = `
    <div style="display:grid; grid-template-columns: 1fr 1.2fr; gap: 18px; align-items: start;">
      <div id="modal-detail-img-wrap" style="background: #ffffff; border: 1px solid var(--border-color); border-radius: 12px; padding: 14px; text-align:center;"></div>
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
                <button type="button" class="btn btn-primary" style="flex:1;" onclick="addFromDetailModal('${escapeHTML(String(product.id))}')">
                  + Tambah ke Daftar Pesanan
                </button>
              </div>
            `
        }
      </div>
    </div>
  `;

  const imgContainer = body.querySelector("#modal-detail-img-wrap");
  if (imgContainer) {
    imgContainer.appendChild(createProductImageElement(product, { maxHeight: "190px" }));
  }
}

function closeProductDetailModal() {
  const modal = document.getElementById("product-detail-modal");
  if (modal) modal.classList.remove("active");
}

async function addFromDetailModal(productId) {
  const qtyInput = document.getElementById("modal-order-qty");
  const qty = Math.max(1, Number(qtyInput ? qtyInput.value : 1));
  const res = await addItemToCartSafe(productId, qty);
  if (!res.ok) {
    showToast(res.message || "Gagal menambahkan produk ke keranjang.", true);
    return;
  }
  updateCartBadge();
  closeProductDetailModal();
  showToast(`${res.qty}x "${res.product?.nama || "Produk"}" berhasil masuk ke daftar pesanan.`);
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