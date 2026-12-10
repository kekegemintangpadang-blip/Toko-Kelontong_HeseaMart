// ==========================================================================
// CUSTOMER CATALOG PAGE: PENCARIAN, FILTER KATEGORI, URUTKAN & PAGINATION
// ==========================================================================

const ITEMS_PER_PAGE = 8;
let currentPage = 1;
let lastCatalogProducts = [];

function normalizeCatalogProduct(p) {
  if (!p) return null;
  return {
    ...p,
    id: p.id,
    nama: p.nama || p.name || "Produk",
    kategori: (p.kategori || p.category || "Umum").trim(),
    hargaJual: Number(p.hargaJual ?? p.harga_jual ?? p.harga ?? p.price ?? 0),
    stok: Number(p.stok ?? p.stock ?? 0),
    satuan: p.satuan || p.unit || "pcs",
    deskripsi: p.deskripsi || p.description || "Ambil langsung di toko, bayar tunai atau QRIS.",
    gambar: (p.gambar || p.image || "").trim()
  };
}

async function findProductForDetail(productId) {
  const target = String(productId ?? "");
  let found = lastCatalogProducts.find((p) => String(p.id) === target);

  if (!found && window.StorageService?.getProducts) {
    const rawList = await window.StorageService.getProducts();
    if (Array.isArray(rawList)) {
      lastCatalogProducts = rawList.map(normalizeCatalogProduct);
      found = lastCatalogProducts.find((p) => String(p.id) === target);
    }
  }

  return found ? normalizeCatalogProduct(found) : null;
}

function renderDetailImageHTML(item) {
  const safeName = String(item.nama || "Produk").replace(/"/g, "&quot;");
  const fallback =
    window.SVGGenerator?.renderProductImage
      ? window.SVGGenerator.renderProductImage(item, "detail-prod-img")
      : (typeof buatIlustrasiProduk === "function"
          ? `<img src="${buatIlustrasiProduk(item.kategori, item.nama)}" alt="${safeName}" style="max-width:100%;max-height:100%;object-fit:contain;">`
          : `<span style="font-size:12px;color:#64748b;">Gambar belum tersedia</span>`);

  if (!item.gambar) return fallback;

  return `
    <img
      src="${item.gambar}"
      alt="${safeName}"
      style="width:100%;height:100%;object-fit:contain;background:#ffffff;display:block;"
      onerror="this.outerHTML=${JSON.stringify(fallback)}"
    >
  `;
}

// Memastikan pemanggilan detail dari kartu katalog selalu mendapat data lengkap (ID 1+ atau 64+)
window.openHeseaProductDetail = async function (productId) {
  const item = await findProductForDetail(productId);
  if (!item) return;

  const modal =
    document.getElementById("product-detail-modal") ||
    document.getElementById("detail-modal") ||
    document.querySelector("[data-product-detail-modal]");

  if (modal) {
    const imgBox = modal.querySelector("#detail-img, #product-detail-img, .detail-image, .modal-product-img, img");
    if (imgBox) {
      if (imgBox.tagName === "IMG") {
        imgBox.src = item.gambar || "";
        imgBox.alt = item.nama;
        imgBox.style.background = "#ffffff";
        imgBox.style.objectFit = "contain";
      } else {
        imgBox.style.background = "#ffffff";
        imgBox.innerHTML = renderDetailImageHTML(item);
      }
    }

    const nameEl = modal.querySelector("#detail-name, #product-detail-name, .detail-name, h2, h3");
    if (nameEl) nameEl.textContent = item.nama;

    const priceEl = modal.querySelector("#detail-price, #product-detail-price, .detail-price");
    if (priceEl) {
      const rp = typeof window.formatRupiah === "function"
        ? window.formatRupiah(item.hargaJual)
        : `Rp ${item.hargaJual.toLocaleString("id-ID")}`;
      priceEl.textContent = rp;
    }

    const stockEl = modal.querySelector("#detail-stock, #product-detail-stock, .detail-stock, .stock-badge");
    if (stockEl) {
      stockEl.textContent = item.stok > 0 ? `Tersedia (${item.stok} ${item.satuan})` : "Stok Habis";
    }

    const descEl = modal.querySelector("#detail-desc, #product-detail-desc, .detail-desc");
    if (descEl) descEl.textContent = item.deskripsi;

    modal.dataset.productId = String(item.id);
    modal.classList.add("open", "show", "active");
    modal.style.display = modal.style.display === "none" ? "flex" : modal.style.display;
  }
};

document.addEventListener("DOMContentLoaded", async () => {
  const searchInput = document.getElementById("catalog-search");
  const categorySelect = document.getElementById("catalog-category");
  const sortSelect = document.getElementById("catalog-sort");

  // Isi dropdown kategori
  if (categorySelect && typeof KATEGORI_PRODUK !== "undefined") {
    KATEGORI_PRODUK.forEach((kat) => {
      const opt = document.createElement("option");
      opt.value = kat;
      opt.textContent = kat;
      categorySelect.appendChild(opt);
    });

    // Cek parameter URL jika datang dari klik kategori di Beranda
    const params = new URLSearchParams(window.location.search);
    const initialCat = params.get("kategori");
    if (initialCat && KATEGORI_PRODUK.includes(initialCat)) {
      categorySelect.value = initialCat;
    }
  }

  // Tangkap klik tombol detail di grid katalog agar selalu pakai openHeseaProductDetail
  const gridEl = document.getElementById("catalog-product-grid");
  if (gridEl) {
    gridEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-product-id], [data-id], .btn-detail, .detail-btn");
      if (!btn) return;
      const pid = btn.dataset.productId || btn.dataset.id || btn.closest("[data-product-id]")?.dataset.productId;
      if (pid) {
        window.openHeseaProductDetail(pid);
      }
    });
  }

  const triggerFilter = async () => {
    currentPage = 1;
    await renderCatalog();
  };

  if (searchInput) searchInput.addEventListener("input", triggerFilter);
  if (categorySelect) categorySelect.addEventListener("change", triggerFilter);
  if (sortSelect) sortSelect.addEventListener("change", triggerFilter);

  await renderCatalog();
});

