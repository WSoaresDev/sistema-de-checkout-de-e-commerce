// ============================================================
// ui/catalogRenderer.js — Product Catalog DOM Rendering
// ============================================================

import { PRODUCTS } from '../data/products.js';
import { formatBRL } from './utils.js';

/**
 * Renders the product grid in the catalog section.
 * @param {string[]} cartProductIds - IDs currently in cart
 * @param {Function} onAddToCart - callback(product)
 */
export function renderCatalog(cartProductIds, onAddToCart) {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  grid.innerHTML = '';
  const fragment = document.createDocumentFragment();

  PRODUCTS.forEach((product) => {
    const inCart = cartProductIds.includes(product.id);
    const card   = createProductCard(product, inCart, onAddToCart);
    fragment.appendChild(card);
  });

  grid.appendChild(fragment);
}

/**
 * Creates a single product card element.
 * @param {import('../data/products.js').Product} product
 * @param {boolean} inCart
 * @param {Function} onAddToCart
 * @returns {HTMLElement}
 */
function createProductCard(product, inCart, onAddToCart) {
  const card = document.createElement('article');
  card.className = 'product-card';
  card.innerHTML = `
    <div class="product-card__img" aria-hidden="true">${product.emoji}</div>
    <div class="product-card__body">
      <div class="product-card__name">${escapeHTML(product.name)}</div>
      <div class="product-card__meta">${escapeHTML(product.category)} · ${product.weight}kg</div>
      <div class="product-card__price">${formatBRL(product.price)}</div>
    </div>
    <button
      class="product-card__btn ${inCart ? 'in-cart' : ''}"
      data-product-btn="${product.id}"
      aria-label="${inCart ? 'Já no carrinho' : 'Adicionar ao carrinho'}: ${product.name}"
    >
      ${inCart ? '✓ No carrinho' : '+ Adicionar'}
    </button>
  `;

  card.querySelector('.product-card__btn').addEventListener('click', () => {
    onAddToCart(product);
  });

  return card;
}

function escapeHTML(str) {
  return str.replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}
