# ShopEase - E-commerce Storefront

ShopEase is a modern and responsive e-commerce storefront that allows users to explore products, search for items, filter products by category, and manage a shopping cart with a simulated checkout experience.

## Features

- Fetch product catalog from FakeStoreAPI.
- Display products dynamically using product cards.
- Show product images, titles, prices, and ratings.
- Display product category badges.
- Search products by title and category.
- Filter products by:
  - Electronics
  - Jewelry
  - Men's Clothing
  - Women's Clothing
- Add products to the shopping cart.
- Slide-out shopping cart drawer.
- Shopping cart badge showing total item quantity.
- Increase and decrease product quantities.
- Remove products from the cart.
- Persistent shopping cart using localStorage.
- Automatic subtotal calculation.
- Tax calculation at 5%.
- Shipping calculation.
- Free shipping for orders of $100 or more.
- Automatic grand total calculation.
- Simulated checkout modal with order confirmation.
- Responsive design for mobile and desktop devices.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- FakeStoreAPI
- Fetch API
- Async/Await
- CSS Grid
- CSS Flexbox
- localStorage

## API Used

FakeStoreAPI:

https://fakestoreapi.com/products

This API provides product information including:
- Product ID
- Product title
- Product price
- Product description
- Product category
- Product image
- Product rating and review count

## How to Run

1. Clone or download this repository.
2. Open the project folder in VS Code.
3. Open `index.html` using Live Server.
4. Wait for products to load from FakeStoreAPI.
5. Search for products or select a category.
6. Click Add to add products to your cart.
7. Open the cart to manage quantities and view the total.
8. Click Proceed to Checkout to see the order confirmation.

## Cart Calculation

- Subtotal = Sum of product prices × quantities.
- Tax = 5% of subtotal.
- Shipping = $10 for orders below $100.
- Free shipping for orders of $100 or more.
- Grand Total = Subtotal + Tax + Shipping.

## Project Structure

```text
Ecommerce-Storefront/
│
├── index.html
├── style.css
└── script.js
```

## Learning Outcomes

- Integrating external APIs into web applications.
- Fetching and displaying dynamic product data.
- Implementing product search and category filtering.
- Managing shopping cart state using JavaScript.
- Using localStorage for persistent cart data.
- Implementing quantity management.
- Performing dynamic price calculations.
- Creating interactive modals and slide-out drawers.
- Developing responsive e-commerce interfaces.

## Note

This project uses a simulated checkout process. It does not process real payments or create actual orders.

Product prices are displayed in USD as provided by FakeStoreAPI.

## Author

Developed as part of an internship project.

## License

This project is created for educational and internship purposes.
