# BookHaven India

A static online bookstore with an India-first storefront, INR pricing, UPI checkout, release countdowns, pre-orders, customer accounts, seller accounts, cart and order history.

## Local database

`js/db.js` is the built-in browser database. It seeds catalogue data and persists books, users, orders and merchant settings in `localStorage`. `js/api.js` preserves the existing data API shape so the storefront, cart, checkout and admin pages continue to share the same data layer.

Authentication supports customer and seller signup/login, logout, session persistence and protected page redirects. Passwords are stored as SHA-256 digests rather than plaintext. This is intentionally a demo/local database and is not suitable for sensitive data or multi-user production authentication.

## Main pages

- `index.html` — homepage and featured books
- `shop.html` — catalogue search, category filters and sorting
- `book.html?id=b001` — book detail, availability and countdown
- `cart.html` — cart management
- `checkout.html` — INR checkout and UPI QR payment
- `account.html` — profile and orders
- `admin.html` — seller/admin book, order and UPI settings panel
- `login.html` — screenshot-inspired customer/seller sign-in and signup

## UPI

Set the merchant UPI ID and payee name from **Admin Panel → UPI Settings**. Checkout generates a QR/deep link using the live order total in INR and stores the payment reference with the order. Payment verification remains a manual merchant workflow.

## Deployment

Serve the folder as a static site. No remote project, API server, secret key or database service is required for the built-in mode. Replace placeholder canonical URLs in the SEO files before publishing. Do not use the demo local database for real customer passwords or financial records.
