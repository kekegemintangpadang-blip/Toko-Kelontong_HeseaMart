// ==========================================================================
// DATA DUMMY AWAL HESEA MART (UNTUK DEMONSTRASI FRONTEND)
// Catatan: Harga di bawah merupakan data contoh yang mudah diubah admin.
// ==========================================================================

const STORE_CONFIG = {
  namaToko: "Hesea Mart",
  pemilik: "Bapak Hotma Hutapea & Keluarga",
  deskripsi:
    "Toko kelontong eceran yang telah melayani kebutuhan sehari-hari warga perumahan dan mahasiswa kos di kawasan Padang Bulan, Medan selama lebih dari 10 tahun.",
  alamat:
    "Komp. Griya Kampus, Gg. Susuk II Blok A7, Padang Bulan, Kecamatan Medan Baru, Kota Medan, Sumatera Utara 20155",
  jamOperasional: "08.00–23.00 WIB (Buka Setiap Hari)",
  whatsappNomor: "6281200000000", // Placeholder: ganti dengan nomor WA resmi Hesea Mart
  whatsappTampil: "0812-0000-0000 (Placeholder - Mudah Diganti)",
  metodePembayaran: ["Tunai di Kasir", "QRIS Hesea Mart (Verifikasi di Toko)"],
  infoPengambilan:
    "Pesanan diambil langsung di toko Hesea Mart (Self-Pickup). Saat ini toko belum menyediakan layanan pesan antar.",
  batasStokMenipis: 5,
  batasMarginTipisPersen: 10,
};

const KATEGORI_PRODUK = [
  "Sembako",
  "Minuman",
  "Makanan",
  "Kebutuhan Rumah Tangga",
  "Gas dan Air Galon",
  "Perlengkapan Lainnya",
];

