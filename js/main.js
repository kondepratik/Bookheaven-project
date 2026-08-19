/**
 * Homepage logic: categories, featured books, new arrivals.
 */
(async function () {
  UI.renderHeader("home");
  UI.renderFooter();

  document.getElementById("cta-signin-btn")?.addEventListener("click", UI.openLoginModal);

  const CATEGORIES = [
    "Fiction", "Classic", "Sci-Fi", "Fantasy", "Children",
    "Non-Fiction", "Self-Help", "Mystery", "Biography", "Business", "History", "Romance"
  ];

  const catWrap = document.getElementById("home-categories");
  if (catWrap) {
    catWrap.innerHTML = CATEGORIES.map(
      (c) => `<a href="shop.html?category=${encodeURIComponent(c)}" class="category-chip">${c}</a>`
    ).join("");
  }

  function bookCardHtml(book) {
    const outOfStock = (book.stock || 0) <= 0;
    const cover = book.cover_image || "assets/book-cover.svg";
    return `
      <div class="book-card">
        <a href="book.html?id=${book.id}" class="book-cover">
          <img src="${cover}" alt="${UI.escapeHtml(book.title)}" loading="lazy">
          ${book.original_price && book.original_price > book.price ? `<span class="book-badge">SALE</span>` : ""}
          ${outOfStock ? `<span class="book-badge out">SOLD OUT</span>` : ""}
        </a>
        <div class="book-info">
          <span class="book-cat">${UI.escapeHtml(book.category || "")}</span>
          <h3 class="book-title"><a href="book.html?id=${book.id}">${UI.escapeHtml(book.title)}</a></h3>
          <span class="book-author">by ${UI.escapeHtml(book.author || "Unknown")}</span>
          <span class="book-rating">${"★".repeat(Math.round(book.rating || 0))}${"☆".repeat(5 - Math.round(book.rating || 0))} <span class="muted">(${(book.rating || 0).toFixed(1)})</span></span>
          <div class="book-footer">
            <span class="book-price">${book.original_price && book.original_price > book.price ? `<span class="old">${window.BOOKHAVEN_CONFIG.CURRENCY}${book.original_price.toFixed(2)}</span>` : ""}${window.BOOKHAVEN_CONFIG.CURRENCY}${(book.price || 0).toFixed(2)}</span>
            <button class="add-cart-btn" data-id="${book.id}" ${outOfStock ? "disabled" : ""} aria-label="Add to cart">
              <i class="fa-solid fa-cart-plus"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function attachAddToCart(container, books) {
    container.querySelectorAll(".add-cart-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const book = books.find((b) => b.id === btn.dataset.id);
        if (book) {
          Cart.add(book, 1);
          UI.toast(`${book.title} added to cart`, "success");
        }
      });
    });
  }

  try {
    const books = await Api.getAll("books");

    const featured = books.filter((b) => b.featured).slice(0, 8);
    const featuredWrap = document.getElementById("featured-books");
    if (featuredWrap) {
      if (featured.length === 0) {
        featuredWrap.innerHTML = `<div class="empty-state"><i class="fa-solid fa-book"></i><p>No featured books yet. Check back soon!</p></div>`;
      } else {
        featuredWrap.innerHTML = featured.map(bookCardHtml).join("");
        attachAddToCart(featuredWrap, featured);
      }
    }

    const newArrivals = [...books].sort((a, b) => (b.created_at || 0) - (a.created_at || 0)).slice(0, 8);
    const newWrap = document.getElementById("new-arrivals");
    if (newWrap) {
      if (newArrivals.length === 0) {
        newWrap.innerHTML = `<div class="empty-state"><i class="fa-solid fa-book"></i><p>No books available yet.</p></div>`;
      } else {
        newWrap.innerHTML = newArrivals.map(bookCardHtml).join("");
        attachAddToCart(newWrap, newArrivals);
      }
    }
  } catch (e) {
    console.error(e);
    UI.toast("Could not load books. Please try again later.", "error");
  }
})();
