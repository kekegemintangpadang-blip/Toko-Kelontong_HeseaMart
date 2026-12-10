// ==========================================================================
// ADMIN MODULE 1: DASHBOARD RINGKASAN, GRAFIK PENJUALAN & AKTIVITAS TERBARU
// ==========================================================================

async function renderAdminDashboard() {
  const products = await StorageService.getProducts();
  const sales = await StorageService.getSales();
  const debts = await StorageService.getDebts();
  const orders = await StorageService.getOrders();
  const stockHist =
    typeof StorageService.getStockHistory === "function"
      ? await StorageService.getStockHistory()
      : [];

  const totalProduk = products.length;
  const totalUnitStok = products.reduce((sum, p) => sum + (Number(p.stok) || 0), 0);
  const stokMenipisCount = products.filter(
    (p) => (Number(p.stok) || 0) > 0 && (Number(p.stok) || 0) <= STORE_CONFIG.batasStokMenipis
  ).length;
  const stokHabisCount = products.filter((p) => (Number(p.stok) || 0) <= 0).length;

  const jumlahTransaksi = sales.length;
  const totalPenjualan = sales.reduce((sum, s) => sum + (Number(s.total) || 0), 0);

  const totalUtangAktif = debts.reduce(
    (sum, d) =>
      sum + Math.max(0, (Number(d.totalUtang) || 0) - (Number(d.sudahDibayar) || 0)),
    0
  );

  const pesananBelumSelesai = orders.filter((o) => o.status !== "Selesai").length;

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

  const chartEl = document.getElementById("dashboard-sales-chart");
  if (chartEl) {
    const grouped = {};
    sales.forEach((s) => {
      if (!s.tanggal) return;
      grouped[s.tanggal] = (grouped[s.tanggal] || 0) + (Number(s.total) || 0);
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
      const itemsCount = Array.isArray(s.items) ? s.items.length : 0;
      activities.push({
        waktu: formatTanggal(s.tanggal),
        jenis: "Penjualan Kasir",
        keterangan: `${s.id} (${itemsCount} item) - ${formatRupiah(s.total)}`,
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