// ==========================================================================
// ADMIN MODULE 6: MANAJEMEN HARGA, MARGIN KEUNTUNGAN & RIWAYAT HARGA
// ==========================================================================

function initAdminPrices() {
  const form = document.getElementById("price-update-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const id = document.getElementById("price-modal-id").value;
      const hargaBeli = Number(document.getElementById("price-modal-beli").value);
      const hargaJual = Number(document.getElementById("price-modal-jual").value);
      const catatanHarga = document.getElementById("price-modal-note").value.trim();

      StorageService.updateProduct(id, {
        hargaBeli,
        hargaJual,
        catatanHarga: catatanHarga || "Penyesuaian harga jual/beli",
      });

      document.getElementById("price-update-modal").classList.remove("active");
      showToast("Harga produk diperbarui & langsung tampil di katalog pelanggan.");
      refreshAllAdminViews();
    });
  }
}

function renderAdminPrices() {
  const products = StorageService.getProducts();
  const tbody = document.getElementById("admin-prices-tbody");
  if (tbody) {
    tbody.innerHTML = products
      .map((p) => {
        const untung = p.hargaJual - p.hargaBeli;
        const marginPersen = p.hargaBeli > 0 ? ((untung / p.hargaBeli) * 100).toFixed(1) : 0;

        let statusMargin = `<span class="badge badge-success">Margin Sehat (${marginPersen}%)</span>`;
        if (untung <= 0) {
          statusMargin = `<span class="badge badge-danger">Rugi / Impas (${marginPersen}%)</span>`;
        } else if (Number(marginPersen) < STORE_CONFIG.batasMarginTipisPersen) {
          statusMargin = `<span class="badge badge-warning">Margin Tipis (${marginPersen}%)</span>`;
        }

        return `
          <tr>
            <td><strong>${escapeHTML(p.nama)}</strong></td>
            <td>${formatRupiah(p.hargaBeli)}</td>
            <td><strong>${formatRupiah(p.hargaJual)}</strong></td>
            <td style="color:${untung >= 0 ? "var(--green-800)" : "var(--red-700)"}; font-weight:700;">
              ${formatRupiah(untung)}
            </td>
            <td>${statusMargin}</td>
            <td>
              <button type="button" class="btn btn-outline btn-sm" onclick="openPriceUpdateModal('${p.id}')">
                Ubah Harga
              </button>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  const histBody = document.getElementById("admin-price-history-tbody");
  if (histBody) {
    const hist = StorageService.getPriceHistory();
    histBody.innerHTML = hist
      .map(
        (h) => `
        <tr>
          <td>${formatTanggal(h.tanggal)}</td>
          <td><strong>${escapeHTML(h.namaProduk)}</strong></td>
          <td>${formatRupiah(h.hargaBeliLama)} &rarr; <strong>${formatRupiah(h.hargaBeliBaru)}</strong></td>
          <td>${formatRupiah(h.hargaJualLama)} &rarr; <strong>${formatRupiah(h.hargaJualBaru)}</strong></td>
          <td>${escapeHTML(h.catatan)}</td>
        </tr>
      `
      )
      .join("");
  }
}

function openPriceUpdateModal(productId) {
  const p = StorageService.getProductById(productId);
  if (!p) return;
  document.getElementById("price-modal-id").value = p.id;
  document.getElementById("price-modal-name").textContent = p.nama;
  document.getElementById("price-modal-beli").value = p.hargaBeli;
  document.getElementById("price-modal-jual").value = p.hargaJual;
  document.getElementById("price-modal-note").value = "";
  document.getElementById("price-update-modal").classList.add("active");
}
