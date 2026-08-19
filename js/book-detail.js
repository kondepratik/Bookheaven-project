/**
 * Book detail page logic.
 */
(async function () {
  UI.renderHeader("shop");
  UI.renderFooter();

  const params = new URLSearchParams(window.location.search);
  const bookId = params.get("id");
  const wrap = document.getElementById("book-detail-wrap");
  const relatedWrap = document.getElementById("related-books");

  if (!bookId) {
    wrap.innerHTML = `<div class="empty-state"><i class="fa-solid fa-book"></i><p>Book not found.</p></div>`;
    return;
  }

  function bookCardHtml(book) {
    const outOfStock = (book.stock || 0) <= 0;
    if (book.release_date && new Date(book.release_date) > new Date()) BookHaven.countdown(book.release_date, document.getElementById("release-countdown"));
    const cover = book.cover_image || "assets/book-cover.svg";
    return `
      <div class="book-card">
        <a href="book.html?id=${book.id}" class="book-cover">
          <img src="${cover}" alt="${UI.escapeHtml(book.title)}" loading="lazy">
        </a>
        <div class="book-info">
          <span class="book-cat">${UI.escapeHtml(book.category || "")}</span>
          <h3 class="book-title"><a href="book.html?id=${book.id}">${UI.escapeHtml(book.title)}</a></h3>
          <span class="book-author">by ${UI.escapeHtml(book.author || "Unknown")}</span>
          <div class="book-footer">
            <span class="book-price">${window.BOOKHAVEN_CONFIG.CURRENCY}${(book.price || 0).toFixed(2)}</span>
            <button class="add-cart-btn" data-id="${book.id}" ${outOfStock ? "disabled" : ""} aria-label="Add to cart">
              <i class="fa-solid fa-cart-plus"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  try {
    const book = await Api.get("books", bookId);
    document.title = `${book.title} — BookHaven`;
    const outOfStock = (book.stock || 0) <= 0;
    const cover = book.cover_image || "assets/book-cover.svg";
    const discount = book.original_price && book.original_price > book.price;

    wrap.innerHTML = `
      <div class="book-detail-grid">
        <div class="book-detail-cover">
          <img src="${cover}" alt="${UI.escapeHtml(book.title)}">
        </div>
        <div class="book-detail-info">
          <span class="book-cat">${UI.escapeHtml(book.category || "")}</span>
          <h1>${UI.escapeHtml(book.title)}</h1>
          <p class="muted" style="font-size:1.05rem;">by <strong>${UI.escapeHtml(book.author || "Unknown")}</strong></p>
          <div id="release-countdown" class="muted" style="margin:8px 0;font-weight:600;"></div>
          <div class="book-rating" style="font-size:1rem; margin:10px 0;">
            ${"★".repeat(Math.round(book.rating || 0))}${"☆".repeat(5 - Math.round(book.rating || 0))}
            <span class="muted">(${(book.rating || 0).toFixed(1)} / 5)</span>
          </div>
          <div style="margin: 16px 0;">
            <span style="font-size:1.8rem; font-weight:700; color:var(--color-primary);">${window.BOOKHAVEN_CONFIG.CURRENCY}${(book.price || 0).toFixed(2)}</span>
            ${discount ? `<span style="text-decoration:line-through; color:var(--color-text-muted); margin-left:12px;">${window.BOOKHAVEN_CONFIG.CURRENCY}${book.original_price.toFixed(2)}</span>` : ""}
          </div>
          <p style="line-height:1.8;">${book.description ? UI.escapeHtml(book.description) : "No description available for this title yet."}</p>
          <ul style="list-style:none; padding:0; font-size:0.9rem; color:var(--color-text-muted); margin: 20px 0;">
            <li><strong>ISBN:</strong> ${UI.escapeHtml(book.isbn || "N/A")}</li>
            <li><strong>Availability:</strong> ${outOfStock ? '<span style="color:var(--color-danger);">Out of stock</span>' : `<span style="color:var(--color-success);">${book.stock} in stock</span>`}</li>
          </ul>
          <div style="display:flex; gap:14px; align-items:center; flex-wrap:wrap;">
            <input type="number" id="qty-input" class="form-control" value="1" min="1" max="${book.stock || 1}" style="width:90px;" ${outOfStock ? "disabled" : ""}>
            <button class="btn btn-primary" id="add-to-cart-btn" ${(outOfStock || (book.release_date && new Date(book.release_date)>new Date())) ? "disabled" : ""}>
              <i class="fa-solid fa-cart-plus"></i> Add to Cart
            </button>
            <a href="cart.html" class="btn btn-outline">View Cart</a>
          </div>
        </div>
      </div>
    `;

    document.getElementById("add-to-cart-btn")?.addEventListener("click", () => {
      const qty = parseInt(document.getElementById("qty-input").value) || 1;
      Cart.add(book, qty);
      UI.toast(`${book.title} added to cart`, "success");
    });

    const allBooks = await Api.getAll("books");
    const related = allBooks.filter((b) => b.category === book.category && b.id !== book.id).slice(0, 4);
    if (related.length) {
      relatedWrap.innerHTML = related.map(bookCardHtml).join("");
      relatedWrap.querySelectorAll(".add-cart-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          const b = related.find((x) => x.id === btn.dataset.id);
          if (b) {
            Cart.add(b, 1);
            UI.toast(`${b.title} added to cart`, "success");
          }
        });
      });
    } else {
      document.getElementById("related-section").style.display = "none";
    }
  } catch (e) {
    console.error(e);
    wrap.innerHTML = `<div class="empty-state"><i class="fa-solid fa-triangle-exclamation"></i><p>Could not load this book. It may have been removed.</p></div>`;
  }
})();
