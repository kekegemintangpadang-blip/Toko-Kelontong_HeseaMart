// ==========================================================================
// ADMIN MODULE 9: PENGELOLAAN PESANAN ONLINE PELANGGAN
// ==========================================================================

function renderAdminOrders() {
  const orders = StorageService.getOrders();
  const tbody = document.getElementById("admin-orders-tbody");
  if (!tbody) return;

  if (orders.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">Belum ada pesanan online dari pelanggan.</td></tr>`;
    return;
  }

  const statuses = ["Baru", "Diproses", "Siap Diambil", "Selesai"];

  tbody.innerHTML = orders
    .map((o) => {
      const itemsSummary = o.items.map((i) => `${i.nama} (${i.qty}x)`).join("<br/>");
      const badgeMap = {
        "Baru": "badge-info",
        "Diproses": "badge-warning",
        "Siap Diambil": "badge-indigo",
        "Selesai": "badge-success",
      };

      return `
        <tr>
          <td>
            <strong>${o.id}</strong><br/>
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

function handleChangeOrderStatus(orderId, newStatus) {
  const res = StorageService.updateOrderStatus(orderId, newStatus);
  if (!res.ok) {
    showToast(res.message, true);
    renderAdminOrders();
    return;
  }
  showToast(`Status pesanan ${orderId} diubah menjadi "${newStatus}".`);
  refreshAllAdminViews();
}
