/**
 * ordersPage.js
 * Logika halaman Riwayat & Status Pesanan Pelanggan (pesanan-saya.html)
 * Mendukung pelacakan status (Baru, Diproses, Siap Diambil, Selesai) & cetak ulang struk pick-up.
 */

(function () {
  const containerEl = document.getElementById('orders-container');
  const searchInputEl = document.getElementById('order-search-input');
  const refreshBtnEl = document.getElementById('btn-refresh-orders');
  const tabButtons = document.querySelectorAll('#order-status-tabs .status-tab');

  let activeStatusFilter = 'all';
  let searchKeyword = '';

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

  function formatTanggal(dateVal) {
    if (!dateVal) return '-';
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return String(dateVal);
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }) + ' WIB';
  }

  /**
   * Mengambil seluruh data pesanan dari StorageService atau localStorage
   */
  function fetchAllOrders() {
    let orders = [];

    // 1. Cek jika StorageService punya method bawaan
    if (window.StorageService) {
      if (typeof window.StorageService.getOrders === 'function') {
        orders = window.StorageService.getOrders() || [];
      } else if (typeof window.StorageService.getAllOrders === 'function') {
        orders = window.StorageService.getAllOrders() || [];
      }
    }

    // 2. Fallback pembacaan langsung dari localStorage jika array masih kosong
    if (!Array.isArray(orders) || orders.length === 0) {
      const candidateKeys = [
        'hesea_orders',
        'heseaMart_orders',
        'heseamart_orders',
        'orders',
        'pesanan'
      ];

      for (const key of candidateKeys) {
        try {
          const raw = localStorage.getItem(key);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) {
              orders = parsed;
              break;
            }
          }
        } catch (err) {
          // Abaikan key yang bukan JSON valid
        }
      }
    }

    // 3. Pemindaian menyeluruh localStorage jika key memakai nama kustom lain
    if (!Array.isArray(orders) || orders.length === 0) {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || !/order|pesanan/i.test(key)) continue;
        try {
          const parsed = JSON.parse(localStorage.getItem(key));
          if (Array.isArray(parsed) && parsed.length > 0) {
            orders = parsed;
            break;
          }
        } catch (err) {
          // Abaikan
        }
      }
    }

    // Urutkan dari pesanan terbaru
    return [...orders].sort((a, b) => {
      const timeA = new Date(a.createdAt || a.tanggal || a.date || 0).getTime();
      const timeB = new Date(b.createdAt || b.tanggal || b.date || 0).getTime();
      return timeB - timeA;
    });
  }

  /**
   * Menormalisasi variasi penamaan status dari adminOrders.js
   */
  function normalizeStatus(rawStatus) {
    const s = String(rawStatus || 'baru').toLowerCase().trim();
    if (s.includes('selesai') || s === 'completed' || s === 'done') {
      return { key: 'selesai', label: 'Selesai Diambil', css: 'status-selesai', step: 4 };
    }
    if (s.includes('siap') || s === 'ready') {
      return { key: 'siap', label: 'Siap Diambil di Toko', css: 'status-siap', step: 3 };
    }
    if (s.includes('proses') || s === 'processing') {
      return { key: 'diproses', label: 'Sedang Disiapkan', css: 'status-diproses', step: 2 };
    }
    if (s.includes('batal') || s === 'cancelled') {
      return { key: 'batal', label: 'Dibatalkan', css: 'status-batal', step: 0 };
    }
    return { key: 'baru', label: 'Menunggu Konfirmasi', css: 'status-baru', step: 1 };
  }

  function normalizeOrderItem(item) {
    const nama = item.nama || item.name || item.productName || 'Barang';
    const qty = Number(item.qty || item.jumlah || item.quantity || 1);
    const harga = Number(item.harga || item.price || 0);
    const satuan = item.satuan || item.unit || 'pcs';
    const subtotal = Number(item.subtotal) || qty * harga;
    return { nama, qty, harga, satuan, subtotal };
  }

  function normalizeOrder(order, index) {
    const code = order.kode || order.code || order.orderCode || order.id || `ORD-${index + 1}`;
    const customerName = order.namaPelanggan || order.customerName || order.nama || 'Pelanggan';
    const phone = order.noHp || order.phone || order.telepon || order.whatsapp || '-';
    const note = order.catatan || order.note || order.notes || '';
    const paymentMethod = order.metodePembayaran || order.paymentMethod || 'Tunai di Toko';
    const createdAt = order.createdAt || order.tanggal || order.date || '';
    const items = Array.isArray(order.items)
      ? order.items.map(normalizeOrderItem)
      : Array.isArray(order.produk)
        ? order.produk.map(normalizeOrderItem)
        : [];
    const total =
      Number(order.total ?? order.totalHarga ?? order.grandTotal) ||
      items.reduce((sum, it) => sum + it.subtotal, 0);
    const statusInfo = normalizeStatus(order.status);

    return {
      raw: order,
      code,
      customerName,
      phone,
      note,
      paymentMethod,
      createdAt,
      items,
      total,
      statusInfo
    };
  }

  function renderStepper(step) {
    if (step === 0) {
      return `<div style="margin:12px 0;padding:10px 14px;border-radius:10px;background:#fef2f2;color:#b91c1c;font-size:0.86rem;">
        Pesanan ini dibatalkan. Silakan hubungi toko jika membutuhkan bantuan.
      </div>`;
    }

    const steps = [
      { num: 1, label: 'Pesanan Masuk' },
      { num: 2, label: 'Disiapkan Penjual' },
      { num: 3, label: 'Siap Diambil' },
      { num: 4, label: 'Selesai' }
    ];

    return `
      <div class="order-stepper">
        ${steps
          .map(
            (st) => `
          <div class="step-item ${step >= st.num ? 'done' : ''}">
            <span class="step-dot"></span>
            <span>${st.label}</span>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  function showReceiptModal(order) {
    const existing = document.getElementById('receipt-modal-backdrop');
    if (existing) existing.remove();

    const itemsHtml = order.items
      .map(
        (it) => `
        <div style="margin-bottom:6px;">
          <div>${escapeHtml(it.nama)}</div>
          <div class="receipt-line">
            <span>${it.qty} ${escapeHtml(it.satuan)} x ${formatRupiah(it.harga)}</span>
            <span>${formatRupiah(it.subtotal)}</span>
          </div>
        </div>
      `
      )
      .join('');

    const backdrop = document.createElement('div');
    backdrop.id = 'receipt-modal-backdrop';
    backdrop.className = 'receipt-backdrop';
    backdrop.innerHTML = `
      <div class="receipt-modal" role="dialog" aria-modal="true">
        <div id="printable-receipt" class="receipt-paper">
          <div class="receipt-center">
            <strong style="font-size:1.05rem;">HESEA MART</strong><br />
            Komp. Griya Kampus, Gg. Susuk II Blok A7<br />
            Padang Bulan, Medan Baru<br />
            Buka: 08.00 – 23.00 WIB
          </div>
          <div class="receipt-divider"></div>
          <div class="receipt-line"><span>No. Nota</span><span><strong>${escapeHtml(order.code)}</strong></span></div>
          <div class="receipt-line"><span>Waktu</span><span>${escapeHtml(formatTanggal(order.createdAt))}</span></div>
          <div class="receipt-line"><span>Pemesan</span><span>${escapeHtml(order.customerName)}</span></div>
          <div class="receipt-line"><span>No. HP</span><span>${escapeHtml(order.phone)}</span></div>
          <div class="receipt-line"><span>Status</span><span>${escapeHtml(order.statusInfo.label)}</span></div>
          <div class="receipt-divider"></div>
          ${itemsHtml || '<div>Detail item tidak tersedia</div>'}
          <div class="receipt-divider"></div>
          <div class="receipt-line" style="font-size:0.98rem;">
            <strong>TOTAL</strong>
            <strong>${formatRupiah(order.total)}</strong>
          </div>
          <div class="receipt-line"><span>Pembayaran</span><span>${escapeHtml(order.paymentMethod)}</span></div>
          <div class="receipt-line"><span>Pengambilan</span><span>Ambil di Toko</span></div>
          ${order.note ? `<div style="margin-top:6px;">Catatan: ${escapeHtml(order.note)}</div>` : ''}
          <div class="receipt-divider"></div>
          <div class="receipt-center" style="font-size:0.8rem;">
            Tunjukkan nota ini saat mengambil pesanan di kasir Hesea Mart.<br />
            Terima kasih telah berbelanja!
          </div>
        </div>
        <div class="receipt-actions">
          <button type="button" class="btn-order btn-order-outline" id="btn-close-receipt" style="flex:1;">Tutup</button>
          <button type="button" class="btn-order btn-order-primary" id="btn-print-receipt" style="flex:1;">Cetak / Simpan PDF</button>
        </div>
      </div>
    `;

    backdrop.querySelector('#btn-close-receipt').addEventListener('click', () => backdrop.remove());
    backdrop.querySelector('#btn-print-receipt').addEventListener('click', () => window.print());
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.remove();
    });

    document.body.appendChild(backdrop);
  }

  function renderOrders() {
    const allOrders = fetchAllOrders().map(normalizeOrder);

    const filtered = allOrders.filter((ord) => {
      const matchStatus =
        activeStatusFilter === 'all' || ord.statusInfo.key === activeStatusFilter;
      if (!matchStatus) return false;

      if (!searchKeyword) return true;
      const q = searchKeyword.toLowerCase();
      const inCode = ord.code.toLowerCase().includes(q);
      const inName = ord.customerName.toLowerCase().includes(q);
      const inPhone = ord.phone.toLowerCase().includes(q);
      const inItems = ord.items.some((it) => it.nama.toLowerCase().includes(q));
      return inCode || inName || inPhone || inItems;
    });

    if (filtered.length === 0) {
      containerEl.innerHTML = `
        <div class="empty-orders">
          <h3>Belum Ada Pesanan Ditemukan</h3>
          <p>
            ${
              allOrders.length === 0
                ? 'Kamu belum membuat pesanan online. Pilih kebutuhan harian seperti gas LPG, air galon, atau sembako di katalog.'
                : 'Tidak ada pesanan yang cocok dengan filter status atau kata kunci pencarianmu.'
            }
          </p>
          <a href="katalog.html" class="btn-order btn-order-primary">Belanja di Katalog</a>
        </div>
      `;
      return;
    }

    containerEl.innerHTML = '';
    filtered.forEach((order) => {
      const card = document.createElement('article');
      card.className = 'order-card';

      const itemsPreviewHtml = order.items
        .map(
          (it) => `
          <div class="order-item-row">
            <span>${escapeHtml(it.nama)} &times; <strong>${it.qty} ${escapeHtml(it.satuan)}</strong></span>
            <span>${formatRupiah(it.subtotal)}</span>
          </div>
        `
        )
        .join('');

      card.innerHTML = `
        <div class="order-card-top">
          <div>
            <div class="order-code">${escapeHtml(order.code)}</div>
            <div class="order-meta">
              Pemesan: <strong>${escapeHtml(order.customerName)}</strong> (${escapeHtml(order.phone)}) &bull;
              ${escapeHtml(formatTanggal(order.createdAt))}
            </div>
          </div>
          <span class="status-pill ${order.statusInfo.css}">${escapeHtml(order.statusInfo.label)}</span>
        </div>

        ${renderStepper(order.statusInfo.step)}

        <div class="order-items-preview">
          ${itemsPreviewHtml}
          ${
            order.note
              ? `<div style="margin-top:8px;font-size:0.84rem;color:#64748b;">Catatan: <em>${escapeHtml(order.note)}</em></div>`
              : ''
          }
        </div>

        <div class="order-card-bottom">
          <div class="order-total-box">
            Total (${escapeHtml(order.paymentMethod)} &bull; Ambil di Toko)
            <strong>${formatRupiah(order.total)}</strong>
          </div>
          <div class="order-actions">
            <button type="button" class="btn-order btn-order-outline" data-action="receipt">
              Lihat &amp; Cetak Nota
            </button>
            <a href="katalog.html" class="btn-order btn-order-primary">Pesan Lagi</a>
          </div>
        </div>
      `;

      card.querySelector('[data-action="receipt"]').addEventListener('click', () => {
        showReceiptModal(order);
      });

      containerEl.appendChild(card);
    });
  }

  // Event Listeners Filter & Pencarian
  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeStatusFilter = btn.dataset.status || 'all';
      renderOrders();
    });
  });

  if (searchInputEl) {
    searchInputEl.addEventListener('input', (e) => {
      searchKeyword = e.target.value.trim();
      renderOrders();
    });
  }

  if (refreshBtnEl) {
    refreshBtnEl.addEventListener('click', () => {
      renderOrders();
      if (window.HeseaUI && typeof window.HeseaUI.toast === 'function') {
        window.HeseaUI.toast('Status pesanan berhasil diperbarui.', 'info', 2000);
      }
    });
  }

  // Sinkron otomatis jika status diubah admin di tab lain
  window.addEventListener('storage', renderOrders);

  renderOrders();
})();