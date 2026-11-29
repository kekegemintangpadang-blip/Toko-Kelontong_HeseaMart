// ==========================================================================
// ADMIN AUTHENTICATION (SIMULASI LOGIN FRONTEND)
// ==========================================================================

const DEMO_ADMIN = {
  username: "admin",
  password: "heseamart123",
  namaTampil: "Bapak Hotma Hutapea (Pemilik Toko)",
};

const AdminAuth = {
  isLoggedIn() {
    return localStorage.getItem(STORAGE_KEYS.ADMIN_SESSION) === "authenticated";
  },

  login(username, password) {
    if (
      username.trim() === DEMO_ADMIN.username &&
      password === DEMO_ADMIN.password
    ) {
      localStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, "authenticated");
      return true;
    }
    return false;
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
    window.location.href = "admin-login.html";
  },

  requireAuth() {
    if (!this.isLoggedIn()) {
      window.location.href = "admin-login.html";
    }
  },
};

// Handler jika berada di halaman admin-login.html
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
      document.getElementById("login-username").value = DEMO_ADMIN.username;
      document.getElementById("login-password").value = DEMO_ADMIN.password;
      showToast("Akun demo berhasil diisi. Klik Masuk ke Dashboard.");
    });
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = document.getElementById("login-username").value;
    const pass = document.getElementById("login-password").value;
    const errBox = document.getElementById("login-error-box");

    if (!user.trim() || !pass.trim()) {
      errBox.textContent = "Username dan password wajib diisi.";
      errBox.style.display = "block";
      return;
    }

    if (AdminAuth.login(user, pass)) {
      window.location.href = "admin.html";
    } else {
      errBox.textContent =
        "Username atau password tidak sesuai. Gunakan akun demo: admin / heseamart123.";
      errBox.style.display = "block";
    }
  });
});
