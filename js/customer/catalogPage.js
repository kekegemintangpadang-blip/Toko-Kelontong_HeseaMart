// ==========================================================================
// CUSTOMER CATALOG PAGE: PENCARIAN, FILTER KATEGORI, URUTKAN & PAGINATION
// ==========================================================================

const ITEMS_PER_PAGE = 8;
let currentPage = 1;

document.addEventListener("DOMContentLoaded", async () => {
  const searchInput = document.getElementById("catalog-search");
  const categorySelect = document.getElementById("catalog-category");
  const sortSelect = document.getElementById("catalog-sort");

  // Isi dropdown kategori
  if (categorySelect) {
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

  const allProducts = await StorageService.getProducts();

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