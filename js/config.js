window.BOOKHAVEN_CONFIG = {
  STORE_NAME: "BookHaven India",
  CURRENCY: "₹",
  LOCALE: "en-IN",
  ADMIN_EMAILS: [],
  FREE_SHIPPING_THRESHOLD: 999,
  SHIPPING_FEE: 79
};
window.formatINR = (value) => new Intl.NumberFormat(window.BOOKHAVEN_CONFIG.LOCALE, { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(Number(value || 0));
