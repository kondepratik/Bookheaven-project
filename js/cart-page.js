/**
 * Cart page logic.
 */
(function () {
  UI.renderHeader("");
  UI.renderFooter();

  const wrap = document.getElementById("cart-wrap");
  const summaryEl = document.getElementById("cart-summary");

  function render() {
    const items = Cart.getItems();
    if (items.length === 0) {
      wrap.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-cart-shopping"></i>
          <p>Your cart is empty.</p>
          <a href="shop.html" class="btn btn-primary" style="margin-top:10px;">Browse Books</a>
        </div>`;
      summaryEl.innerHTML = "";
      return;
    }

    wrap.innerHTML = `
      <div class="cart-list">
        ${items
          .map(
            (item) => `
          <div class="cart-row" data-id="${item.id}">
            <img src="${item.cover_image || "assets/book-cover.svg"}" alt="${UI.escapeHtml(item.title)}">
            <div class="cart-row-info">
              <a href="book.html?id=${item.id}"><h4>${UI.escapeHtml(item.title)}</h4></a>
              <span class="muted">by ${UI.escapeHtml(item.author || "")}</span>
              <span class="book-price">${window.BOOKHAVEN_CONFIG.CURRENCY}${item.price.toFixed(2)}</span>
            </div>
            <div class="cart-row-qty">
              <button class="qty-btn" data-action="dec"><i class="fa-solid fa-minus"></i></button>
              <input type="number" min="1" value="${item.qty}" class="qty-input">
              <button class="qty-btn" data-action="inc"><i class="fa-solid fa-plus"></i></button>
            </div>
            <div class="cart-row-total">${window.BOOKHAVEN_CONFIG.CURRENCY}${(item.price * item.qty).toFixed(2)}</div>
            <button class="remove-btn" aria-label="Remove"><i class="fa-solid fa-trash"></i></button>
          </div>
        `
          )
          .join("")}
      </div>
    `;

    wrap.querySelectorAll(".cart-row").forEach((row) => {
      const id = row.dataset.id;
      row.querySelector('[data-action="inc"]').addEventListener("click", () => {
        const item = Cart.getItems().find((i) => i.id === id);
        Cart.setQty(id, item.qty + 1);
        render();
      });
      row.querySelector('[data-action="dec"]').addEventListener("click", () => {
        const item = Cart.getItems().find((i) => i.id === id);
        Cart.setQty(id, item.qty - 1);
        render();
      });
      row.querySelector(".qty-input").addEventListener("change", (e) => {
        const val = parseInt(e.target.value) || 1;
        Cart.setQty(id, val);
        render();
      });
      row.querySelector(".remove-btn").addEventListener("click", () => {
        Cart.removeItem(id);
        UI.toast("Item removed from cart", "info");
        render();
      });
    });

    const subtotal = Cart.total();
    const shipping = subtotal > 0 ? (subtotal >= 50 ? 0 : 4.99) : 0;
    const total = subtotal + shipping;

    summaryEl.innerHTML = `
      <h3>Order Summary</h3>
      <div class="summary-row"><span>Subtotal</span><span>${window.BOOKHAVEN_CONFIG.CURRENCY}${subtotal.toFixed(2)}</span></div>
      <div class="summary-row"><span>Shipping</span><span>${shipping === 0 ? "Free" : window.BOOKHAVEN_CONFIG.CURRENCY + shipping.toFixed(2)}</span></div>
      <div class="summary-row total"><span>Total</span><span>${window.BOOKHAVEN_CONFIG.CURRENCY}${total.toFixed(2)}</span></div>
      <a href="checkout.html" class="btn btn-primary btn-block" style="margin-top:16px;">Proceed to Checkout <i class="fa-solid fa-arrow-right"></i></a>
      <a href="shop.html" class="btn btn-outline btn-block" style="margin-top:10px;">Continue Shopping</a>
      ${subtotal > 0 && subtotal < 50 ? `<p class="muted" style="font-size:0.82rem; margin-top:12px;">Add ${window.BOOKHAVEN_CONFIG.CURRENCY}${(50 - subtotal).toFixed(2)} more for free shipping!</p>` : ""}
    `;
  }

  document.addEventListener("cart:changed", render);
  render();
})();
