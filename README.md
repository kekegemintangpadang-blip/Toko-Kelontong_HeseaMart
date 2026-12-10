# Website Katalog dan Sistem Pengelolaan Toko — Hesea Mart

Aplikasi web frontend untuk **Hesea Mart** (toko kelontong kebutuhan sehari-hari di Komp. Griya Kampus, Gg. Susuk II Blok A7, Padang Bulan, Kec. Medan Baru, Kota Medan, Sumatera Utara 20155).

Proyek ini dikembangkan oleh **Kelompok 1** (Fasilkom-TI Universitas Sumatera Utara):
1. Keke Gemintang Padang (251401009)
2. Rafly Anthony Chaniago (251401018)
3. Maria Mekaliani Br Sembiring (251401048)
4. Christian Isaac Wong (251401093)
5. Daffa Fadhillah Reika (251401093)
6. Jihan Firyal Husn Siregar (251401138)

---

## Akun Demo Admin (Simulasi)
- **Halaman Login:** `admin-login.html` (atau klik *Masuk Portal Pemilik (Admin)* di bagian bawah halaman pelanggan)
- **Username:** `admin`
- **Password:** `heseamart123`

> Catatan: Autentikasi dan metode QRIS pada versi ini adalah simulasi frontend menggunakan `localStorage` untuk kebutuhan demonstrasi aplikasi sebelum integrasi backend.

---

## Cara Menjalankan di Visual Studio Code
1. Ekstrak folder `hesea-mart-web` dan buka folder tersebut di **Visual Studio Code** (`File > Open Folder...`).
2. Pasang ekstensi **Live Server** (by Ritwick Dey) jika belum terpasang.
3. Klik kanan pada file `index.html`, lalu pilih **Open with Live Server** (atau klik tombol **Go Live** di pojok kanan bawah VS Code).
4. Website akan terbuka otomatis di browser pada alamat `http://127.0.0.1:5500/index.html`.

---

## Struktur Folder Proyek
```text
hesea-mart-web/
├── index.html                  # Halaman Pelanggan: Beranda
├── katalog.html                # Halaman Pelanggan: Katalog Produk, Pencarian, Filter & Sortir
├── keranjang.html              # Halaman Pelanggan: Keranjang Belanja, Checkout & Pelacakan Status
├── profil-toko.html            # Halaman Pelanggan: Informasi Alamat, Jam Buka, Kontak & Pembayaran
├── admin-login.html            # Halaman Admin: Login Pemilik Toko
├── admin.html                  # Halaman Admin: Dashboard & 9 Modul Pengelolaan Toko
├── README.md                   # Dokumentasi proyek
├── css/
│   ├── variables.css           # Variabel warna (hijau tua, hijau muda, putih), tombol, modal, toast
│   ├── customer.css            # Styling halaman pelanggan
│   └── admin.css               # Styling halaman login & dashboard admin
└── js/
    ├── data/
    │   └── dummyData.js        # Konfigurasi toko & 15 produk dummy awal + riwayat demo
    ├── services/
    │   └── storageService.js   # Single Source of Truth (localStorage) & lapisan siap-API
    ├── utils/
    │   ├── formatters.js       # Helper format Rupiah, tanggal, generator ID, notifikasi toast
    │   └── svgGenerator.js     # Generator ilustrasi SVG lokal (anti gambar rusak)
    ├── customer/
    │   ├── customerCommon.js   # Navbar mobile, badge keranjang, modal detail produk
    │   ├── homePage.js         # Logika halaman Beranda
    │   ├── catalogPage.js      # Logika pencarian, filter kategori, urutkan harga & pagination
    │   └── checkoutPage.js     # Logika keranjang, form pesanan ambil di toko & status pesanan
    └── admin/
        ├── adminAuth.js        # Simulasi sesi login/logout admin
        ├── adminDashboard.js   # KPI ringkasan real-time, grafik penjualan & aktivitas terbaru
        ├── adminProducts.js    # CRUD produk & fitur impor CSV + download template CSV
        ├── adminStock.js       # Mutasi stok masuk/keluar, peringatan stok menipis & riwayat
        ├── adminDamaged.js     # Pencatatan barang rusak/kedaluwarsa & estimasi kerugian
        ├── adminSales.js       # Pencatatan penjualan kasir multi-item
        ├── adminPrices.js      # Analisis margin keuntungan & riwayat perubahan harga
        ├── adminDebts.js       # Pencatatan utang pelanggan & cicilan/pelunasan
        ├── adminReports.js     # Rekap bulanan, produk terlaris & stok kritis
        ├── adminOrders.js      # Pengelolaan status pesanan online pelanggan
        └── adminApp.js         # Pengendali navigasi tab & sinkronisasi antarmodul admin
```

---

## Panduan Integrasi ke Backend & Database (Tahap Berikutnya)
Seluruh akses baca dan tulis data dipusatkan di **`js/services/storageService.js`**. Saat anggota tim backend sudah menyiapkan REST API (misalnya menggunakan Express.js + PostgreSQL/MySQL), langkah integrasinya adalah:
1. Ganti pemanggilan `localStorage` di dalam method `StorageService` (`getProducts`, `addProduct`, `updateProduct`, `deleteProduct`, `adjustStock`, `recordSale`, `recordDamagedItem`, `addDebt`, `payDebt`, `createOnlineOrder`, `updateOrderStatus`) menjadi request `fetch()` ke endpoint backend.
2. Ganti validasi login di `js/admin/adminAuth.js` dengan endpoint autentikasi JWT/Session dari backend.
3. Ganti nomor WhatsApp placeholder pada `STORE_CONFIG` di `js/data/dummyData.js` dengan nomor resmi Hesea Mart.
