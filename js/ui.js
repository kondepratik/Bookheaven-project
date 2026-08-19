/**
 * Shared UI chrome: header (with auth state), footer, toasts, login modal.
 */
const UI = (() => {
  function toast(message, type = "info") {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      document.body.appendChild(container);
    }
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    const icon = type === "success" ? "fa-circle-check" : type === "error" ? "fa-circle-exclamation" : "fa-circle-info";
    el.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.3s";
      setTimeout(() => el.remove(), 300);
    }, 2800);
  }

  function initials(name) {
    if (!name) return "U";
    return name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }

  function renderHeader(activePage = "") {
    const headerEl = document.getElementById("site-header");
    if (!headerEl) return;
    headerEl.innerHTML = `
      <div class="nav-wrap container">
        <a href="index.html" class="brand"><i class="fa-solid fa-book-open"></i> ${window.BOOKHAVEN_CONFIG.STORE_NAME}</a>
        <button class="nav-toggle" id="nav-toggle" aria-label="Toggle menu"><i class="fa-solid fa-bars"></i></button>
        <ul class="nav-links" id="nav-links">
          <li><a href="index.html" class="${activePage === "home" ? "active" : ""}">Home</a></li>
          <li><a href="shop.html" class="${activePage === "shop" ? "active" : ""}">Shop</a></li>
          <li><a href="index.html#about" >About</a></li>
          <li><a href="index.html#contact">Contact</a></li>
        </ul>
        <div class="nav-actions">
          <a href="cart.html" class="icon-btn" aria-label="Cart">
            <i class="fa-solid fa-cart-shopping"></i>
            <span class="cart-count">0</span>
          </a>
          <div id="auth-slot"></div>
        </div>
      </div>
    `;

    const navToggle = document.getElementById("nav-toggle");
    const navLinks = document.getElementById("nav-links");
    navToggle?.addEventListener("click", () => navLinks.classList.toggle("open"));

    renderAuthSlot();
    Auth.onChange(() => renderAuthSlot());
    Cart.updateBadge();
  }

  function renderAuthSlot() {
    const slot = document.getElementById("auth-slot");
    if (!slot) return;
    const session = Auth.getSession();
    if (!session) {
      slot.innerHTML = `<button class="btn btn-primary btn-sm" id="open-login-btn"><i class="fa-solid fa-user"></i> Sign In</button>`;
      document.getElementById("open-login-btn")?.addEventListener("click", openLoginModal);
      return;
    }
    const isAdmin = Auth.isAdmin(session);
    slot.innerHTML = `
      <div style="position:relative;">
        <div class="user-chip" id="user-chip">
          ${session.picture ? `<img src="${session.picture}" alt="${session.name}" referrerpolicy="no-referrer">` : `<div class="avatar-fallback">${initials(session.name)}</div>`}
          <span style="font-weight:600; font-size:0.88rem;">${session.name?.split(" ")[0] || "Account"}</span>
          <i class="fa-solid fa-chevron-down" style="font-size:0.7rem;"></i>
        </div>
        <div class="user-menu" id="user-menu">
          <div style="padding:10px 12px; font-size:0.8rem; color:var(--color-text-muted); border-bottom:1px solid var(--color-border); margin-bottom:6px;">
            ${session.email}
          </div>
          <a href="account.html"><i class="fa-solid fa-user"></i> My Account</a>
          <a href="account.html#orders"><i class="fa-solid fa-box"></i> My Orders</a>
          ${isAdmin ? `<a href="admin.html"><i class="fa-solid fa-gauge"></i> Admin Panel <span class="badge-admin">Admin</span></a>` : ""}
          <hr>
          <button id="logout-btn"><i class="fa-solid fa-right-from-bracket"></i> Sign Out</button>
        </div>
      </div>
    `;
    const chip = document.getElementById("user-chip");
    const menu = document.getElementById("user-menu");
    chip.addEventListener("click", (e) => {
      e.stopPropagation();
      menu.classList.toggle("open");
    });
    document.addEventListener("click", () => menu.classList.remove("open"));
    document.getElementById("logout-btn").addEventListener("click", () => {
      Auth.logout();
      toast("Signed out successfully", "success");
    });
  }

  function openLoginModal() { window.location.href = "login.html"; }
  function closeLoginModal() {
    document.getElementById("login-modal")?.classList.remove("open");
  }

  function renderFooter() {
    const footerEl = document.getElementById("site-footer");
    if (!footerEl) return;
    footerEl.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="footer-brand"><i class="fa-solid fa-book-open"></i> ${window.BOOKHAVEN_CONFIG.STORE_NAME}</div>
            <p style="max-width:320px; font-size:0.9rem;">Curated books for curious minds. From timeless classics to the latest bestsellers, delivered right to your door.</p>
            <div class="social-row">
              <a href="#" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
              <a href="#" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>
              <a href="#" aria-label="Twitter"><i class="fa-brands fa-x-twitter"></i></a>
            </div>
          </div>
          <div>
            <h4>Shop</h4>
            <ul>
              <li><a href="shop.html">All Books</a></li>
              <li><a href="shop.html?category=Fiction">Fiction</a></li>
              <li><a href="shop.html?category=Non-Fiction">Non-Fiction</a></li>
              <li><a href="shop.html?category=Children">Children</a></li>
            </ul>
          </div>
          <div>
            <h4>Account</h4>
            <ul>
              <li><a href="account.html">My Account</a></li>
              <li><a href="cart.html">My Cart</a></li>
              <li><a href="account.html#orders">Order History</a></li>
              <li><a href="admin.html">Admin Panel</a></li>
            </ul>
          </div>
          <div id="contact">
            <h4>Contact Us</h4>
            <ul>
              <li><i class="fa-solid fa-location-dot"></i> 221B Baker Street, London</li>
              <li><i class="fa-solid fa-phone"></i> +1 (555) 010-2030</li>
              <li><i class="fa-solid fa-envelope"></i> hello@bookhaven.example</li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          &copy; ${new Date().getFullYear()} ${window.BOOKHAVEN_CONFIG.STORE_NAME}. All rights reserved.
        </div>
      </div>
    `;
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
  }

  return { toast, renderHeader, renderFooter, openLoginModal, closeLoginModal, initials, escapeHtml };
})();

document.addEventListener("DOMContentLoaded", () => {
  Auth.init();
});
