// ==========================================================================
// ADMIN MODULE 9: PENGELOLAAN PESANAN ONLINE PELANGGAN
// ==========================================================================

async function renderAdminOrders() {
  const tbody = document.getElementById("admin-orders-tbody");
  if (!tbody) return;

  const orders = await StorageService.getOrders();

  if (!Array.isArray(orders) || orders.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">Belum ada pesanan online dari pelanggan.</td></tr>`;
    return;
  }

  const statuses = ["Baru", "Diproses", "Siap Diambil", "Selesai"];

  tbody.innerHTML = orders
    .map((o) => {
      const items = Array.isArray(o.items) ? o.items : [];
      const itemsSummary = items.map((i) => `${escapeHTML(i.nama)} (${i.qty}x)`).join("<br/>");
      const badgeMap = {
        "Baru": "badge-info",
        "Diproses": "badge-warning",
        "Siap Diambil": "badge-indigo",
        "Selesai": "badge-success",
      };

      return `
        <tr>
          <td>
            <strong>${escapeHTML(String(o.id))}</strong><br/>
            <small style="color:var(--text-light);">${formatWaktuLengkap(o.tanggal)}</small>
          </td>
          <td>
            <strong>${escapeHTML(o.namaPelanggan)}</strong><br/>
            <small style="color:var(--green-800);">WA: ${escapeHTML(o.noWhatsapp)}</small>
          </td>
          <td>${itemsSummary}</td>
          <td>
            <strong>${formatRupiah(o.total)}</strong><br/>
            <small style="color:var(--text-muted);">${escapeHTML(o.metodePembayaran)}</small>
          </td>
          <td><span class="badge ${badgeMap[o.status] || "badge-info"}">${escapeHTML(o.status)}</span></td>
          <td>
            <select
              class="form-control"
              style="min-width: 145px; padding: 6px 10px;"
              onchange="handleChangeOrderStatus('${o.id}', this.value)"
            >
              ${statuses
                .map(
                  (st) =>
                    `<option value="${st}" ${o.status === st ? "selected" : ""}>${st}</option>`
                )
                .join("")}
            </select>
          </td>
        </tr>
      `;
    })
    .join("");
}

async function handleChangeOrderStatus(orderId, newStatus) {
  const res = await StorageService.updateOrderStatus(orderId, newStatus);
  if (!res.ok) {
    showToast(res.message, true);
    await renderAdminOrders();
    return;
  }
  showToast(`Status pesanan ${orderId} diubah menjadi "${newStatus}".`);
  if (typeof refreshAllAdminViews === "function") {
    await refreshAllAdminViews();
  } else {
    await renderAdminOrders();
  }
}