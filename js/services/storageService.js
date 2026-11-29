// ==========================================================================
// STORAGE SERVICE - SINGLE SOURCE OF TRUTH (localStorage & API-READY LAYER)
// ==========================================================================
// Seluruh operasi baca/tulis data pada halaman pelanggan & admin melewati file ini.
// Nantinya, saat terhubung ke Backend/Database, cukup ganti isi method di bawah
// dengan pemanggilan fetch('/api/...') tanpa mengubah tampilan UI.

const STORAGE_KEYS = {
  INITIALIZED: "heseamart_initialized_v1",
  PRODUCTS: "heseamart_products",
  SALES: "heseamart_sales",
  STOCK_HISTORY: "heseamart_stock_history",
  DAMAGED: "heseamart_damaged",
  PRICE_HISTORY: "heseamart_price_history",
  DEBTS: "heseamart_debts",
  ORDERS: "heseamart_orders",
  CART: "heseamart_cart",
  ADMIN_SESSION: "heseamart_admin_session",
};

const StorageService = {
  init() {
    if (!localStorage.getItem(STORAGE_KEYS.INITIALIZED)) {
      const dummy = getInitialDummyData();
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(dummy.products));
      localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(dummy.sales));
      localStorage.setItem(STORAGE_KEYS.STOCK_HISTORY, JSON.stringify(dummy.stockHistory));
      localStorage.setItem(STORAGE_KEYS.DAMAGED, JSON.stringify(dummy.damagedItems));
      localStorage.setItem(STORAGE_KEYS.PRICE_HISTORY, JSON.stringify(dummy.priceHistory));
      localStorage.setItem(STORAGE_KEYS.DEBTS, JSON.stringify(dummy.debts));
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(dummy.orders));
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, "true");
    }
  },

  resetAllDemoData() {
    Object.values(STORAGE_KEYS).forEach((key) => {
      if (key !== STORAGE_KEYS.ADMIN_SESSION) {
        localStorage.removeItem(key);
      }
    });
    this.init();
  },

  _getList(key) {
    this.init();
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error("Gagal membaca localStorage:", key, e);
      return [];
    }
  },

  _saveList(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  },

  // --- PRODUK ---
  getProducts() {
    return this._getList(STORAGE_KEYS.PRODUCTS);
  },

  saveProducts(products) {
    this._saveList(STORAGE_KEYS.PRODUCTS, products);
  },

  getProductById(id) {
    return this.getProducts().find((p) => p.id === id) || null;
  },

  addProduct(productData) {
    const products = this.getProducts();
    const newProduct = {
      id: generateId("PRD"),
      nama: productData.nama.trim(),
      kategori: productData.kategori,
      hargaBeli: Number(productData.hargaBeli) || 0,
      hargaJual: Number(productData.hargaJual) || 0,
      stok: Math.max(0, Number(productData.stok) || 0),
      deskripsi: productData.deskripsi?.trim() || "Kebutuhan sehari-hari tersedia di Hesea Mart.",
      gambar:
        productData.gambar?.trim() ||
        buatIlustrasiProduk(productData.kategori, productData.nama),
    };
    products.unshift(newProduct);
    this.saveProducts(products);

    if (newProduct.stok > 0) {
      this.addStockHistory({
        productId: newProduct.id,
        namaProduk: newProduct.nama,
        jenis: "Masuk",
        jumlah: newProduct.stok,
        sisaStok: newProduct.stok,
        keterangan: "Stok awal produk baru",
      });
    }
    return newProduct;
  },

  updateProduct(id, updatedFields) {
    const products = this.getProducts();
    const idx = products.findIndex((p) => p.id === id);
    if (idx === -1) return null;

    const old = products[idx];
    const nextHargaBeli =
      updatedFields.hargaBeli !== undefined ? Number(updatedFields.hargaBeli) : old.hargaBeli;
    const nextHargaJual =
      updatedFields.hargaJual !== undefined ? Number(updatedFields.hargaJual) : old.hargaJual;

    if (nextHargaBeli !== old.hargaBeli || nextHargaJual !== old.hargaJual) {
      this.addPriceHistory({
        productId: old.id,
        namaProduk: updatedFields.nama || old.nama,
        hargaBeliLama: old.hargaBeli,
        hargaBeliBaru: nextHargaBeli,
        hargaJualLama: old.hargaJual,
        hargaJualBaru: nextHargaJual,
        catatan: updatedFields.catatanHarga || "Perubahan harga oleh admin",
      });
    }

    products[idx] = {
      ...old,
      ...updatedFields,
      hargaBeli: nextHargaBeli,
      hargaJual: nextHargaJual,
      stok:
        updatedFields.stok !== undefined
          ? Math.max(0, Number(updatedFields.stok))
          : old.stok,
    };

    this.saveProducts(products);
    return products[idx];
  },

  deleteProduct(id) {
    const products = this.getProducts().filter((p) => p.id !== id);
    this.saveProducts(products);
    // Bersihkan juga dari keranjang jika ada
    const cart = this.getCart().filter((c) => c.productId !== id);
    this.saveCart(cart);
  },

  // --- MANAJEMEN STOK ---
  getStockHistory() {
    return this._getList(STORAGE_KEYS.STOCK_HISTORY);
  },

  addStockHistory(entry) {
    const list = this.getStockHistory();
    list.unshift({
      id: generateId("STK"),
      tanggal: entry.tanggal || hariIniISO(),
      ...entry,
    });
    this._saveList(STORAGE_KEYS.STOCK_HISTORY, list);
  },

  adjustStock(productId, jenis, jumlah, keterangan = "") {
    const qty = Math.max(1, Number(jumlah) || 0);
    const products = this.getProducts();
    const idx = products.findIndex((p) => p.id === productId);
    if (idx === -1) return { ok: false, message: "Produk tidak ditemukan." };

    if (jenis === "Keluar" && products[idx].stok < qty) {
      return {
        ok: false,
        message: `Stok ${products[idx].nama} hanya tersisa ${products[idx].stok}.`,
      };
    }

    products[idx].stok =
      jenis === "Masuk" ? products[idx].stok + qty : products[idx].stok - qty;
    this.saveProducts(products);

    this.addStockHistory({
      productId,
      namaProduk: products[idx].nama,
      jenis,
      jumlah: qty,
      sisaStok: products[idx].stok,
      keterangan: keterangan || (jenis === "Masuk" ? "Penambahan stok" : "Pengurangan stok"),
    });

    return { ok: true, product: products[idx] };
  },

  // --- BARANG RUSAK / KEDALUWARSA ---
  getDamagedItems() {
    return this._getList(STORAGE_KEYS.DAMAGED);
  },

  recordDamagedItem({ productId, jumlah, alasan, tanggal }) {
    const qty = Math.max(1, Number(jumlah) || 0);
    const product = this.getProductById(productId);
    if (!product) return { ok: false, message: "Produk tidak ditemukan." };
    if (product.stok < qty) {
      return {
        ok: false,
        message: `Jumlah rusak (${qty}) melebihi stok tersedia (${product.stok}).`,
      };
    }

    const res = this.adjustStock(
      productId,
      "Keluar",
      qty,
      `Barang rusak/kedaluwarsa (${alasan})`
    );
    if (!res.ok) return res;

    const list = this.getDamagedItems();
    const record = {
      id: generateId("RSK"),
      tanggal: tanggal || hariIniISO(),
      productId,
      namaProduk: product.nama,
      jumlah: qty,
      alasan,
      estimasiKerugian: qty * product.hargaBeli,
    };
    list.unshift(record);
    this._saveList(STORAGE_KEYS.DAMAGED, list);

    return { ok: true, record };
  },

  // --- PENJUALAN ---
  getSales() {
    return this._getList(STORAGE_KEYS.SALES);
  },

  recordSale({ tanggal, metode, items }) {
    if (!items || items.length === 0) {
      return { ok: false, message: "Daftar barang transaksi masih kosong." };
    }

    const products = this.getProducts();
    for (const item of items) {
      const prod = products.find((p) => p.id === item.productId);
      if (!prod) return { ok: false, message: `Produk ${item.nama} tidak ditemukan.` };
      if (prod.stok < item.qty) {
        return {
          ok: false,
          message: `Stok ${prod.nama} tidak mencukupi (sisa ${prod.stok}).`,
        };
      }
    }

    let total = 0;
    let totalModal = 0;
    const detailItems = items.map((item) => {
      const prod = products.find((p) => p.id === item.productId);
      this.adjustStock(prod.id, "Keluar", item.qty, "Penjualan kasir");
      const sub = prod.hargaJual * item.qty;
      const mod = prod.hargaBeli * item.qty;
      total += sub;
      totalModal += mod;
      return {
        productId: prod.id,
        nama: prod.nama,
        qty: item.qty,
        hargaJual: prod.hargaJual,
        hargaBeli: prod.hargaBeli,
      };
    });

    const sales = this.getSales();
    const newSale = {
      id: generateId("TRX"),
      tanggal: tanggal || hariIniISO(),
      metode: metode || "Tunai",
      items: detailItems,
      total,
      totalModal,
    };
    sales.unshift(newSale);
    this._saveList(STORAGE_KEYS.SALES, sales);

    return { ok: true, sale: newSale };
  },

  // --- RIWAYAT HARGA ---
  getPriceHistory() {
    return this._getList(STORAGE_KEYS.PRICE_HISTORY);
  },

  addPriceHistory(entry) {
    const list = this.getPriceHistory();
    list.unshift({
      id: generateId("HRG"),
      tanggal: hariIniISO(),
      ...entry,
    });
    this._saveList(STORAGE_KEYS.PRICE_HISTORY, list);
  },

  // --- UTANG PELANGGAN ---
  getDebts() {
    return this._getList(STORAGE_KEYS.DEBTS);
  },

  addDebt({ namaPelanggan, kontak, keterangan, totalUtang, tanggal }) {
    const list = this.getDebts();
    const record = {
      id: generateId("UTG"),
      namaPelanggan: namaPelanggan.trim(),
      kontak: kontak?.trim() || "-",
      keterangan: keterangan?.trim() || "Belanja kebutuhan harian",
      tanggal: tanggal || hariIniISO(),
      totalUtang: Math.max(1, Number(totalUtang) || 0),
      sudahDibayar: 0,
      riwayatBayar: [],
    };
    list.unshift(record);
    this._saveList(STORAGE_KEYS.DEBTS, list);
    return record;
  },

  payDebt(debtId, nominalBayar, catatan = "Pembayaran utang") {
    const list = this.getDebts();
    const idx = list.findIndex((d) => d.id === debtId);
    if (idx === -1) return { ok: false, message: "Data utang tidak ditemukan." };

    const sisa = list[idx].totalUtang - list[idx].sudahDibayar;
    const bayar = Number(nominalBayar) || 0;
    if (bayar <= 0) return { ok: false, message: "Nominal pembayaran harus lebih dari 0." };
    if (bayar > sisa) {
      return {
        ok: false,
        message: `Nominal melebihi sisa utang (${formatRupiah(sisa)}).`,
      };
    }

    list[idx].sudahDibayar += bayar;
    list[idx].riwayatBayar.unshift({
      tanggal: hariIniISO(),
      nominal: bayar,
      catatan: catatan.trim() || "Pembayaran cicilan/pelunasan",
    });

    this._saveList(STORAGE_KEYS.DEBTS, list);
    return { ok: true, debt: list[idx] };
  },

  // --- KERANJANG PELANGGAN ---
  getCart() {
    return this._getList(STORAGE_KEYS.CART);
  },

  saveCart(cart) {
    this._saveList(STORAGE_KEYS.CART, cart);
  },

  addToCart(productId, qty = 1) {
    const product = this.getProductById(productId);
    if (!product) return { ok: false, message: "Produk tidak ditemukan." };
    if (product.stok <= 0) {
      return { ok: false, message: "Maaf, stok produk ini sedang habis." };
    }

    const cart = this.getCart();
    const existing = cart.find((item) => item.productId === productId);
    const currentQty = existing ? existing.qty : 0;

    if (currentQty + qty > product.stok) {
      return {
        ok: false,
        message: `Jumlah melebihi stok tersedia (${product.stok} tersedia).`,
      };
    }

    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ productId, qty });
    }

    this.saveCart(cart);
    return { ok: true, product };
  },

  updateCartQty(productId, newQty) {
    const product = this.getProductById(productId);
    if (!product) return;

    let cart = this.getCart();
    if (newQty <= 0) {
      cart = cart.filter((item) => item.productId !== productId);
    } else {
      const clamped = Math.min(newQty, product.stok);
      const item = cart.find((c) => c.productId === productId);
      if (item) item.qty = clamped;
    }
    this.saveCart(cart);
  },

  removeFromCart(productId) {
    const cart = this.getCart().filter((item) => item.productId !== productId);
    this.saveCart(cart);
  },

  clearCart() {
    this.saveCart([]);
  },

  // --- PESANAN ONLINE (SELF-PICKUP) ---
  getOrders() {
    return this._getList(STORAGE_KEYS.ORDERS);
  },

  createOnlineOrder({ namaPelanggan, noWhatsapp, metodePembayaran }) {
    const cart = this.getCart();
    if (cart.length === 0) {
      return { ok: false, message: "Keranjang pesanan masih kosong." };
    }

    const orderItems = [];
    let total = 0;

    for (const c of cart) {
      const prod = this.getProductById(c.productId);
      if (!prod || prod.stok < c.qty) {
        return {
          ok: false,
          message: `Stok produk "${prod ? prod.nama : c.productId}" tidak mencukupi.`,
        };
      }
      orderItems.push({
        productId: prod.id,
        nama: prod.nama,
        qty: c.qty,
        hargaJual: prod.hargaJual,
      });
      total += prod.hargaJual * c.qty;
    }

    const orders = this.getOrders();
    const newOrder = {
      id: generateId("ORD"),
      tanggal: new Date().toISOString(),
      namaPelanggan: namaPelanggan.trim(),
      noWhatsapp: noWhatsapp.trim(),
      metodePembayaran,
      status: "Baru",
      stokSudahDipotong: false,
      items: orderItems,
      total,
    };

    orders.unshift(newOrder);
    this._saveList(STORAGE_KEYS.ORDERS, orders);
    this.clearCart();

    return { ok: true, order: newOrder };
  },

  updateOrderStatus(orderId, newStatus) {
    const orders = this.getOrders();
    const idx = orders.findIndex((o) => o.id === orderId);
    if (idx === -1) return { ok: false, message: "Pesanan tidak ditemukan." };

    const order = orders[idx];

    // Saat pesanan diproses/siap diambil/selesai pertama kali, potong stok produk otomatis
    const statusPotongStok = ["Diproses", "Siap Diambil", "Selesai"];
    if (statusPotongStok.includes(newStatus) && !order.stokSudahDipotong) {
      for (const item of order.items) {
        const prod = this.getProductById(item.productId);
        if (prod && prod.stok < item.qty) {
          return {
            ok: false,
            message: `Stok ${prod.nama} tidak cukup untuk memproses pesanan ini.`,
          };
        }
      }
      for (const item of order.items) {
        this.adjustStock(
          item.productId,
          "Keluar",
          item.qty,
          `Pesanan online #${order.id} (${order.namaPelanggan})`
        );
      }
      order.stokSudahDipotong = true;
    }

    order.status = newStatus;
    this._saveList(STORAGE_KEYS.ORDERS, orders);
    return { ok: true, order };
  },
};

// Inisialisasi data awal secara otomatis saat script dimuat
StorageService.init();
