// ==========================================================================
// ADMIN MODULE 8: LAPORAN & STATISTIK PENJUALAN, KEUNTUNGAN & PRODUK TERLARIS
// ==========================================================================

function initAdminReports() {
  const filterBtn = document.getElementById("report-filter-btn");
  const resetBtn = document.getElementById("report-reset-btn");

  if (filterBtn) {
    filterBtn.addEventListener("click", renderAdminReports);
  }
  if (resetBtn) {
    resetBtn.addEventListener("click", async () => {
      document.getElementById("report-start-date").value = "";
      document.getElementById("report-end-date").value = "";
      await renderAdminReports();
    });
  }
}

async function renderAdminReports() {
  const startDate = document.getElementById("report-start-date")?.value || "";
  const endDate = document.getElementById("report-end-date")?.value || "";

  let sales = await StorageService.getSales();
  let damaged = await StorageService.getDamagedItems();
  const products = await StorageService.getProducts();

  if (startDate) {
    sales = sales.filter((s) => (s.tanggal || "") >= startDate);
    damaged = damaged.filter((d) => (d.tanggal || "") >= startDate);
  }
  if (endDate) {
    sales = sales.filter((s) => (s.tanggal || "") <= endDate);
    damaged = damaged.filter((d) => (d.tanggal || "") <= endDate);
  }

  const totalOmzet = sales.reduce((sum, s) => sum + (Number(s.total) || 0), 0);
  const totalModal = sales.reduce((sum, s) => sum + (Number(s.totalModal) || 0), 0);
  const totalRugiRusak = damaged.reduce((sum, d) => sum + (Number(d.estimasiKerugian) || 0), 0);
  const estimasiLabaBersih = totalOmzet - totalModal - totalRugiRusak;

  const summaryGrid = document.getElementById("report-summary-cards");
  if (summaryGrid) {
    summaryGrid.innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Total Pendapatan Penjualan</div>
        <div class="stat-value">${formatRupiah(totalOmzet)}</div>
        <div class="stat-sub">${sales.length} transaksi pada periode ini</div>
      </div>
      <div class="stat-card stat-danger">
        <div class="stat-label">Kerugian Barang Rusak/Kedaluwarsa</div>
        <div class="stat-value">${formatRupiah(totalRugiRusak)}</div>
        <div class="stat-sub">${damaged.length} catatan barang dibuang</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Estimasi Keuntungan Bersih</div>
        <div class="stat-value" style="color:var(--green-800);">${formatRupiah(estimasiLabaBersih)}</div>
        <div class="stat-sub">Omzet - Modal HPP - Kerugian Rusak</div>
      </div>
    `;
  }

  const monthlyMap = {};
  sales.forEach((s) => {
    const ym = String(s.tanggal || "").slice(0, 7) || "Lainnya";
    const total = Number(s.total) || 0;
    const modal = Number(s.totalModal) || 0;
    if (!monthlyMap[ym]) monthlyMap[ym] = { omzet: 0, transaksi: 0, laba: 0 };
    monthlyMap[ym].omzet += total;
    monthlyMap[ym].transaksi += 1;
    monthlyMap[ym].laba += total - modal;
  });

  const monthlyTbody = document.getElementById("report-monthly-tbody");
  if (monthlyTbody) {
    const months = Object.keys(monthlyMap).sort().reverse();
    monthlyTbody.innerHTML =
      months.length === 0
        ? `<tr><td colspan="4" style="text-align:center;">Tidak ada data pada rentang tanggal ini.</td></tr>`
        : months
            .map(
              (m) => `
            <tr>
              <td><strong>${escapeHTML(m)}</strong></td>
              <td>${monthlyMap[m].transaksi} transaksi</td>
              <td>${formatRupiah(monthlyMap[m].omzet)}</td>
              <td><strong style="color:var(--green-800);">${formatRupiah(monthlyMap[m].laba)}</strong></td>
            </tr>
          `
            )
            .join("");
  }

  const productCountMap = {};
  sales.forEach((s) => {
    const items = Array.isArray(s.items) ? s.items : [];
    items.forEach((item) => {
      const nama = item.nama || "Produk";
      const qty = Number(item.qty) || 0;
      const hargaJual = Number(item.hargaJual) || 0;
      if (!productCountMap[nama]) {
        productCountMap[nama] = { qty: 0, revenue: 0 };
      }
      productCountMap[nama].qty += qty;
      productCountMap[nama].revenue += qty * hargaJual;
    });
  });

  const bestSellers = Object.entries(productCountMap)
    .sort((a, b) => b[1].qty - a[1].qty)
    .slice(0, 5);

  const bestTbody = document.getElementById("report-bestseller-tbody");
  if (bestTbody) {
    bestTbody.innerHTML =
      bestSellers.length === 0
        ? `<tr><td colspan="3" style="text-align:center;">Belum ada data penjualan produk.</td></tr>`
        : bestSellers
            .map(
              ([nama, stat]) => `
            <tr>
              <td><strong>${escapeHTML(nama)}</strong></td>
              <td>${stat.qty} unit terjual</td>
              <td>${formatRupiah(stat.revenue)}</td>
            </tr>
          `
            )
            .join("");
  }

  const kritisProducts = products.filter(
    (p) => (Number(p.stok) || 0) <= STORE_CONFIG.batasStokMenipis
  );
  const kritisTbody = document.getElementById("report-critical-stock-tbody");
  if (kritisTbody) {
    kritisTbody.innerHTML =
      kritisProducts.length === 0
        ? `<tr><td colspan="3" style="text-align:center;">Semua stok dalam kondisi aman.</td></tr>`
        : kritisProducts
            .map((p) => {
              const stok = Number(p.stok) || 0;
              return `
                <tr>
                  <td><strong>${escapeHTML(p.nama)}</strong></td>
                  <td>${escapeHTML(p.kategori)}</td>
                  <td>
                    <span class="badge ${stok === 0 ? "badge-danger" : "badge-warning"}">
                      ${stok === 0 ? "Habis (0)" : `Menipis (${stok})`}
                    </span>
                  </td>
                </tr>
              `;
            })
            .join("");
  }
}