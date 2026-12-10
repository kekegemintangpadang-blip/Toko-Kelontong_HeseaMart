// ==========================================================================
// ADMIN MODULE 2: MANAJEMEN PRODUK (CRUD, DETAIL & IMPOR CSV)
// ==========================================================================

function getProductImgSrc(p) {
  return (
    p.gambar ||
    (typeof buatIlustrasiProduk === "function"
      ? buatIlustrasiProduk(p.kategori, p.nama)
      : "")
  );
}

function escapeCSVField(value) {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function initAdminProducts() {
  const searchInput = document.getElementById("admin-product-search");
  const catFilter = document.getElementById("admin-product-cat-filter");

  if (catFilter && catFilter.options.length <= 1) {
    KATEGORI_PRODUK.forEach((k) => {
      const opt = document.createElement("option");
      opt.value = k;
      opt.textContent = k;
      catFilter.appendChild(opt);
    });
  }

  const formKat = document.getElementById("prod-form-kategori");
  if (formKat && formKat.options.length === 0) {
    KATEGORI_PRODUK.forEach((k) => {
      const opt = document.createElement("option");
      opt.value = k;
      opt.textContent = k;
      formKat.appendChild(opt);
    });
  }

  if (searchInput) searchInput.addEventListener("input", renderAdminProductsTable);
  if (catFilter) catFilter.addEventListener("change", renderAdminProductsTable);

  const prodForm = document.getElementById("product-crud-form");
  if (prodForm) {
    prodForm.addEventListener("submit", handleSaveProductForm);
  }

  const csvInput = document.getElementById("csv-file-input");
  if (csvInput) {
    csvInput.addEventListener("change", handleCSVFileUpload);
  }
}

async function renderAdminProductsTable() {
  const tbody = document.getElementById("admin-products-tbody");
  if (!tbody) return;

  const q = (document.getElementById("admin-product-search")?.value || "").toLowerCase();
  const kat = document.getElementById("admin-product-cat-filter")?.value || "ALL";

  const products = await StorageService.getProducts();
  const list = products.filter((p) => {
    const matchQ =
      String(p.nama || "").toLowerCase().includes(q) ||
      String(p.id || "").toLowerCase().includes(q);
    const matchK = kat === "ALL" || p.kategori === kat;
    return matchQ && matchK;
  });

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:20px;">Tidak ada data produk.</td></tr>`;
    return;
  }

  tbody.innerHTML = list
    .map((p) => {
      let badge = `<span class="badge badge-success">Tersedia (${p.stok})</span>`;
      if (p.stok <= 0) badge = `<span class="badge badge-danger">Stok Habis</span>`;
      else if (p.stok <= STORE_CONFIG.batasStokMenipis) {
        badge = `<span class="badge badge-warning">Menipis (${p.stok})</span>`;
      }

      const imgSrc = getProductImgSrc(p);

      return `
        <tr>
          <td><img src="${imgSrc}" alt="${escapeHTML(p.nama)}" class="table-thumb" /></td>
          <td>
            <strong>${escapeHTML(p.nama)}</strong><br/>
            <small style="color:var(--text-light);">${escapeHTML(String(p.id))}</small>
          </td>
          <td>${escapeHTML(p.kategori)}</td>
          <td>${formatRupiah(p.hargaBeli)}</td>
          <td><strong>${formatRupiah(p.hargaJual)}</strong></td>
          <td>${badge}</td>
          <td>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary btn-sm" onclick="openAdminProductDetail('${p.id}')">Detail</button>
              <button type="button" class="btn btn-outline btn-sm" onclick="openProductFormModal('${p.id}')">Edit</button>
              <button type="button" class="btn btn-danger btn-sm" onclick="handleDeleteProduct('${p.id}')">Hapus</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

async function openProductFormModal(productId = null) {
  const modal = document.getElementById("product-form-modal");
  const title = document.getElementById("product-form-modal-title");
  const form = document.getElementById("product-crud-form");
  form.reset();

  document.getElementById("prod-form-id").value = productId || "";

  if (productId) {
    const p = await StorageService.getProductById(productId);
    if (!p) return;
    title.textContent = "Edit Data Produk";
    document.getElementById("prod-form-nama").value = p.nama;
    document.getElementById("prod-form-kategori").value = p.kategori;
    document.getElementById("prod-form-beli").value = p.hargaBeli;
    document.getElementById("prod-form-jual").value = p.hargaJual;
    document.getElementById("prod-form-stok").value = p.stok;
    const rawGambar = String(p.gambar || "");
    document.getElementById("prod-form-gambar").value = rawGambar.startsWith("data:image/svg")
      ? ""
      : rawGambar;
    document.getElementById("prod-form-deskripsi").value = p.deskripsi || "";
  } else {
    title.textContent = "Tambah Produk Baru";
  }

  modal.classList.add("active");
}

function closeProductFormModal() {
  document.getElementById("product-form-modal").classList.remove("active");
}

async function handleSaveProductForm(e) {
  e.preventDefault();
  const id = document.getElementById("prod-form-id").value;
  const nama = document.getElementById("prod-form-nama").value.trim();
  const kategori = document.getElementById("prod-form-kategori").value;
  const hargaBeli = Number(document.getElementById("prod-form-beli").value);
  const hargaJual = Number(document.getElementById("prod-form-jual").value);
  const stok = Number(document.getElementById("prod-form-stok").value);
  const gambarInput = document.getElementById("prod-form-gambar").value.trim();
  const deskripsi = document.getElementById("prod-form-deskripsi").value.trim();

  if (!nama) {
    showToast("Nama produk wajib diisi.", true);
    return;
  }

  const gambarFinal = gambarInput || buatIlustrasiProduk(kategori, nama);

  if (id) {
    await StorageService.updateProduct(id, {
      nama,
      kategori,
      hargaBeli,
      hargaJual,
      stok,
      gambar: gambarFinal,
      deskripsi,
    });
    showToast(`Produk "${nama}" berhasil diperbarui.`);
  } else {
    await StorageService.addProduct({
      nama,
      kategori,
      hargaBeli,
      hargaJual,
      stok,
      gambar: gambarFinal,
      deskripsi,
    });
    showToast(`Produk baru "${nama}" berhasil ditambahkan ke katalog.`);
  }

  closeProductFormModal();
  if (typeof refreshAllAdminViews === "function") {
    await refreshAllAdminViews();
  } else {
    await renderAdminProductsTable();
  }
}

async function handleDeleteProduct(id) {
  const p = await StorageService.getProductById(id);
  if (!p) return;
  if (!confirm(`Yakin ingin menghapus "${p.nama}" dari katalog Hesea Mart?`)) return;

  await StorageService.deleteProduct(id);
  showToast(`Produk "${p.nama}" dihapus.`);
  if (typeof refreshAllAdminViews === "function") {
    await refreshAllAdminViews();
  } else {
    await renderAdminProductsTable();
  }
}

async function openAdminProductDetail(id) {
  const p = await StorageService.getProductById(id);
  if (!p) return;
  const untung = (Number(p.hargaJual) || 0) - (Number(p.hargaBeli) || 0);
  const modal = document.getElementById("admin-detail-modal");
  const imgSrc = getProductImgSrc(p);

  document.getElementById("admin-detail-body").innerHTML = `
    <div style="display:flex; gap:16px; align-items:flex-start; flex-wrap:wrap;">
      <img src="${imgSrc}" alt="${escapeHTML(p.nama)}" style="width:130px; height:100px; object-fit:contain; background:var(--green-50); border-radius:8px; border:1px solid var(--border-color); padding:8px;" />
      <div style="flex:1;">
        <span class="badge badge-success">${escapeHTML(p.kategori)}</span>
        <h3 style="margin:6px 0;">${escapeHTML(p.nama)} (${escapeHTML(String(p.id))})</h3>
        <p style="font-size:0.9rem; color:var(--text-muted); margin-bottom:10px;">${escapeHTML(p.deskripsi)}</p>
        <p style="font-size:0.9rem;">
          Harga Beli: <strong>${formatRupiah(p.hargaBeli)}</strong> &bull;
          Harga Jual: <strong>${formatRupiah(p.hargaJual)}</strong> &bull;
          Estimasi Laba: <strong style="color:var(--green-800);">${formatRupiah(untung)}</strong><br/>
          Stok Saat Ini: <strong>${p.stok} unit</strong>
        </p>
      </div>
    </div>
  `;
  modal.classList.add("active");
}

async function downloadTemplateCSV() {
  const products = await StorageService.getProducts();
  const header = "nama,kategori,hargaBeli,hargaJual,stok,deskripsi";

  const rows = (Array.isArray(products) ? products : []).map((p) =>
    [
      escapeCSVField(p.nama),
      escapeCSVField(p.kategori),
      escapeCSVField(Number(p.hargaBeli) || 0),
      escapeCSVField(Number(p.hargaJual) || 0),
      escapeCSVField(Number(p.stok) || 0),
      escapeCSVField(p.deskripsi || ""),
    ].join(",")
  );

  if (rows.length === 0) {
    showToast("Tidak ada data produk aktif untuk diunduh.", true);
    return;
  }

  const csvContent = [header, ...rows].join("\n") + "\n";
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "produk_heseamart.csv";
  a.click();
  URL.revokeObjectURL(url);
}

function handleCSVFileUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async function (event) {
    const text = event.target.result;
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length < 2) {
      showToast("File CSV kosong atau tidak memiliki baris data.", true);
      return;
    }

    const delimiter = lines[0].includes(";") ? ";" : ",";
    let importedCount = 0;

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(delimiter).map((c) => c.trim());
      if (cols.length < 5 || !cols[0]) continue;

      const nama = cols[0];
      const kategori = KATEGORI_PRODUK.includes(cols[1]) ? cols[1] : "Sembako";
      const hargaBeli = Number(cols[2]) || 0;
      const hargaJual = Number(cols[3]) || 0;
      const stok = Number(cols[4]) || 0;
      const deskripsi = cols[5] || "Diimpor dari file CSV toko.";

      await StorageService.addProduct({
        nama,
        kategori,
        hargaBeli,
        hargaJual,
        stok,
        deskripsi,
      });
      importedCount++;
    }

    e.target.value = "";
    if (importedCount > 0) {
      showToast(`Berhasil mengimpor ${importedCount} produk dari CSV ke katalog!`);
      if (typeof refreshAllAdminViews === "function") {
        await refreshAllAdminViews();
      } else {
        await renderAdminProductsTable();
      }
    } else {
      showToast("Tidak ada baris valid yang dapat diimpor. Gunakan format Template CSV.", true);
    }
  };
  reader.readAsText(file);
}