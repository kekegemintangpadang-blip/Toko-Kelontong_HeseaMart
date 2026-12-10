// ==========================================================================
// ADMIN MODULE 7: MANAJEMEN UTANG PELANGGAN
// ==========================================================================

function initAdminDebts() {
  const dateInput = document.getElementById("debt-date");
  if (dateInput && !dateInput.value) dateInput.value = hariIniISO();

  const addForm = document.getElementById("debt-add-form");
  if (addForm) {
    addForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const namaPelanggan = document.getElementById("debt-customer-name").value;
      const kontak = document.getElementById("debt-customer-phone").value;
      const keterangan = document.getElementById("debt-description").value;
      const totalUtang = Number(document.getElementById("debt-amount").value);
      const tanggal = document.getElementById("debt-date").value || hariIniISO();

      await StorageService.addDebt({
        namaPelanggan,
        kontak,
        keterangan,
        totalUtang,
        tanggal,
      });

      e.target.reset();
      document.getElementById("debt-date").value = hariIniISO();
      showToast(`Catatan utang atas nama ${namaPelanggan} berhasil disimpan.`);
      if (typeof refreshAllAdminViews === "function") {
        await refreshAllAdminViews();
      } else {
        await renderAdminDebts();
      }
    });
  }

  const payForm = document.getElementById("debt-pay-form");
  if (payForm) {
    payForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const debtId = document.getElementById("pay-debt-id").value;
      const nominal = Number(document.getElementById("pay-debt-amount").value);
      const catatan = document.getElementById("pay-debt-note").value;

      const res = await StorageService.payDebt(debtId, nominal, catatan);
      if (!res.ok) {
        showToast(res.message, true);
        return;
      }

      document.getElementById("debt-pay-modal").classList.remove("active");
      showToast(`Pembayaran utang sebesar ${formatRupiah(nominal)} berhasil dicatat.`);
      if (typeof refreshAllAdminViews === "function") {
        await refreshAllAdminViews();
      } else {
        await renderAdminDebts();
      }
    });
  }
}

async function renderAdminDebts() {
  const debts = await StorageService.getDebts();
  const tbody = document.getElementById("admin-debts-tbody");
  if (!tbody) return;

  if (debts.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">Belum ada catatan utang pelanggan.</td></tr>`;
    return;
  }

  tbody.innerHTML = debts
    .map((d) => {
      const totalUtang = Number(d.totalUtang) || 0;
      const sudahDibayar = Number(d.sudahDibayar) || 0;
      const sisa = Math.max(0, totalUtang - sudahDibayar);
      const lunas = sisa === 0;
      const riwayat = Array.isArray(d.riwayatBayar) ? d.riwayatBayar : [];
      const riwayatHtml =
        riwayat.length > 0
          ? riwayat
              .map((r) => `${formatTanggal(r.tanggal)}: ${formatRupiah(r.nominal)}`)
              .join("<br/>")
          : "<small style='color:var(--text-light);'>Belum ada pembayaran</small>";

      return `
        <tr>
          <td>
            <strong>${escapeHTML(d.namaPelanggan)}</strong><br/>
            <small style="color:var(--text-muted);">${escapeHTML(d.kontak || "-")}</small>
          </td>
          <td>
            ${escapeHTML(d.keterangan || "-")}<br/>
            <small style="color:var(--text-light);">Tgl: ${formatTanggal(d.tanggal)}</small>
          </td>
          <td>${formatRupiah(totalUtang)}</td>
          <td>${formatRupiah(sudahDibayar)}</td>
          <td><strong style="color:${lunas ? "var(--green-800)" : "var(--red-700)"};">${formatRupiah(sisa)}</strong></td>
          <td>${riwayatHtml}</td>
          <td>
            ${
              lunas
                ? `<span class="badge badge-success">Lunas</span>`
                : `<button type="button" class="btn btn-primary btn-sm" onclick="openPayDebtModal('${d.id}')">Catat Bayar</button>`
            }
          </td>
        </tr>
      `;
    })
    .join("");
}

async function openPayDebtModal(debtId) {
  const debts = await StorageService.getDebts();
  const debt = debts.find((d) => String(d.id) === String(debtId));
  if (!debt) return;
  const sisa = Math.max(0, (Number(debt.totalUtang) || 0) - (Number(debt.sudahDibayar) || 0));

  document.getElementById("pay-debt-id").value = debt.id;
  document.getElementById("pay-debt-customer").textContent = `${debt.namaPelanggan} (Sisa: ${formatRupiah(sisa)})`;
  document.getElementById("pay-debt-amount").value = sisa;
  document.getElementById("pay-debt-amount").max = sisa;
  document.getElementById("pay-debt-note").value = "";
  document.getElementById("debt-pay-modal").classList.add("active");
}