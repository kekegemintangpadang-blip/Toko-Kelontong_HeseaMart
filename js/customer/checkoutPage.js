// ==========================================================================
// CUSTOMER CHECKOUT PAGE: KERANJANG, FORM PEMESANAN & STATUS PESANAN
// ==========================================================================

document.addEventListener("DOMContentLoaded", async () => {
  await renderCartSection();
  await renderCustomerOrdersList();

  const waInput = document.getElementById("order-customer-wa");
  if (waInput) {
    waInput.addEventListener("input", () => {
      const cleaned = waInput.value.replace(/\D/g, "");
      if (waInput.value !== cleaned) {
        waInput.value = cleaned;
      }
    });
  }

  const paymentRadios = document.querySelectorAll('input[name="metodePembayaran"]');
  paymentRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      const qrisNote = document.getElementById("qris-simulation-box");
      if (qrisNote) {
        qrisNote.style.display = radio.value === "QRIS" && radio.checked ? "block" : "none";
      }
    });
  });

  const checkoutForm = document.getElementById("online-order-form");
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", handleOrderSubmit);
  }
});

async function renderCartSection() {
  const container = document.getElementById("cart-items-container");
  const subtotalEl = document.getElementById("cart-subtotal");
  const totalEl = document.getElementById("cart-total");
  const totalQtyEl = document.getElementById("cart-total-qty");
  const submitBtn = document.getElementById("submit-order-btn");

  if (!container) return;

  const cart = StorageService.getCart();
  if (cart.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding: 28px 12px;">
        <p style="color: var(--text-muted); margin-bottom: 14px;">
          Daftar pesanan Anda masih kosong. Silakan pilih kebutuhan harian dari katalog kami.
        </p>
        <a href="katalog.html" class="btn btn-primary">Lihat Katalog Produk</a>
      </div>
    `;
    if (subtotalEl) subtotalEl.textContent = "Rp 0";
    if (totalEl) totalEl.textContent = "Rp 0";
    if (totalQtyEl) totalQtyEl.textContent = "0 barang";
    if (submitBtn) submitBtn.disabled = true;
    return;
  }

  const products = await StorageService.getProducts();
  let subtotal = 0;
  let totalQty = 0;
  const rowsHTML = [];

  for (const item of cart) {
    const product = products.find((p) => String(p.id) === String(item.productId));
    if (!product) continue;

    const itemTotal = (Number(product.hargaJual) || 0) * Number(item.qty);
    subtotal += itemTotal;
    totalQty += item.qty;

    const imgSrc =
      product.gambar ||
      (typeof buatIlustrasiProduk === "function"
        ? buatIlustrasiProduk(product.kategori, product.nama)
        : "");

    rowsHTML.push(`
      <div class="cart-item">
        <div class="cart-item-info">
          <img src="${imgSrc}" alt="${escapeHTML(product.nama)}" />
          <div>
            <strong style="display:block; color:var(--text-main);">${escapeHTML(product.nama)}</strong>
            <span style="font-size:0.84rem; color:var(--text-muted);">
              ${formatRupiah(product.hargaJual)} / unit &bull; Sisa stok: ${product.stok}
            </span>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:12px;">
          <div class="qty-control">
            <button type="button" onclick="changeCartItemQty('${product.id}', ${item.qty - 1})" aria-label="Kurangi">-</button>
            <span>${item.qty}</span>
            <button type="button" ${item.qty >= product.stok ? "disabled" : ""} onclick="changeCartItemQty('${product.id}', ${item.qty + 1})" aria-label="Tambah">+</button>
          </div>
          <strong style="min-width:95px; text-align:right; color:var(--green-900);">
            ${formatRupiah(itemTotal)}
          </strong>
          <button type="button" class="btn btn-danger btn-sm" onclick="removeCartItem('${product.id}')">
            Hapus
          </button>
        </div>
      </div>
    `);
  }

  container.innerHTML = rowsHTML.join("");

  if (subtotalEl) subtotalEl.textContent = formatRupiah(subtotal);
  if (totalEl) totalEl.textContent = formatRupiah(subtotal);
  if (totalQtyEl) totalQtyEl.textContent = `${totalQty} barang`;
  if (submitBtn) submitBtn.disabled = false;
}

async function changeCartItemQty(productId, newQty) {
  await StorageService.updateCartQty(productId, newQty);
  updateCartBadge();
  await renderCartSection();
}

async function removeCartItem(productId) {
  StorageService.removeFromCart(productId);
  updateCartBadge();
  await renderCartSection();
  showToast("Produk dihapus dari daftar pesanan.");
}

async function handleOrderSubmit(e) {
  e.preventDefault();
  const nama = document.getElementById("order-customer-name").value.trim();
  const wa = document.getElementById("order-customer-wa").value.trim();
  const metode =
    document.querySelector('input[name="metodePembayaran"]:checked')?.value || "Tunai";

  if (!nama || nama.length < 2) {
    showToast("Mohon masukkan nama lengkap Anda.", true);
    return;
  }

  const cleanWa = wa.replace(/\D/g, "");
  if (cleanWa.length < 9) {
    showToast("Mohon masukkan nomor WhatsApp yang valid (minimal 9 digit angka).", true);
    return;
  }

  const res = await StorageService.createOnlineOrder({
    namaPelanggan: nama,
    noWhatsapp: cleanWa,
    metodePembayaran: metode,
  });

  if (!res.ok) {
    showToast(res.message, true);
    return;
  }

  updateCartBadge();
  await renderCartSection();
  await renderCustomerOrdersList();
  e.target.reset();

  const qrisNote = document.getElementById("qris-simulation-box");
  if (qrisNote) qrisNote.style.display = "none";

  const receiptBox = document.getElementById("order-confirmation-box");
  if (receiptBox) {
    const o = res.order;
    receiptBox.style.display = "block";
    receiptBox.innerHTML = `
      <div class="alert alert-info" style="border-left: 5px solid var(--green-800);">
        <h3 style="color:var(--green-900); margin-bottom:6px;">Pesanan Berhasil Dicatat!</h3>
        <p style="margin-bottom:8px;">
          Nomor Pesanan Sementara: <strong>${o.id}</strong> &bull;
          Status: <span class="badge badge-info">${o.status}</span>
        </p>
        <p style="font-size:0.88rem; margin-bottom:8px;">
          Atas Nama: <strong>${escapeHTML(o.namaPelanggan)}</strong> (${escapeHTML(o.noWhatsapp)})<br/>
          Metode Pembayaran: <strong>${escapeHTML(o.metodePembayaran)}</strong> &bull;
          Total: <strong>${formatRupiah(o.total)}</strong>
        </p>
        <p style="font-size:0.85rem; color:var(--green-900);">
          <strong>Catatan Pengambilan:</strong> Silakan ambil pesanan langsung di toko Hesea Mart
          (${STORE_CONFIG.alamat}) pada jam operasional ${STORE_CONFIG.jamOperasional}.
        </p>
      </div>
    `;
    receiptBox.scrollIntoView({ behavior: "smooth" });
  }

  showToast(`Pesanan ${res.order.id} berhasil dikirim ke sistem Hesea Mart!`);
}

function getOrderStatusBadge(status) {
  const map = {
    "Baru": "badge-info",
    "Diproses": "badge-warning",
    "Siap Diambil": "badge-indigo",
    "Selesai": "badge-success",
  };
  return `<span class="badge ${map[status] || "badge-info"}">${escapeHTML(status)}</span>`;
}

async function renderCustomerOrdersList() {
  const container = document.getElementById("customer-orders-list");
  if (!container) return;

  const orders = await StorageService.getOrders();
  if (orders.length === 0) {
    container.innerHTML = `<p style="color:var(--text-muted); font-size:0.9rem;">Belum ada riwayat pesanan online.</p>`;
    return;
  }

  container.innerHTML = orders
    .map((o) => {
      const items = Array.isArray(o.items) ? o.items : [];
      const itemsText = items.map((i) => `${i.nama} (${i.qty}x)`).join(", ");
      return `
        <div class="order-history-card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
            <strong>${o.id} &mdash; ${escapeHTML(o.namaPelanggan)}</strong>
            ${getOrderStatusBadge(o.status)}
          </div>
          <p style="font-size:0.86rem; color:var(--text-muted); margin-bottom:4px;">
            ${escapeHTML(itemsText)}
          </p>
          <div style="display:flex; justify-content:space-between; font-size:0.84rem; color:var(--text-light);">
            <span>${formatWaktuLengkap(o.tanggal)} &bull; ${escapeHTML(o.metodePembayaran)}</span>
            <strong style="color:var(--green-900);">${formatRupiah(o.total)}</strong>
          </div>
        </div>
      `;
    })
    .join("");
}