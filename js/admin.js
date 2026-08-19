/**
 * Admin panel logic. Access is gated client-side by checking the signed-in
 * user's email against window.BOOKHAVEN_CONFIG.ADMIN_EMAILS (see auth.js).
 * IMPORTANT: this is a UI convenience only, not real security — see README.
 */
(function () {
  Auth.init();
  const gate = document.getElementById("admin-gate");
  const shell = document.getElementById("admin-shell");

  let booksCache = [];
  let ordersCache = [];
  let usersCache = [];

  function renderGate() {
    const session = Auth.getSession();
    if (!session) {
      gate.style.display = "block";
      shell.style.display = "none";
      gate.innerHTML = `
        <div style="min-height:100vh; display:flex; align-items:center; justify-content:center; background:var(--color-bg); padding:20px;">
          <div class="empty-state" style="background:#fff; border-radius:var(--radius); box-shadow:var(--shadow-md); max-width:420px;">
            <i class="fa-solid fa-user-shield"></i>
            <h2>Admin Access Required</h2>
            <p>Please sign in with an authorized admin account to view this panel.</p>
            <button class="btn btn-primary" id="admin-signin-btn" style="margin-top:14px;">Sign In</button>
            <p class="muted" style="font-size:0.8rem; margin-top:18px;">Not an admin? <a href="index.html" style="text-decoration:underline;">Return to store</a></p>
          </div>
        </div>
      `;
      document.getElementById("admin-signin-btn").addEventListener("click", UI.openLoginModal);
      return false;
    }
    if (!Auth.isAdmin(session)) {
      gate.style.display = "block";
      shell.style.display = "none";
      gate.innerHTML = `
        <div style="min-height:100vh; display:flex; align-items:center; justify-content:center; background:var(--color-bg); padding:20px;">
          <div class="empty-state" style="background:#fff; border-radius:var(--radius); box-shadow:var(--shadow-md); max-width:420px;">
            <i class="fa-solid fa-ban" style="color:var(--color-danger);"></i>
            <h2>Access Denied</h2>
            <p>Your account (${session.email}) does not have admin privileges.</p>
            <a href="index.html" class="btn btn-outline" style="margin-top:14px;">Return to Store</a>
          </div>
        </div>
      `;
      return false;
    }
    gate.style.display = "none";
    shell.style.display = "grid";
    document.getElementById("admin-user-chip").innerHTML = `
      <div class="user-chip">
        ${session.picture ? `<img src="${session.picture}" alt="${session.name}" referrerpolicy="no-referrer">` : `<div class="avatar-fallback">${UI.initials(session.name)}</div>`}
        <span style="font-weight:600; font-size:0.88rem;">${session.name}</span>
      </div>
    `;
    return true;
  }

  // ---------------- Navigation ----------------
  function setupNav() {
    document.querySelectorAll(".admin-nav-item[data-section]").forEach((item) => {
      item.addEventListener("click", () => {
        document.querySelectorAll(".admin-nav-item[data-section]").forEach((i) => i.classList.remove("active"));
        item.classList.add("active");
        document.querySelectorAll(".admin-section").forEach((s) => s.classList.remove("active"));
        document.getElementById(`section-${item.dataset.section}`).classList.add("active");
        document.getElementById("admin-page-title").textContent = item.textContent.trim();
      });
    });
  }

  // ---------------- Dashboard ----------------
  async function loadDashboard() {
    document.getElementById("stat-books").textContent = booksCache.length;
    document.getElementById("stat-orders").textContent = ordersCache.length;
    const revenue = ordersCache.reduce((sum, o) => sum + (o.total || 0), 0);
    document.getElementById("stat-revenue").textContent = `${window.BOOKHAVEN_CONFIG.CURRENCY}${revenue.toFixed(2)}`;
    document.getElementById("stat-users").textContent = usersCache.length;

    const recent = [...ordersCache].sort((a, b) => (b.created_at || 0) - (a.created_at || 0)).slice(0, 5);
    const recentWrap = document.getElementById("dashboard-recent-orders");
    if (recent.length === 0) {
      recentWrap.innerHTML = `<p class="muted">No orders yet.</p>`;
    } else {
      recentWrap.innerHTML = `
        <table class="admin-table">
          <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            ${recent
              .map(
                (o) => `
              <tr>
                <td>#${o.id.slice(0, 8).toUpperCase()}</td>
                <td>${UI.escapeHtml(o.customer_name || o.customer_email)}</td>
                <td>${window.BOOKHAVEN_CONFIG.CURRENCY}${(o.total || 0).toFixed(2)}</td>
                <td><span class="status-badge status-${(o.status || "pending").toLowerCase()}">${o.status || "Pending"}</span></td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>`;
    }

    const lowStock = booksCache.filter((b) => (b.stock || 0) <= 5).sort((a, b) => a.stock - b.stock).slice(0, 5);
    const lowStockWrap = document.getElementById("dashboard-low-stock");
    if (lowStock.length === 0) {
      lowStockWrap.innerHTML = `<p class="muted">All books are well stocked.</p>`;
    } else {
      lowStockWrap.innerHTML = `
        <table class="admin-table">
          <thead><tr><th>Title</th><th>Stock</th></tr></thead>
          <tbody>
            ${lowStock
              .map(
                (b) => `<tr><td>${UI.escapeHtml(b.title)}</td><td class="stock-low">${b.stock} left</td></tr>`
              )
              .join("")}
          </tbody>
        </table>`;
    }
  }

  // ---------------- Books ----------------
  function renderBooksTable() {
    const tbody = document.getElementById("admin-books-tbody");
    if (booksCache.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" class="text-center muted" style="padding:30px;">No books yet. Click "Add Book" to create one.</td></tr>`;
      return;
    }
    tbody.innerHTML = booksCache
      .map(
        (b) => `
      <tr data-id="${b.id}">
        <td><img src="${b.cover_image || "assets/book-cover.svg"}" alt=""></td>
        <td>${UI.escapeHtml(b.title)}</td>
        <td>${UI.escapeHtml(b.author || "")}</td>
        <td>${UI.escapeHtml(b.category || "")}</td>
        <td>${window.BOOKHAVEN_CONFIG.CURRENCY}${(b.price || 0).toFixed(2)}</td>
        <td class="${(b.stock || 0) <= 5 ? "stock-low" : ""}">${b.stock || 0}</td>
        <td>${b.featured ? '<i class="fa-solid fa-star" style="color:var(--color-accent);"></i>' : "—"}</td>
        <td>
          <div class="table-actions">
            <button class="icon-action edit-book-btn" title="Edit"><i class="fa-solid fa-pen"></i></button>
            <button class="icon-action danger delete-book-btn" title="Delete"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>
    `
      )
      .join("");

    tbody.querySelectorAll(".edit-book-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.closest("tr").dataset.id;
        openBookModal(booksCache.find((b) => b.id === id));
      });
    });
    tbody.querySelectorAll(".delete-book-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.closest("tr").dataset.id;
        const book = booksCache.find((b) => b.id === id);
        if (!confirm(`Delete "${book.title}"? This cannot be undone.`)) return;
        try {
          await Api.remove("books", id);
          booksCache = booksCache.filter((b) => b.id !== id);
          renderBooksTable();
          loadDashboard();
          UI.toast("Book deleted", "success");
        } catch (e) {
          UI.toast("Failed to delete book", "error");
        }
      });
    });
  }

  function openBookModal(book = null) {
    document.getElementById("book-modal-title").textContent = book ? "Edit Book" : "Add New Book";
    document.getElementById("book-id").value = book?.id || "";
    document.getElementById("book-title").value = book?.title || "";
    document.getElementById("book-author").value = book?.author || "";
    document.getElementById("book-description").value = book?.description || "";
    document.getElementById("book-price").value = book?.price ?? "";
    document.getElementById("book-original-price").value = book?.original_price ?? "";
    document.getElementById("book-stock").value = book?.stock ?? "";
    document.getElementById("book-category").value = book?.category || "Fiction";
    document.getElementById("book-rating").value = book?.rating ?? 4.5;
    document.getElementById("book-cover").value = book?.cover_image || "";
    document.getElementById("book-isbn").value = book?.isbn || "";
    document.getElementById("book-featured").checked = !!book?.featured;
    document.getElementById("book-release-date").value = book?.release_date ? new Date(book.release_date).toISOString().slice(0,16) : "";
    document.getElementById("book-preorder").checked = !!book?.preorder;
    document.getElementById("book-modal").classList.add("open");
  }

  document.getElementById("add-book-btn").addEventListener("click", () => openBookModal());
  document.getElementById("book-modal-close").addEventListener("click", () => {
    document.getElementById("book-modal").classList.remove("open");
  });
  document.getElementById("book-modal").addEventListener("click", (e) => {
    if (e.target.id === "book-modal") document.getElementById("book-modal").classList.remove("open");
  });

  document.getElementById("book-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("book-id").value;
    const payload = {
      title: document.getElementById("book-title").value,
      author: document.getElementById("book-author").value,
      description: document.getElementById("book-description").value,
      price: parseFloat(document.getElementById("book-price").value) || 0,
      original_price: parseFloat(document.getElementById("book-original-price").value) || 0,
      stock: parseInt(document.getElementById("book-stock").value) || 0,
      category: document.getElementById("book-category").value,
      rating: parseFloat(document.getElementById("book-rating").value) || 0,
      cover_image: document.getElementById("book-cover").value,
      isbn: document.getElementById("book-isbn").value,
      featured: document.getElementById("book-featured").checked,
      release_date: document.getElementById("book-release-date").value ? new Date(document.getElementById("book-release-date").value).toISOString() : null,
      preorder: document.getElementById("book-preorder").checked
    };

    const saveBtn = document.getElementById("book-save-btn");
    saveBtn.disabled = true;
    saveBtn.textContent = "Saving…";

    try {
      if (id) {
        await Api.update("books", id, payload);
        const idx = booksCache.findIndex((b) => b.id === id);
        if (idx > -1) booksCache[idx] = { ...booksCache[idx], ...payload };
        UI.toast("Book updated", "success");
      } else {
        payload.id = crypto.randomUUID();
        const created = await Api.create("books", payload);
        booksCache.push(created);
        UI.toast("Book added", "success");
      }
      document.getElementById("book-modal").classList.remove("open");
      renderBooksTable();
      loadDashboard();
    } catch (err) {
      console.error(err);
      UI.toast("Failed to save book", "error");
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = "Save Book";
    }
  });

  // ---------------- Orders ----------------
  function renderOrdersTable() {
    const tbody = document.getElementById("admin-orders-tbody");
    if (ordersCache.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center muted" style="padding:30px;">No orders yet.</td></tr>`;
      return;
    }
    const sorted = [...ordersCache].sort((a, b) => (b.created_at || 0) - (a.created_at || 0));
    tbody.innerHTML = sorted
      .map((o) => {
        let items = [];
        try {
          items = JSON.parse(o.items_json || "[]");
        } catch {}
        return `
        <tr data-id="${o.id}">
          <td>#${o.id.slice(0, 8).toUpperCase()}</td>
          <td>${UI.escapeHtml(o.customer_name || "")}<br><span class="muted" style="font-size:0.8rem;">${UI.escapeHtml(o.customer_email || "")}</span></td>
          <td>${items.length} item${items.length !== 1 ? "s" : ""}</td>
          <td>${window.BOOKHAVEN_CONFIG.CURRENCY}${(o.total || 0).toFixed(2)}</td>
          <td>
            <select class="status-select order-status-select">
              ${["Pending", "Processing", "Shipped", "Delivered", "Cancelled"]
                .map((s) => `<option value="${s}" ${o.status === s ? "selected" : ""}>${s}</option>`)
                .join("")}
            </select>
          </td>
          <td>${o.created_at ? new Date(o.created_at).toLocaleDateString() : "—"}</td>
        </tr>
      `;
      })
      .join("");

    tbody.querySelectorAll(".order-status-select").forEach((sel) => {
      sel.addEventListener("change", async () => {
        const id = sel.closest("tr").dataset.id;
        try {
          await Api.update("orders", id, { status: sel.value });
          const order = ordersCache.find((o) => o.id === id);
          if (order) order.status = sel.value;
          UI.toast("Order status updated", "success");
          loadDashboard();
        } catch (e) {
          UI.toast("Failed to update order", "error");
        }
      });
    });
  }

  // ---------------- Users ----------------
  function renderUsersTable() {
    const tbody = document.getElementById("admin-users-tbody");
    if (usersCache.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" class="text-center muted" style="padding:30px;">No users registered yet.</td></tr>`;
      return;
    }
    tbody.innerHTML = usersCache
      .map(
        (u) => `
      <tr>
        <td>${u.avatar_url ? `<img src="${u.avatar_url}" style="width:34px;height:34px;border-radius:50%;object-fit:cover;" referrerpolicy="no-referrer">` : `<div class="avatar-fallback">${UI.initials(u.name)}</div>`}</td>
        <td>${UI.escapeHtml(u.name || "")}</td>
        <td>${UI.escapeHtml(u.email || "")}</td>
        <td>${u.role === "admin" ? '<span class="badge-admin" style="display:inline-block;">Admin</span>' : '<span class="badge-customer">Customer</span>'}</td>
      </tr>
    `
      )
      .join("");
  }

  async function loadSettings(){ try { document.getElementById("setting-upi-id").value=await Api.getSetting("upi_id"); document.getElementById("setting-payee-name").value=await Api.getSetting("payee_name"); } catch(e){} }
  document.getElementById("save-settings-btn")?.addEventListener("click", async()=>{ try { await Api.setSetting("upi_id",document.getElementById("setting-upi-id").value.trim()); await Api.setSetting("payee_name",document.getElementById("setting-payee-name").value.trim()); UI.toast("UPI settings saved","success"); } catch(e){ UI.toast(e.message||"Could not save settings","error"); } });
  // ---------------- Init ----------------
  async function loadAll() {
    try {
      [booksCache, ordersCache, usersCache] = await Promise.all([
        Api.getAll("books"),
        Api.getAll("orders"),
        Api.getAll("users")
      ]);
      renderBooksTable();
      renderOrdersTable();
      renderUsersTable();
      loadDashboard();
    } catch (e) {
      console.error(e);
      UI.toast("Failed to load admin data", "error");
    }
  }

  Auth.onChange(() => {
    if (renderGate()) loadAll();
  });

  if (renderGate()) {
    setupNav();
    loadSettings();
    loadAll();
  } else {
    setupNav();
  }
})();
