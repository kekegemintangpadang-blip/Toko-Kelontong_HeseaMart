// ==========================================================================
// ADMIN MAIN CONTROLLER: NAVIGASI TAB & SINKRONISASI ANTARMODUL
// ==========================================================================

async function refreshAllAdminViews() {
  if (typeof renderAdminDashboard === "function") await renderAdminDashboard();
  if (typeof renderAdminProductsTable === "function") await renderAdminProductsTable();
  if (typeof renderAdminStock === "function") await renderAdminStock();
  if (typeof renderAdminDamaged === "function") await renderAdminDamaged();
  if (typeof renderAdminSales === "function") await renderAdminSales();
  if (typeof renderAdminPrices === "function") await renderAdminPrices();
  if (typeof renderAdminDebts === "function") await renderAdminDebts();
  if (typeof renderAdminReports === "function") await renderAdminReports();
  if (typeof renderAdminOrders === "function") await renderAdminOrders();
}

function switchAdminTab(sectionId) {
  document.querySelectorAll(".admin-section").forEach((sec) => {
    sec.classList.remove("active");
  });
  document.querySelectorAll(".sidebar-btn").forEach((btn) => {
    btn.classList.remove("active");
  });

  const targetSec = document.getElementById(sectionId);
  if (targetSec) targetSec.classList.add("active");

  const activeBtn = document.querySelector(`.sidebar-btn[data-target="${sectionId}"]`);
  if (activeBtn) activeBtn.classList.add("active");

  const titles = {
    "sec-dashboard": "Dashboard Ringkasan Toko",
    "sec-products": "Manajemen Data Produk",
    "sec-stock": "Manajemen Stok Barang",
    "sec-damaged": "Pencatatan Barang Rusak & Kedaluwarsa",
    "sec-sales": "Pencatatan Transaksi Penjualan",
    "sec-prices": "Manajemen Harga & Margin Keuntungan",
    "sec-debts": "Catatan Utang Pelanggan",
    "sec-reports": "Laporan & Statistik Toko",
    "sec-orders": "Pengelolaan Pesanan Online Pelanggan",
  };

  const topTitle = document.getElementById("admin-topbar-title");
  if (topTitle) topTitle.textContent = titles[sectionId] || "Admin Hesea Mart";

  const sidebar = document.getElementById("admin-sidebar");
  if (sidebar) sidebar.classList.remove("open");
}

document.addEventListener("DOMContentLoaded", async () => {
  AdminAuth.requireAuth();

  if (typeof initAdminProducts === "function") initAdminProducts();
  if (typeof initAdminStock === "function") initAdminStock();
  if (typeof initAdminDamaged === "function") initAdminDamaged();
  if (typeof initAdminSales === "function") initAdminSales();
  if (typeof initAdminPrices === "function") initAdminPrices();
  if (typeof initAdminDebts === "function") initAdminDebts();
  if (typeof initAdminReports === "function") initAdminReports();

  await refreshAllAdminViews();

  document.querySelectorAll(".sidebar-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchAdminTab(btn.getAttribute("data-target"));
    });
  });

  const mobileMenuBtn = document.getElementById("admin-mobile-menu-btn");
  const sidebar = document.getElementById("admin-sidebar");
  if (mobileMenuBtn && sidebar) {
    mobileMenuBtn.addEventListener("click", () => {
      sidebar.classList.toggle("open");
    });
  }

  const resetDemoBtn = document.getElementById("admin-reset-demo-btn");
  if (resetDemoBtn) {
    resetDemoBtn.addEventListener("click", async () => {
      if (
        confirm(
          "Kembalikan seluruh data produk, stok, transaksi, utang, dan pesanan ke data dummy awal?"
        )
      ) {
        StorageService.resetAllDemoData();
        await refreshAllAdminViews();
        showToast("Seluruh data demo berhasil direset ke kondisi awal.");
      }
    });
  }
});