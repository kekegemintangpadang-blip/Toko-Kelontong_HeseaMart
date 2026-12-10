// ==========================================================================
// ADMIN MODULE 4: PENCATATAN BARANG RUSAK / KEDALUWARSA
// ==========================================================================

function initAdminDamaged() {
  const dateInput = document.getElementById("damaged-date");
  if (dateInput && !dateInput.value) dateInput.value = hariIniISO();

  const prodSelect = document.getElementById("damaged-product-select");
  const qtyInput = document.getElementById("damaged-qty");
  const previewLoss = document.getElementById("damaged-loss-preview");

  const updateLossPreview = async () => {
    if (!prodSelect || !qtyInput || !previewLoss) return;
    const p = await StorageService.getProductById(prodSelect.value);
    const qty = Math.max(0, Number(qtyInput.value) || 0);
    const loss = p ? (Number(p.hargaBeli) || 0) * qty : 0;
    previewLoss.textContent = formatRupiah(loss);
  };

  if (prodSelect) prodSelect.addEventListener("change", updateLossPreview);
  if (qtyInput) qtyInput.addEventListener("input", updateLossPreview);

  const form = document.getElementById("damaged-item-form");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const productId = prodSelect.value;
      const jumlah = Number(qtyInput.value);
      const alasan = document.getElementById("damaged-reason").value;
      const tanggal = document.getElementById("damaged-date").value || hariIniISO();

      const res = await StorageService.recordDamagedItem({
        productId,
        jumlah,
        alasan,
        tanggal,
      });

      if (!res.ok) {
        showToast(res.message, true);
        return;
      }

      e.target.reset();
      document.getElementById("damaged-date").value = hariIniISO();
      await updateLossPreview();
      const rugi = Number(res.record?.estimasiKerugian) || 0;
      showToast(
        `Barang rusak dicatat. Stok berkurang ${jumlah} & kerugian ${formatRupiah(rugi)}.`
      );
      if (typeof refreshAllAdminViews === "function") {
        await refreshAllAdminViews();
      } else {
        await renderAdminDamaged();
      }
    });
  }
}

async function renderAdminDamaged() {
  const products = await StorageService.getProducts();
  const selectEl = document.getElementById("damaged-product-select");
  if (selectEl) {
    const prev = selectEl.value;
    selectEl.innerHTML = products
      .map((p) => `<option value="${p.id}">${escapeHTML(p.nama)} (Stok: ${p.stok})</option>`)
      .join("");
    if (prev) selectEl.value = prev;
  }

  const list = await StorageService.getDamagedItems();
  const totalLoss = list.reduce((sum, d) => sum + (Number(d.estimasiKerugian) || 0), 0);
  const totalLossEl = document.getElementById("damaged-total-loss");
  if (totalLossEl) totalLossEl.textContent = formatRupiah(totalLoss);

  const tbody = document.getElementById("admin-damaged-tbody");
  if (tbody) {
    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">Belum ada catatan barang rusak/kedaluwarsa.</td></tr>`;
      return;
    }
    tbody.innerHTML = list
      .map(
        (d) => `
        <tr>
          <td>${formatTanggal(d.tanggal)}</td>
          <td><strong>${escapeHTML(d.namaProduk)}</strong></td>
          <td>${d.jumlah} unit</td>
          <td><span class="badge badge-warning">${escapeHTML(d.alasan)}</span></td>
          <td><strong style="color:var(--red-700);">${formatRupiah(d.estimasiKerugian)}</strong></td>
        </tr>
      `
      )
      .join("");
  }
}