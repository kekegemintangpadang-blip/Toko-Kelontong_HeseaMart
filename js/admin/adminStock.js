// ==========================================================================
// ADMIN MODULE 3: MANAJEMEN STOK (STOK MASUK, KELUAR, PERINGATAN & RIWAYAT)
// ==========================================================================

function initAdminStock() {
  const form = document.getElementById("stock-adjust-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const productId = document.getElementById("stock-product-select").value;
      const jenis = document.getElementById("stock-adjust-type").value;
      const jumlah = Number(document.getElementById("stock-adjust-qty").value);
      const keterangan = document.getElementById("stock-adjust-note").value.trim();

      const res = StorageService.adjustStock(productId, jenis, jumlah, keterangan);
      if (!res.ok) {
        showToast(res.message, true);
        return;
      }

      e.target.reset();
      showToast(`Stok ${res.product.nama} diperbarui (Sisa: ${res.product.stok}).`);
      refreshAllAdminViews();
    });
  }
}

function renderAdminStock() {
  const products = StorageService.getProducts();
  const selectEl = document.getElementById("stock-product-select");
  if (selectEl) {
    const prev = selectEl.value;
    selectEl.innerHTML = products
      .map((p) => `<option value="${p.id}">${escapeHTML(p.nama)} (Stok: ${p.stok})</option>`)
      .join("");
    if (prev) selectEl.value = prev;
  }

  // Peringatan Stok Menipis & Habis
  const alertBox = document.getElementById("stock-warning-banner");
  if (alertBox) {
    const kritis = products.filter((p) => p.stok <= STORE_CONFIG.batasStokMenipis);
    if (kritis.length > 0) {
      alertBox.style.display = "block";
      alertBox.innerHTML = `
        <strong>Peringatan Stok Kritis (${kritis.length} Produk):</strong>
        ${kritis
          .map((k) => `${escapeHTML(k.nama)} (${k.stok === 0 ? "HABIS" : `sisa ${k.stok}`})`)
          .join(", ")}. Segera lakukan pembelian ulang ke pemasok.
      `;
    } else {
      alertBox.style.display = "none";
    }
  }

  // Tabel Status Stok Produk
  const stockTbody = document.getElementById("admin-stock-tbody");
  if (stockTbody) {
    stockTbody.innerHTML = products
      .map((p) => {
        let status = `<span class="badge badge-success">Stok Aman</span>`;
        if (p.stok <= 0) status = `<span class="badge badge-danger">Stok Habis</span>`;
        else if (p.stok <= STORE_CONFIG.batasStokMenipis) {
          status = `<span class="badge badge-warning">Stok Menipis</span>`;
        }

        return `
          <tr>
            <td><strong>${escapeHTML(p.nama)}</strong></td>
            <td>${escapeHTML(p.kategori)}</td>
            <td><strong>${p.stok} unit</strong></td>
            <td>${status}</td>
            <td>
              <button type="button" class="btn btn-primary btn-sm" onclick="quickRestock('${p.id}', 5)">
                +5 Restok Cepat
              </button>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  // Tabel Riwayat Perubahan Stok
  const histTbody = document.getElementById("admin-stock-history-tbody");
  if (histTbody) {
    const hist = StorageService.getStockHistory();
    histTbody.innerHTML = hist
      .map(
        (h) => `
        <tr>
          <td>${formatTanggal(h.tanggal)}</td>
          <td>${escapeHTML(h.namaProduk)}</td>
          <td>
            <span class="badge ${h.jenis === "Masuk" ? "badge-success" : "badge-warning"}">
              ${escapeHTML(h.jenis)}
            </span>
          </td>
          <td><strong>${h.jenis === "Masuk" ? "+" : "-"}${h.jumlah}</strong></td>
          <td>${h.sisaStok} unit</td>
          <td>${escapeHTML(h.keterangan)}</td>
        </tr>
      `
      )
      .join("");
  }
}

function quickRestock(productId, qty) {
  const res = StorageService.adjustStock(productId, "Masuk", qty, "Restok cepat dari agen");
  if (res.ok) {
    showToast(`+${qty} stok ditambahkan ke ${res.product.nama}.`);
    refreshAllAdminViews();
  }
}
