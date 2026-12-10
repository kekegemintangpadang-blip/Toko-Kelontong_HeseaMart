// ==========================================================================
// ADMIN AUTHENTICATION (SIMULASI LOGIN FRONTEND)
// ==========================================================================

const DEMO_ADMIN = {
  username: "admin",
  password: "heseamart123",
  namaTampil: "Bapak Hotma Hutapea (Pemilik Toko)",
};

const ADMIN_SESSION_KEY =
  (typeof STORAGE_KEYS !== "undefined" && STORAGE_KEYS.ADMIN_SESSION) ||
  "heseamart_admin_session";

const AdminAuth = {
  isLoggedIn() {
    return localStorage.getItem(ADMIN_SESSION_KEY) === "authenticated";
  },

  login(username, password) {
    if (
      String(username || "").trim() === DEMO_ADMIN.username &&
      password === DEMO_ADMIN.password
    ) {
      localStorage.setItem(ADMIN_SESSION_KEY, "authenticated");
      return true;
    }
    return false;
  },

  logout() {
    localStorage.removeItem(ADMIN_SESSION_KEY);
    window.location.href = "admin-login.html";
  },

  requireAuth() {
    if (!this.isLoggedIn()) {
      window.location.href = "admin-login.html";
    }
  },
};

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("admin-login-form");
  if (!loginForm) return;

  if (AdminAuth.isLoggedIn()) {
    window.location.href = "admin.html";
    return;
  }

  const togglePwdBtn = document.getElementById("toggle-password-btn");
  const pwdInput = document.getElementById("login-password");
  if (togglePwdBtn && pwdInput) {
    togglePwdBtn.addEventListener("click", () => {
      const isPwd = pwdInput.type === "password";
      pwdInput.type = isPwd ? "text" : "password";
      togglePwdBtn.textContent = isPwd ? "Sembunyikan" : "Lihat";
    });
  }

  const fillDemoBtn = document.getElementById("fill-demo-btn");
  if (fillDemoBtn) {
    fillDemoBtn.addEventListener("click", () => {
      const userEl = document.getElementById("login-username");
      const passEl = document.getElementById("login-password");
      if (userEl) userEl.value = DEMO_ADMIN.username;
      if (passEl) passEl.value = DEMO_ADMIN.password;
      if (typeof showToast === "function") {
        showToast("Akun demo berhasil diisi. Klik Masuk ke Dashboard.");
      }
    });
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = document.getElementById("login-username")?.value || "";
    const pass = document.getElementById("login-password")?.value || "";
    const errBox = document.getElementById("login-error-box");

    if (!user.trim() || !pass.trim()) {
      if (errBox) {
        errBox.textContent = "Username dan password wajib diisi.";
        errBox.style.display = "block";
      }
      return;
    }

    if (AdminAuth.login(user, pass)) {
      window.location.href = "admin.html";
    } else if (errBox) {
      errBox.textContent =
        "Username atau password tidak sesuai. Gunakan akun demo: admin / heseamart123.";
      errBox.style.display = "block";
    }
  });
});