// ==========================================================================
// ADMIN MODULE 5: PENCATATAN PENJUALAN KASIR (MULTI-ITEM)
// ==========================================================================

let posDraftItems = [];

function initAdminSales() {
  const dateInput = document.getElementById("sale-date");
  if (dateInput && !dateInput.value) dateInput.value = hariIniISO();

  const addItemBtn = document.getElementById("sale-add-item-btn");
  if (addItemBtn) {
    addItemBtn.addEventListener("click", async () => {
      const prodId = document.getElementById("sale-product-select").value;
      const qty = Math.max(1, Number(document.getElementById("sale-item-qty").value) || 1);
      const product = await StorageService.getProductById(prodId);

      if (!product) return;
      if (product.stok <= 0) {
        showToast("Stok produk ini habis, tidak dapat dijual.", true);
        return;
      }

      const existing = posDraftItems.find((i) => String(i.productId) === String(prodId));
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
          hargaJual: Number(product.hargaJual) || 0,
        });
      }

      renderPosDraftTable();
    });
  }

  const saleForm = document.getElementById("sale-record-form");
  if (saleForm) {
    saleForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (posDraftItems.length === 0) {
        showToast("Tambahkan minimal 1 barang ke daftar transaksi.", true);
        return;
      }

      const tanggal = document.getElementById("sale-date").value || hariIniISO();
      const metode = document.getElementById("sale-payment-method").value;

      const res = await StorageService.recordSale({
        tanggal,
        metode,
        items: posDraftItems,
      });

      if (!res.ok) {
        showToast(res.message, true);
        return;
      }

      const saleId = res.sale?.id || "baru";
      posDraftItems = [];
      renderPosDraftTable();
      showToast(`Transaksi ${saleId} berhasil dicatat! Stok otomatis berkurang.`);
      await refreshAllAdminViews();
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
      const sub = (Number(item.hargaJual) || 0) * Number(item.qty);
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

async function renderAdminSales() {
  const products = await StorageService.getProducts();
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

  const sales = await StorageService.getSales();
  const tbody = document.getElementById("admin-sales-history-tbody");
  if (tbody) {
    tbody.innerHTML = sales
      .map((s) => {
        const items = Array.isArray(s.items) ? s.items : [];
        const ringkasan = items.map((i) => `${escapeHTML(i.nama)} (${i.qty}x)`).join(", ");
        return `
          <tr>
            <td><strong>${escapeHTML(String(s.id))}</strong></td>
            <td>${formatTanggal(s.tanggal)}</td>
            <td>${ringkasan}</td>
            <td><span class="badge badge-info">${escapeHTML(s.metode)}</span></td>
            <td><strong style="color:var(--green-900);">${formatRupiah(s.total)}</strong></td>
          </tr>
        `;
      })
      .join("");
  }
}