async function renderCatalog() {
  const grid = document.getElementById("catalog-product-grid");
  const infoText = document.getElementById("catalog-result-info");
  const paginationEl = document.getElementById("catalog-pagination");
  if (!grid) return;

  const keyword = (document.getElementById("catalog-search")?.value || "").toLowerCase().trim();
  const selectedCategory = document.getElementById("catalog-category")?.value || "ALL";
  const sortBy = document.getElementById("catalog-sort")?.value || "default";

  const rawProducts = await StorageService.getProducts();
  const allProducts = Array.isArray(rawProducts) ? rawProducts.map(normalizeCatalogProduct) : [];
  lastCatalogProducts = allProducts;

  let filtered = allProducts.filter((p) => {
    const matchName =
      p.nama.toLowerCase().includes(keyword) ||
      (p.deskripsi && p.deskripsi.toLowerCase().includes(keyword));
    const matchCat = selectedCategory === "ALL" || p.kategori === selectedCategory;
    return matchName && matchCat;
  });

  if (sortBy === "price-asc") {
    filtered.sort((a, b) => a.hargaJual - b.hargaJual);
  } else if (sortBy === "price-desc") {
    filtered.sort((a, b) => b.hargaJual - a.hargaJual);
  } else if (sortBy === "name-asc") {
    filtered.sort((a, b) => a.nama.localeCompare(b.nama, "id"));
  }

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  if (currentPage > totalPages) currentPage = totalPages;

  const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
  const pageItems = filtered.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  if (infoText) {
    infoText.textContent = `Menampilkan ${pageItems.length} dari ${totalItems} produk tersedia`;
  }

  if (pageItems.length === 0) {
    grid.innerHTML = `
      <div class="panel-card" style="grid-column: 1 / -1; text-align: center; padding: 36px;">
        <h3>Produk tidak ditemukan</h3>
        <p style="color: var(--text-muted); margin-top: 6px;">
          Coba gunakan kata kunci pencarian lain atau pilih "Semua Kategori".
        </p>
      </div>
    `;
  } else {
    grid.innerHTML = pageItems.map(renderProductCardHTML).join("");
  }

  // Render Pagination
  if (paginationEl) {
    if (totalPages <= 1) {
      paginationEl.innerHTML = "";
      return;
    }

    let btns = `
      <button type="button" class="page-btn" ${currentPage === 1 ? "disabled" : ""} onclick="goToCatalogPage(${currentPage - 1})">
        &laquo; Sebelumnya
      </button>
    `;

    for (let i = 1; i <= totalPages; i++) {
      btns += `
        <button type="button" class="page-btn ${i === currentPage ? "active" : ""}" onclick="goToCatalogPage(${i})">
          ${i}
        </button>
      `;
    }

    btns += `
      <button type="button" class="page-btn" ${currentPage === totalPages ? "disabled" : ""} onclick="goToCatalogPage(${currentPage + 1})">
        Berikutnya &raquo;
      </button>
    `;

    paginationEl.innerHTML = btns;
  }
}

async function goToCatalogPage(page) {
  currentPage = page;
  await renderCatalog();
  window.scrollTo({ top: 160, behavior: "smooth" });
}