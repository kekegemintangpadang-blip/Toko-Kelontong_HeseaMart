/**
 * debtCheckPage.js
 * Logika halaman Cek Kasbon Pelanggan (cek-kasbon.html)
 * Membaca catatan utang pelanggan dari StorageService / localStorage yang dikelola adminDebts.js.
 */

(function () {
  const formEl = document.getElementById('kasbon-search-form');
  const queryInputEl = document.getElementById('kasbon-query');
  const demoBtnEl = document.getElementById('btn-show-all-demo');
  const countInfoEl = document.getElementById('kasbon-count-info');
  const summarySectionEl = document.getElementById('kasbon-summary');
  const resultsEl = document.getElementById('kasbon-results');

  const sumTotalEl = document.getElementById('sum-total-debt');
  const sumPaidEl = document.getElementById('sum-total-paid');
  const sumRemainingEl = document.getElementById('sum-total-remaining');

  let showAllMode = false;

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatRupiah(num) {
    if (window.Formatters && typeof window.Formatters.formatCurrency === 'function') {
      return window.Formatters.formatCurrency(num);
    }
    return 'Rp ' + (Number(num) || 0).toLocaleString('id-ID');
  }

  function formatTanggal(val) {
    if (!val) return '-';
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return String(val);
    return d.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  /**
   * Mengambil data kasbon dari StorageService atau localStorage
   */
  function fetchAllDebts() {
    let debts = [];

    if (window.StorageService) {
      const candidateMethods = ['getDebts', 'getAllDebts', 'getKasbon', 'getCustomerDebts'];
      for (const method of candidateMethods) {
        if (typeof window.StorageService[method] === 'function') {
          const res = window.StorageService[method]();
          if (Array.isArray(res) && res.length > 0) {
            debts = res;
            break;
          }
        }
      }
    }

    if (!Array.isArray(debts) || debts.length === 0) {
      const candidateKeys = [
        'hesea_debts',
        'heseaMart_debts',
        'heseamart_debts',
        'debts',
        'kasbon',
        'utang'
      ];
      for (const key of candidateKeys) {
        try {
          const raw = localStorage.getItem(key);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) {
              debts = parsed;
              break;
            }
          }
        } catch (err) {
          // Abaikan
        }
      }
    }

    if (!Array.isArray(debts) || debts.length === 0) {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || !/debt|kasbon|utang/i.test(key)) continue;
        try {
          const parsed = JSON.parse(localStorage.getItem(key));
          if (Array.isArray(parsed) && parsed.length > 0) {
            debts = parsed;
            break;
          }
        } catch (err) {
          // Abaikan
        }
      }
    }

    return debts;
  }

  /**
   * Menormalisasi variasi struktur objek utang dari adminDebts.js / dummyData.js
   */
  function normalizeDebt(item, idx) {
    const id = item.id || `KSB-${idx + 1}`;
    const customerName =
      item.namaPelanggan || item.customerName || item.nama || item.pelanggan || 'Pelanggan Tetap';
    const phone = item.noHp || item.phone || item.telepon || item.whatsapp || '-';
    const addressOrNote = item.alamat || item.kos || '';
    const date = item.tanggal || item.createdAt || item.date || '';
    const dueDate = item.jatuhTempo || item.dueDate || '';
    const description =
      item.keterangan || item.catatan || item.deskripsi || item.items || 'Belanja kebutuhan harian';

    const totalAmount = Number(
      item.totalUtang ?? item.jumlah ?? item.nominal ?? item.total ?? item.amount ?? 0
    );

    // Hitung riwayat pembayaran jika tersedia
    const paymentHistory = Array.isArray(item.riwayatPembayaran)
      ? item.riwayatPembayaran
      : Array.isArray(item.payments)
        ? item.payments
        : [];

    const paidFromHistory = paymentHistory.reduce(
      (acc, p) => acc + Number(p.jumlah ?? p.nominal ?? p.amount ?? 0),
      0
    );

    let paidAmount = Number(item.dibayar ?? item.terbayar ?? item.paid ?? paidFromHistory ?? 0);
    let remainingAmount =
      item.sisa !== undefined || item.sisaUtang !== undefined || item.remaining !== undefined
        ? Number(item.sisa ?? item.sisaUtang ?? item.remaining ?? 0)
        : Math.max(0, totalAmount - paidAmount);

    const rawStatus = String(item.status || '').toLowerCase();
    const isPaid =
      rawStatus === 'lunas' ||
      rawStatus === 'paid' ||
      (totalAmount > 0 && remainingAmount <= 0);

    if (isPaid) {
      remainingAmount = 0;
      if (paidAmount === 0 && totalAmount > 0) paidAmount = totalAmount;
    }

    let statusLabel = 'Belum Lunas';
    let badgeClass = 'badge-unpaid';
    if (isPaid) {
      statusLabel = 'Lunas';
      badgeClass = 'badge-paid';
    } else if (paidAmount > 0) {
      statusLabel = 'Cicilan / Sebagian';
      badgeClass = 'badge-partial';
    }

    return {
      id,
      customerName,
      phone,
      addressOrNote,
      date,
      dueDate,
      description,
      totalAmount,
      paidAmount,
      remainingAmount,
      isPaid,
      statusLabel,
      badgeClass,
      paymentHistory
    };
  }

  /**
   * Mengambil nomor WhatsApp toko dari profil/StorageService jika ada
   */
  function getStoreWhatsApp() {
    try {
      if (window.StorageService && typeof window.StorageService.getStoreProfile === 'function') {
        const prof = window.StorageService.getStoreProfile();
        if (prof && (prof.whatsapp || prof.telepon || prof.noHp)) {
          return String(prof.whatsapp || prof.telepon || prof.noHp).replace(/\D/g, '');
        }
      }
    } catch (err) {
      // Abaikan
    }
    return '6281200000000'; // Nomor placeholder jika belum diatur di profil toko
  }

  function buildWhatsAppConfirmUrl(debt) {
    const waNumber = getStoreWhatsApp().replace(/^0/, '62');
    const text =
      `Halo Hesea Mart, saya *${debt.customerName}* ingin mengonfirmasi pembayaran kasbon sebesar *${formatRupiah(debt.remainingAmount)}* (ID: ${debt.id}).`;
    return `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
  }

  function renderDebts(list) {
    if (!list || list.length === 0) {
      summarySectionEl.style.display = 'none';
      resultsEl.innerHTML = `
        <div class="empty-state">
          <h3>Data Kasbon Tidak Ditemukan</h3>
          <p>
            Tidak ada catatan kasbon yang cocok dengan nama atau nomor HP tersebut. Pastikan ejaan sesuai dengan catatan di toko Hesea Mart.
          </p>
        </div>
      `;
      return;
    }

    // Hitung total ringkasan
    const totalAll = list.reduce((s, d) => s + d.totalAmount, 0);
    const paidAll = list.reduce((s, d) => s + d.paidAmount, 0);
    const remainingAll = list.reduce((s, d) => s + d.remainingAmount, 0);

    sumTotalEl.textContent = formatRupiah(totalAll);
    sumPaidEl.textContent = formatRupiah(paidAll);
    sumRemainingEl.textContent = formatRupiah(remainingAll);
    summarySectionEl.style.display = 'grid';

    resultsEl.innerHTML = '';
    list.forEach((debt) => {
      const card = document.createElement('article');
      card.className = 'debt-card';

      const detailDisplay = Array.isArray(debt.description)
        ? debt.description.map((x) => x.nama || x.name || x).join(', ')
        : String(debt.description);

      const historyHtml =
        debt.paymentHistory.length > 0
          ? `
          <div class="payment-history">
            <div class="payment-history-title">Riwayat Pembayaran / Cicilan:</div>
            <ul>
              ${debt.paymentHistory
                .map(
                  (p) => `
                <li>${escapeHtml(formatTanggal(p.tanggal || p.date))}: <strong>${formatRupiah(p.jumlah ?? p.nominal ?? p.amount)}</strong></li>
              `
                )
                .join('')}
            </ul>
          </div>
        `
          : '';

      card.innerHTML = `
        <div class="debt-card-header">
          <div>
            <h3 class="debt-customer">${escapeHtml(debt.customerName)}</h3>
            <div class="debt-sub">
              No. HP: <strong>${escapeHtml(debt.phone)}</strong>
              ${debt.addressOrNote ? ` &bull; ${escapeHtml(debt.addressOrNote)}` : ''}
              &bull; Tanggal Catat: ${escapeHtml(formatTanggal(debt.date))}
              ${debt.dueDate ? ` &bull; Jatuh Tempo: <strong>${escapeHtml(formatTanggal(debt.dueDate))}</strong>` : ''}
            </div>
          </div>
          <span class="debt-badge ${debt.badgeClass}">${escapeHtml(debt.statusLabel)}</span>
        </div>

        <div class="debt-amounts">
          <div>
            <span>Total Kasbon</span>
            <strong>${formatRupiah(debt.totalAmount)}</strong>
          </div>
          <div>
            <span>Sudah Dibayar</span>
            <strong style="color:#15803d;">${formatRupiah(debt.paidAmount)}</strong>
          </div>
          <div>
            <span>Sisa Tagihan</span>
            <strong style="color:${debt.isPaid ? '#15803d' : '#dc2626'};">${formatRupiah(debt.remainingAmount)}</strong>
          </div>
        </div>

        <div class="debt-detail-text">
          <strong>Rincian Barang / Catatan:</strong> ${escapeHtml(detailDisplay)}
        </div>

        ${historyHtml}

        <div class="debt-card-footer">
          <span style="font-size:0.83rem;color:#64748b;">
            ${
              debt.isPaid
                ? 'Terima kasih, tagihan kasbon ini sudah lunas.'
                : 'Pembayaran dapat dilakukan langsung di kasir (Tunai / QRIS).'
            }
          </span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-hm btn-hm-outline" onclick="window.print()" style="padding:8px 14px;font-size:0.85rem;">
              Cetak Rincian
            </button>
            ${
              !debt.isPaid
                ? `<a href="${buildWhatsAppConfirmUrl(debt)}" target="_blank" rel="noopener" class="btn-hm btn-hm-primary" style="padding:8px 14px;font-size:0.85rem;text-decoration:none;">
                    Konfirmasi Bayar (WA)
                  </a>`
                : ''
            }
          </div>
        </div>
      `;

      resultsEl.appendChild(card);
    });
  }

  function handleSearch(e) {
    if (e) e.preventDefault();
    showAllMode = false;

    const allDebts = fetchAllDebts().map(normalizeDebt);
    const keyword = queryInputEl.value.trim().toLowerCase();

    if (!keyword) {
      if (window.HeseaUI && typeof window.HeseaUI.toast === 'function') {
        window.HeseaUI.toast('Masukkan nama atau nomor HP terlebih dahulu.', 'warning', 2500);
      }
      return;
    }

    const matched = allDebts.filter((d) => {
      const matchName = d.customerName.toLowerCase().includes(keyword);
      const cleanPhone = d.phone.replace(/\D/g, '');
      const cleanQuery = keyword.replace(/\D/g, '');
      const matchPhone = cleanQuery.length >= 3 && cleanPhone.includes(cleanQuery);
      return matchName || matchPhone;
    });

    renderDebts(matched);
  }

  function handleShowAllDemo() {
    showAllMode = true;
    const allDebts = fetchAllDebts().map(normalizeDebt);
    renderDebts(allDebts);

    if (window.HeseaUI && typeof window.HeseaUI.toast === 'function') {
      window.HeseaUI.toast(`Menampilkan ${allDebts.length} catatan kasbon dari penyimpanan lokal.`, 'info', 2200);
    }
  }

  // Update info jumlah data tersimpan secara halus
  const initialCount = fetchAllDebts().length;
  if (countInfoEl && initialCount > 0) {
    countInfoEl.textContent = `Tersedia ${initialCount} catatan pelanggan di sistem.`;
  }

  formEl.addEventListener('submit', handleSearch);
  demoBtnEl.addEventListener('click', handleShowAllDemo);

  // Sinkron otomatis jika admin memperbarui status pelunasan di tab lain
  window.addEventListener('storage', () => {
    if (showAllMode) {
      handleShowAllDemo();
    } else if (queryInputEl.value.trim()) {
      handleSearch();
    }
  });
})();