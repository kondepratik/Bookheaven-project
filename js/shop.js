/**
 * Shop page: full catalog with search, category filter, sort.
 */
(async function () {
  UI.renderHeader("shop");
  UI.renderFooter();

  const CATEGORIES = [
    "Fiction", "Classic", "Sci-Fi", "Fantasy", "Children",
    "Non-Fiction", "Self-Help", "Mystery", "Biography", "Business", "History", "Romance"
  ];

  const params = new URLSearchParams(window.location.search);
  let activeCategory = params.get("category") || "All";
  let searchTerm = params.get("q") || "";
  let sortBy = "default";

  const catWrap = document.getElementById("shop-categories");
  const grid = document.getElementById("shop-grid");
  const searchInput = document.getElementById("shop-search");
  const sortSelect = document.getElementById("shop-sort");
  const resultCount = document.getElementById("shop-result-count");

  searchInput.value = searchTerm;

  function renderCategories() {
    const all = ["All", ...CATEGORIES];
    catWrap.innerHTML = all
      .map(
        (c) =>
          `<button class="category-chip ${c === activeCategory ? "active" : ""}" data-cat="${c}">${c}</button>`
      )
      .join("");
    catWrap.querySelectorAll(".category-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.cat;
        renderCategories();
        renderGrid();
      });
    });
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

  let allBooks = [];

  function renderGrid() {
    let filtered = allBooks.filter((b) => {
      const matchCat = activeCategory === "All" || b.category === activeCategory;
      const matchSearch =
        !searchTerm ||
        (b.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (b.author || "").toLowerCase().includes(searchTerm.toLowerCase());
      return matchCat && matchSearch;
    });

    if (sortBy === "price-asc") filtered.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") filtered.sort((a, b) => b.price - a.price);
    else if (sortBy === "rating") filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else if (sortBy === "title") filtered.sort((a, b) => (a.title || "").localeCompare(b.title || ""));

    resultCount.textContent = `${filtered.length} book${filtered.length !== 1 ? "s" : ""} found`;

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><i class="fa-solid fa-magnifying-glass"></i><p>No books match your search. Try a different keyword or category.</p></div>`;
      return;
    }

    grid.innerHTML = filtered.map(bookCardHtml).join("");
    grid.querySelectorAll(".add-cart-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const book = allBooks.find((b) => b.id === btn.dataset.id);
        if (book) {
          Cart.add(book, 1);
          UI.toast(`${book.title} added to cart`, "success");
        }
      });
    });
  }

  searchInput.addEventListener("input", (e) => {
    searchTerm = e.target.value;
    renderGrid();
  });
  sortSelect.addEventListener("change", (e) => {
    sortBy = e.target.value;
    renderGrid();
  });

  renderCategories();

  try {
    allBooks = await Api.getAll("books");
    renderGrid();
  } catch (e) {
    console.error(e);
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><i class="fa-solid fa-triangle-exclamation"></i><p>Could not load books. Please try again later.</p></div>`;
  }
})();
