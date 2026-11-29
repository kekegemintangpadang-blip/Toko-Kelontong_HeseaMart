// ==========================================================================
// ADMIN MODULE 5: PENCATATAN PENJUALAN KASIR (MULTI-ITEM)
// ==========================================================================

let posDraftItems = [];

function initAdminSales() {
  const dateInput = document.getElementById("sale-date");
  if (dateInput && !dateInput.value) dateInput.value = hariIniISO();

  const addItemBtn = document.getElementById("sale-add-item-btn");
  if (addItemBtn) {
    addItemBtn.addEventListener("click", () => {
      const prodId = document.getElementById("sale-product-select").value;
      const qty = Math.max(1, Number(document.getElementById("sale-item-qty").value) || 1);
      const product = StorageService.getProductById(prodId);

      if (!product) return;
      if (product.stok <= 0) {
        showToast("Stok produk ini habis, tidak dapat dijual.", true);
        return;
      }

      const existing = posDraftItems.find((i) => i.productId === prodId);
      const nextQty = (existing ? existing.qty : 0) + qty;
      if (nextQty > product.stok) {
        showToast(`Stok ${product.nama} hanya tersisa ${product.stok}.`, true);
        return;
      }

      if (existing) {
        existing.qty = nextQty;
      } else {
        posDraftItems.push({
          productId: product.id,
          nama: product.nama,
          qty,
          hargaJual: product.hargaJual,
        });
      }

      renderPosDraftTable();
    });
  }

  const saleForm = document.getElementById("sale-record-form");
  if (saleForm) {
    saleForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (posDraftItems.length === 0) {
        showToast("Tambahkan minimal 1 barang ke daftar transaksi.", true);
        return;
      }

      const tanggal = document.getElementById("sale-date").value || hariIniISO();
      const metode = document.getElementById("sale-payment-method").value;

      const res = StorageService.recordSale({
        tanggal,
        metode,
        items: posDraftItems,
      });

      if (!res.ok) {
        showToast(res.message, true);
        return;
      }

      posDraftItems = [];
      renderPosDraftTable();
      showToast(`Transaksi ${res.sale.id} berhasil dicatat! Stok otomatis berkurang.`);
      refreshAllAdminViews();
    });
  }
}

function renderPosDraftTable() {
  const tbody = document.getElementById("sale-draft-tbody");
  const totalEl = document.getElementById("sale-draft-total");
  if (!tbody) return;

  if (posDraftItems.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">Belum ada barang dipilih untuk transaksi ini.</td></tr>`;
    if (totalEl) totalEl.textContent = "Rp 0";
    return;
  }

  let total = 0;
  tbody.innerHTML = posDraftItems
    .map((item, idx) => {
      const sub = item.hargaJual * item.qty;
      total += sub;
      return `
        <tr>
          <td>${escapeHTML(item.nama)}</td>
          <td>${formatRupiah(item.hargaJual)}</td>
          <td>${item.qty}</td>
          <td><strong>${formatRupiah(sub)}</strong></td>
          <td>
            <button type="button" class="btn btn-danger btn-sm" onclick="removePosDraftItem(${idx})">Hapus</button>
          </td>
        </tr>
      `;
    })
    .join("");

  if (totalEl) totalEl.textContent = formatRupiah(total);
}

function removePosDraftItem(index) {
  posDraftItems.splice(index, 1);
  renderPosDraftTable();
}

function renderAdminSales() {
  const products = StorageService.getProducts();
  const selectEl = document.getElementById("sale-product-select");
  if (selectEl) {
    selectEl.innerHTML = products
      .map(
        (p) =>
          `<option value="${p.id}" ${p.stok <= 0 ? "disabled" : ""}>${escapeHTML(p.nama)} - ${formatRupiah(p.hargaJual)} (Stok: ${p.stok})</option>`
      )
      .join("");
  }

  renderPosDraftTable();

  const sales = StorageService.getSales();
  const tbody = document.getElementById("admin-sales-history-tbody");
  if (tbody) {
    tbody.innerHTML = sales
      .map((s) => {
        const ringkasan = s.items.map((i) => `${i.nama} (${i.qty}x)`).join(", ");
        return `
          <tr>
            <td><strong>${s.id}</strong></td>
            <td>${formatTanggal(s.tanggal)}</td>
            <td>${escapeHTML(ringkasan)}</td>
            <td><span class="badge badge-info">${escapeHTML(s.metode)}</span></td>
            <td><strong style="color:var(--green-900);">${formatRupiah(s.total)}</strong></td>
          </tr>
        `;
      })
      .join("");
  }
}