function getInitialDummyData() {
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);

  const products = [
    {
      id: "PRD-001",
      nama: "Beras Ramos Setra 5 kg",
      kategori: "Sembako",
      hargaBeli: 65000,
      hargaJual: 72000,
      stok: 14,
      deskripsi: "Beras pulen kemasan karung 5 kg cocok untuk kebutuhan keluarga maupun anak kos.",
      gambar: buatIlustrasiProduk("Sembako", "BERAS RAMOS 5KG"),
    },
    {
      id: "PRD-002",
      nama: "Minyak Goreng Sawit 2 Liter",
      kategori: "Sembako",
      hargaBeli: 32500,
      hargaJual: 36000,
      stok: 10,
      deskripsi: "Minyak goreng kemasan pouch 2 liter jernih untuk memasak sehari-hari.",
      gambar: buatIlustrasiProduk("Sembako", "MINYAK GORENG 2L"),
    },
    {
      id: "PRD-003",
      nama: "Telur Ayam Ras (1 Papan / 30 Butir)",
      kategori: "Sembako",
      hargaBeli: 49000,
      hargaJual: 54000,
      stok: 4,
      deskripsi: "Telur ayam ras segar pilihan, tersedia per papan isi 30 butir.",
      gambar: buatIlustrasiProduk("Sembako", "TELUR 1 PAPAN"),
    },
    {
      id: "PRD-004",
      nama: "Gula Pasir Putih 1 kg",
      kategori: "Sembako",
      hargaBeli: 15500,
      hargaJual: 18000,
      stok: 18,
      deskripsi: "Gula pasir kristal putih kemasan 1 kg untuk kebutuhan dapur dan minuman.",
      gambar: buatIlustrasiProduk("Sembako", "GULA PASIR 1KG"),
    },
    {
      id: "PRD-005",
      nama: "Mi Instan Goreng Original (1 Bungkus)",
      kategori: "Makanan",
      hargaBeli: 2800,
      hargaJual: 3500,
      stok: 45,
      deskripsi: "Mi instan goreng favorit praktis dan cepat disajikan.",
      gambar: buatIlustrasiProduk("Makanan", "MI INSTAN GORENG"),
    },
    {
      id: "PRD-006",
      nama: "Mi Instan Kuah Soto (1 Bungkus)",
      kategori: "Makanan",
      hargaBeli: 2700,
      hargaJual: 3500,
      stok: 32,
      deskripsi: "Mi instan rasa soto gurih dengan bumbu lengkap.",
      gambar: buatIlustrasiProduk("Makanan", "MI INSTAN SOTO"),
    },
    {
      id: "PRD-007",
      nama: "Gas LPG 3 kg (Tabung Isi Ulang)",
      kategori: "Gas dan Air Galon",
      hargaBeli: 19000,
      hargaJual: 22000,
      stok: 3,
      deskripsi: "Tukar tabung gas LPG 3 kg. Wajib membawa tabung kosong saat pengambilan di toko.",
      gambar: buatIlustrasiProduk("Gas dan Air Galon", "GAS LPG 3 KG"),
    },
    {
      id: "PRD-008",
      nama: "Air Minum Galon Isi Ulang 19 Liter",
      kategori: "Gas dan Air Galon",
      hargaBeli: 4000,
      hargaJual: 6000,
      stok: 12,
      deskripsi: "Air minum galon higienis 19 liter (tukar galon kosong di Hesea Mart).",
      gambar: buatIlustrasiProduk("Gas dan Air Galon", "AIR GALON 19L"),
    },
    {
      id: "PRD-009",
      nama: "Air Mineral Botol 600 ml",
      kategori: "Minuman",
      hargaBeli: 2500,
      hargaJual: 3500,
      stok: 24,
      deskripsi: "Air mineral kemasan botol praktis 600 ml.",
      gambar: buatIlustrasiProduk("Minuman", "AIR MINERAL 600ML"),
    },
    {
      id: "PRD-010",
      nama: "Teh Kotak Melati 250 ml",
      kategori: "Minuman",
      hargaBeli: 3300,
      hargaJual: 4000,
      stok: 16,
      deskripsi: "Minuman teh melati siap minum kemasan kotak 250 ml.",
      gambar: buatIlustrasiProduk("Minuman", "TEH KOTAK 250ML"),
    },
    {
      id: "PRD-011",
      nama: "Susu UHT Full Cream 250 ml",
      kategori: "Minuman",
      hargaBeli: 5800,
      hargaJual: 6200,
      stok: 0,
      deskripsi: "Susu cair UHT full cream kemasan 250 ml. (Contoh produk dengan margin tipis & stok habis).",
      gambar: buatIlustrasiProduk("Minuman", "SUSU UHT 250ML"),
    },
    {
      id: "PRD-012",
      nama: "Keripik Kentang Rasa Balado 68 gr",
      kategori: "Makanan",
      hargaBeli: 8500,
      hargaJual: 10500,
      stok: 11,
      deskripsi: "Makanan ringan keripik kentang renyah rasa balado.",
      gambar: buatIlustrasiProduk("Makanan", "KERIPIK KENTANG"),
    },
    {
      id: "PRD-013",
      nama: "Sabun Cuci Piring Cair 650 ml",
      kategori: "Kebutuhan Rumah Tangga",
      hargaBeli: 11000,
      hargaJual: 13500,
      stok: 9,
      deskripsi: "Cairan pencuci piring ekstrak jeruk nipis kemasan pouch 650 ml.",
      gambar: buatIlustrasiProduk("Kebutuhan Rumah Tangga", "SABUN CUCI PIRING"),
    },
    {
      id: "PRD-014",
      nama: "Deterjen Bubuk Pakaian 770 gr",
      kategori: "Kebutuhan Rumah Tangga",
      hargaBeli: 15000,
      hargaJual: 18000,
      stok: 4,
      deskripsi: "Deterjen bubuk wangi segar untuk mencuci pakaian sehari-hari.",
      gambar: buatIlustrasiProduk("Kebutuhan Rumah Tangga", "DETERJEN 770GR"),
    },
    {
      id: "PRD-015",
      nama: "Buku Tulis 38 Lembar & Pulpen Hitam",
      kategori: "Perlengkapan Lainnya",
      hargaBeli: 4500,
      hargaJual: 6000,
      stok: 20,
      deskripsi: "Paket alat tulis praktis (1 buku tulis 38 lembar + 1 pulpen tinta hitam) untuk mahasiswa & pelajar.",
      gambar: buatIlustrasiProduk("Perlengkapan Lainnya", "BUKU & PULPEN"),
    },
  ];

  const sales = [
    {
      id: "TRX-1001",
      tanggal: twoDaysAgo,
      metode: "Tunai",
      items: [
        { productId: "PRD-001", nama: "Beras Ramos Setra 5 kg", qty: 1, hargaJual: 72000, hargaBeli: 65000 },
        { productId: "PRD-002", nama: "Minyak Goreng Sawit 2 Liter", qty: 1, hargaJual: 36000, hargaBeli: 32500 },
      ],
      total: 108000,
      totalModal: 97500,
    },
    {
      id: "TRX-1002",
      tanggal: yesterday,
      metode: "QRIS",
      items: [
        { productId: "PRD-005", nama: "Mi Instan Goreng Original (1 Bungkus)", qty: 5, hargaJual: 3500, hargaBeli: 2800 },
        { productId: "PRD-008", nama: "Air Minum Galon Isi Ulang 19 Liter", qty: 2, hargaJual: 6000, hargaBeli: 4000 },
      ],
      total: 29500,
      totalModal: 22000,
    },
    {
      id: "TRX-1003",
      tanggal: today,
      metode: "Tunai",
      items: [
        { productId: "PRD-003", nama: "Telur Ayam Ras (1 Papan / 30 Butir)", qty: 1, hargaJual: 54000, hargaBeli: 49000 },
        { productId: "PRD-004", nama: "Gula Pasir Putih 1 kg", qty: 2, hargaJual: 18000, hargaBeli: 15500 },
      ],
      total: 90000,
      totalModal: 80000,
    },
  ];

  const stockHistory = [
    {
      id: "STK-001",
      tanggal: twoDaysAgo,
      productId: "PRD-001",
      namaProduk: "Beras Ramos Setra 5 kg",
      jenis: "Masuk",
      jumlah: 15,
      sisaStok: 15,
      keterangan: "Stok awal dari agen beras Medan",
    },
    {
      id: "STK-002",
      tanggal: yesterday,
      productId: "PRD-007",
      namaProduk: "Gas LPG 3 kg (Tabung Isi Ulang)",
      jenis: "Keluar",
      jumlah: 4,
      sisaStok: 3,
      keterangan: "Penjualan langsung sore hari",
    },
  ];

  const damagedItems = [
    {
      id: "RSK-001",
      tanggal: yesterday,
      productId: "PRD-011",
      namaProduk: "Susu UHT Full Cream 250 ml",
      jumlah: 2,
      alasan: "Kedaluwarsa",
      estimasiKerugian: 11600,
    },
  ];

  const priceHistory = [
    {
      id: "HRG-001",
      tanggal: yesterday,
      productId: "PRD-003",
      namaProduk: "Telur Ayam Ras (1 Papan / 30 Butir)",
      hargaBeliLama: 47000,
      hargaBeliBaru: 49000,
      hargaJualLama: 52000,
      hargaJualBaru: 54000,
      catatan: "Penyesuaian harga pemasok telur",
    },
  ];

  const debts = [
    {
      id: "UTG-001",
      namaPelanggan: "Ibu Siti (Blok A4)",
      kontak: "0813-7711-2201",
      keterangan: "Belanja beras 5 kg & minyak goreng 2L",
      tanggal: twoDaysAgo,
      totalUtang: 108000,
      sudahDibayar: 50000,
      riwayatBayar: [
        { tanggal: yesterday, nominal: 50000, catatan: "Cicilan pertama tunai" },
      ],
    },
    {
      id: "UTG-002",
      namaPelanggan: "Rizky (Anak Kos Gg. Susuk)",
      kontak: "0821-6644-8890",
      keterangan: "Gas LPG 3 kg & air galon",
      tanggal: yesterday,
      totalUtang: 28000,
      sudahDibayar: 0,
      riwayatBayar: [],
    },
  ];

  const orders = [
    {
      id: "ORD-202601",
      tanggal: new Date(Date.now() - 3600000).toISOString(),
      namaPelanggan: "Nadia Putri",
      noWhatsapp: "0812-3456-7890",
      metodePembayaran: "Tunai",
      status: "Siap Diambil",
      stokSudahDipotong: false,
      items: [
        { productId: "PRD-008", nama: "Air Minum Galon Isi Ulang 19 Liter", qty: 1, hargaJual: 6000 },
        { productId: "PRD-005", nama: "Mi Instan Goreng Original (1 Bungkus)", qty: 3, hargaJual: 3500 },
      ],
      total: 16500,
    },
    {
      id: "ORD-202602",
      tanggal: new Date().toISOString(),
      namaPelanggan: "Budi Santoso",
      noWhatsapp: "0852-9988-7766",
      metodePembayaran: "QRIS",
      status: "Baru",
      stokSudahDipotong: false,
      items: [
        { productId: "PRD-007", nama: "Gas LPG 3 kg (Tabung Isi Ulang)", qty: 1, hargaJual: 22000 },
      ],
      total: 22000,
    },
  ];

  return {
    products,
    sales,
    stockHistory,
    damagedItems,
    priceHistory,
    debts,
    orders,
  };
}
