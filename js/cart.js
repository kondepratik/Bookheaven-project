/**
 * LocalStorage-backed shopping cart, shared across pages.
 */
const Cart = (() => {
  const KEY = "bookhaven_cart";

  function getItems() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveItems(items) {
    localStorage.setItem(KEY, JSON.stringify(items));
    updateBadge();
    document.dispatchEvent(new CustomEvent("cart:changed", { detail: items }));
  }

  function add(book, qty = 1) {
    const items = getItems();
    const existing = items.find((i) => i.id === book.id);
    if (existing) {
      existing.qty += qty;
    } else {
      items.push({
        id: book.id,
        title: book.title,
        author: book.author,
        price: book.price,
        cover_image: book.cover_image,
        qty
      });
    }
    saveItems(items);
  }

  function setQty(id, qty) {
    let items = getItems();
    if (qty <= 0) {
      items = items.filter((i) => i.id !== id);
    } else {
      const item = items.find((i) => i.id === id);
      if (item) item.qty = qty;
    }
    saveItems(items);
  }

  function removeItem(id) {
    const items = getItems().filter((i) => i.id !== id);
    saveItems(items);
  }

  function clear() {
    saveItems([]);
  }

  function count() {
    return getItems().reduce((sum, i) => sum + i.qty, 0);
  }

  function total() {
    return getItems().reduce((sum, i) => sum + i.qty * i.price, 0);
  }

  function updateBadge() {
    document.querySelectorAll(".cart-count").forEach((el) => {
      const c = count();
      el.textContent = c;
      el.style.display = c > 0 ? "flex" : "none";
    });
  }

  document.addEventListener("DOMContentLoaded", updateBadge);

  return { getItems, add, setQty, removeItem, clear, count, total, updateBadge };
})();
