// ==========================================================================
// ADMIN MODULE 1: DASHBOARD RINGKASAN, GRAFIK PENJUALAN & AKTIVITAS TERBARU
// ==========================================================================

function renderAdminDashboard() {
  const products = StorageService.getProducts();
  const sales = StorageService.getSales();
  const debts = StorageService.getDebts();
  const orders = StorageService.getOrders();
  const stockHist = StorageService.getStockHistory();

  const totalProduk = products.length;
  const totalUnitStok = products.reduce((sum, p) => sum + p.stok, 0);
  const stokMenipisCount = products.filter(
    (p) => p.stok > 0 && p.stok <= STORE_CONFIG.batasStokMenipis
  ).length;
  const stokHabisCount = products.filter((p) => p.stok <= 0).length;

  const jumlahTransaksi = sales.length;
  const totalPenjualan = sales.reduce((sum, s) => sum + s.total, 0);

  const totalUtangAktif = debts.reduce(
    (sum, d) => sum + Math.max(0, d.totalUtang - d.sudahDibayar),
    0
  );

  const pesananBelumSelesai = orders.filter((o) => o.status !== "Selesai").length;

  // Update badge pesanan baru di sidebar
  const orderBadge = document.getElementById("sidebar-order-badge");
  if (orderBadge) {
    orderBadge.textContent = pesananBelumSelesai;
    orderBadge.style.display = pesananBelumSelesai > 0 ? "inline-block" : "none";
  }

  const kpiContainer = document.getElementById("dashboard-kpi-grid");
  if (kpiContainer) {
    kpiContainer.innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Jumlah Jenis Produk</div>
        <div class="stat-value">${totalProduk} Produk</div>
        <div class="stat-sub">Terdaftar di katalog toko</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Stok Tersedia</div>
        <div class="stat-value">${totalUnitStok} Unit</div>
        <div class="stat-sub">${stokHabisCount} produk stok habis</div>
      </div>
      <div class="stat-card stat-warning">
        <div class="stat-label">Produk Stok Menipis</div>
        <div class="stat-value">${stokMenipisCount} Produk</div>
        <div class="stat-sub">Batas peringatan &le; ${STORE_CONFIG.batasStokMenipis} unit</div>
      </div>
      <div class="stat-card stat-info">
        <div class="stat-label">Pesanan Online Aktif</div>
        <div class="stat-value">${pesananBelumSelesai} Pesanan</div>
        <div class="stat-sub">Perlu diproses / diambil</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Jumlah Transaksi Kasir</div>
        <div class="stat-value">${jumlahTransaksi} Transaksi</div>
        <div class="stat-sub">Tercatat di sistem</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Penjualan</div>
        <div class="stat-value">${formatRupiah(totalPenjualan)}</div>
        <div class="stat-sub">Akumulasi omzet kasir</div>
      </div>
      <div class="stat-card stat-danger">
        <div class="stat-label">Total Utang Pelanggan</div>
        <div class="stat-value">${formatRupiah(totalUtangAktif)}</div>
        <div class="stat-sub">Sisa piutang belum lunas</div>
      </div>
    `;
  }

  // Visualisasi Penjualan Sederhana (5 Transaksi / Hari Terakhir)
  const chartEl = document.getElementById("dashboard-sales-chart");
  if (chartEl) {
    const grouped = {};
    sales.forEach((s) => {
      grouped[s.tanggal] = (grouped[s.tanggal] || 0) + s.total;
    });

    const dates = Object.keys(grouped).sort().slice(-6);
    if (dates.length === 0) {
      chartEl.innerHTML = `<p style="color:var(--text-muted);">Belum ada data penjualan.</p>`;
    } else {
      const maxVal = Math.max(...dates.map((d) => grouped[d]), 1);
      chartEl.innerHTML = `
        <div class="bar-chart">
          ${dates
            .map((tgl) => {
              const val = grouped[tgl];
              const pct = Math.max(8, Math.round((val / maxVal) * 100));
              return `
                <div class="bar-col">
                  <span class="bar-val">${formatRupiah(val).replace("Rp ", "")}</span>
                  <div class="bar-fill" style="height:${pct}%;" title="${formatTanggal(tgl)}: ${formatRupiah(val)}"></div>
                  <span class="bar-label">${formatTanggal(tgl)}</span>
                </div>
              `;
            })
            .join("")}
        </div>
      `;
    }
  }

  // Tabel Aktivitas Terbaru
  const activityBody = document.getElementById("dashboard-activity-body");
  if (activityBody) {
    const activities = [];

    orders.slice(0, 3).forEach((o) => {
      activities.push({
        waktu: formatTanggal(o.tanggal),
        jenis: "Pesanan Online",
        keterangan: `${o.id} oleh ${o.namaPelanggan} (${formatRupiah(o.total)})`,
        status: o.status,
      });
    });

    sales.slice(0, 3).forEach((s) => {
      activities.push({
        waktu: formatTanggal(s.tanggal),
        jenis: "Penjualan Kasir",
        keterangan: `${s.id} (${s.items.length} item) - ${formatRupiah(s.total)}`,
        status: s.metode,
      });
    });

    stockHist.slice(0, 3).forEach((st) => {
      activities.push({
        waktu: formatTanggal(st.tanggal),
        jenis: `Stok ${st.jenis}`,
        keterangan: `${st.namaProduk} (${st.jenis === "Masuk" ? "+" : "-"}${st.jumlah} unit)`,
        status: `Sisa ${st.sisaStok}`,
      });
    });

    activityBody.innerHTML = activities
      .slice(0, 7)
      .map(
        (a) => `
        <tr>
          <td>${escapeHTML(a.waktu)}</td>
          <td><strong>${escapeHTML(a.jenis)}</strong></td>
          <td>${escapeHTML(a.keterangan)}</td>
          <td><span class="badge badge-success">${escapeHTML(a.status)}</span></td>
        </tr>
      `
      )
      .join("");
  }
}
