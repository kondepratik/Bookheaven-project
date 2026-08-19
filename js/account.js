/**
 * Account page: profile summary + order history for the signed-in user.
 */
(function () {
  UI.renderHeader("");
  UI.renderFooter();

  const gate = document.getElementById("account-gate");
  const content = document.getElementById("account-content");

  function renderProfile(session) {
    document.getElementById("account-avatar").innerHTML = session.picture
      ? `<img src="${session.picture}" alt="${session.name}" referrerpolicy="no-referrer">`
      : `<div class="avatar-fallback-lg">${UI.initials(session.name)}</div>`;
    document.getElementById("account-name").textContent = session.name || "Reader";
    document.getElementById("account-email").textContent = session.email || "";
    const isAdmin = Auth.isAdmin(session);
    document.getElementById("account-role-badge").innerHTML = isAdmin
      ? '<span class="badge-admin">Admin</span>'
      : '<span class="badge-customer">Customer</span>';
    document.getElementById("admin-link-wrap").style.display = isAdmin ? "block" : "none";
  }

  async function renderOrders(session) {
    const ordersWrap = document.getElementById("orders-list");
    ordersWrap.innerHTML = '<div class="spinner"></div>';
    try {
      const allOrders = await Api.getAll("orders");
      const mine = allOrders
        .filter((o) => o.customer_email === session.email)
        .sort((a, b) => (b.created_at || 0) - (a.created_at || 0));

      if (mine.length === 0) {
        ordersWrap.innerHTML = `<div class="empty-state"><i class="fa-solid fa-box-open"></i><p>You haven't placed any orders yet.</p><a href="shop.html" class="btn btn-primary" style="margin-top:10px;">Start Shopping</a></div>`;
        return;
      }

      ordersWrap.innerHTML = mine
        .map((order) => {
          let items = [];
          try {
            items = JSON.parse(order.items_json || "[]");
          } catch {}
          const statusClass = {
            Pending: "status-pending",
            Processing: "status-processing",
            Shipped: "status-shipped",
            Delivered: "status-delivered",
            Cancelled: "status-cancelled"
          }[order.status] || "status-pending";

          return `
            <div class="order-card">
              <div class="order-card-head">
                <div>
                  <strong>Order #${order.id.slice(0, 8).toUpperCase()}</strong>
                  <span class="muted" style="display:block; font-size:0.82rem;">${new Date(order.created_at || Date.now()).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</span>
                </div>
                <span class="status-badge ${statusClass}">${order.status || "Pending"}</span>
              </div>
              <div class="order-items">
                ${items.map((i) => `<span>${UI.escapeHtml(i.title)} × ${i.qty}</span>`).join(", ")}
              </div>
              <div class="order-card-foot">
                <span class="muted">${items.length} item${items.length !== 1 ? "s" : ""}</span>
                <strong>${window.BOOKHAVEN_CONFIG.CURRENCY}${(order.total || 0).toFixed(2)}</strong>
              </div>
            </div>
          `;
        })
        .join("");
    } catch (e) {
      console.error(e);
      ordersWrap.innerHTML = `<div class="empty-state"><i class="fa-solid fa-triangle-exclamation"></i><p>Could not load your orders.</p></div>`;
    }
  }

  function init() {
    const session = Auth.getSession();
    if (!session) {
      gate.style.display = "block";
      content.style.display = "none";
      return;
    }
    gate.style.display = "none";
    content.style.display = "block";
    renderProfile(session);
    renderOrders(session);
  }

  gate.innerHTML = `
    <div class="empty-state">
      <i class="fa-solid fa-user-lock"></i>
      <p>Please sign in to view your account.</p>
      <button class="btn btn-primary" id="account-signin-btn" style="margin-top:10px;">Sign In</button>
    </div>
  `;
  document.getElementById("account-signin-btn").addEventListener("click", UI.openLoginModal);
  document.getElementById("account-logout-btn")?.addEventListener("click", () => {
    Auth.logout();
    UI.toast("Signed out", "success");
  });

  Auth.onChange(init);
  init();
})();
