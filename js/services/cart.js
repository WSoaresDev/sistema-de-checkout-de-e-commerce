// ============================================================
// services/cart.js — Cart Business Logic (Pure Functions)
// Zero DOM dependencies. All functions take data & return data.
// ============================================================

import { SHIPPING_CONFIG, DISCOUNT_TIERS, TAX_RATE } from '../config/constants.js';

/**
 * @typedef {Object} CartItem
 * @property {string} id
 * @property {string} name
 * @property {number} price
 * @property {number} weight
 * @property {string} emoji
 * @property {number} quantity
 */

/**
 * @typedef {Object} CartSummary
 * @property {number} subtotal
 * @property {number} tax
 * @property {number} discount
 * @property {number} discountPercent
 * @property {number} shipping
 * @property {number} total
 * @property {number} totalWeight
 * @property {string} shippingZone
 */

// ── CART MUTATIONS ───────────────────────────────────────────

/**
 * Adds a product to cart. If it already exists, increments quantity.
 * @param {CartItem[]} cart
 * @param {Object} product - product from catalog
 * @param {number} [qty=1]
 * @returns {CartItem[]} new cart array (immutable)
 */
export function addItem(cart, product, qty = 1) {
  const existing = cart.find((item) => item.id === product.id);

  if (existing) {
    return cart.map((item) =>
      item.id === product.id
        ? { ...item, quantity: item.quantity + qty }
        : item
    );
  }

  return [
    ...cart,
    {
      id:       product.id,
      name:     product.name,
      price:    product.price,
      weight:   product.weight,
      emoji:    product.emoji,
      quantity: qty,
    },
  ];
}

/**
 * Removes an item from the cart entirely.
 * @param {CartItem[]} cart
 * @param {string} itemId
 * @returns {CartItem[]}
 */
export function removeItem(cart, itemId) {
  return cart.filter((item) => item.id !== itemId);
}

/**
 * Updates the quantity of a cart item.
 * If quantity reaches 0, removes the item.
 * @param {CartItem[]} cart
 * @param {string} itemId
 * @param {number} newQty
 * @returns {CartItem[]}
 */
export function updateQuantity(cart, itemId, newQty) {
  if (newQty <= 0) return removeItem(cart, itemId);

  return cart.map((item) =>
    item.id === itemId ? { ...item, quantity: newQty } : item
  );
}

/**
 * Returns an empty cart.
 * @returns {CartItem[]}
 */
export function clearCart() {
  return [];
}

// ── CART CALCULATIONS ────────────────────────────────────────

/**
 * Calculates the subtotal (sum of price × quantity for all items).
 * @param {CartItem[]} cart
 * @returns {number}
 */
export function calcSubtotal(cart) {
  return cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
}

/**
 * Calculates the total weight of the cart.
 * @param {CartItem[]} cart
 * @returns {number}
 */
export function calcTotalWeight(cart) {
  return cart.reduce((acc, item) => acc + item.weight * item.quantity, 0);
}

/**
 * Returns the applicable progressive discount.
 * Uses tiered system defined in constants.
 * @param {number} subtotal
 * @param {string|null} couponCode
 * @returns {{ percent: number, label: string }}
 */
export function calcDiscount(subtotal, couponCode = null) {
  // Coupon always wins if valid
  if (couponCode) {
    const coupon = VALID_COUPONS[couponCode.toUpperCase()];
    if (coupon) return { percent: coupon.percent, label: `Cupom ${couponCode.toUpperCase()}` };
  }

  // Progressive discount tiers (sorted descending by threshold)
  const tier = [...DISCOUNT_TIERS]
    .sort((a, b) => b.threshold - a.threshold)
    .find((t) => subtotal >= t.threshold);

  return tier
    ? { percent: tier.percent, label: `Desconto progressivo` }
    : { percent: 0, label: '' };
}

/**
 * Calculates dynamic shipping cost based on total weight.
 * @param {number} totalWeight - in kg
 * @returns {{ cost: number, zone: string }}
 */
export function calcShipping(totalWeight) {
  if (totalWeight === 0) return { cost: 0, zone: '' };

  const zone = SHIPPING_CONFIG.find((z) => totalWeight <= z.maxWeight);
  if (!zone) {
    // Exceeds all zones: use max + per kg surcharge
    const last = SHIPPING_CONFIG[SHIPPING_CONFIG.length - 1];
    const extra = totalWeight - last.maxWeight;
    return {
      cost: last.baseCost + extra * 4.5,
      zone: `Carga pesada (${totalWeight.toFixed(2)}kg)`,
    };
  }

  return { cost: zone.baseCost, zone: zone.label };
}

/**
 * Calculates taxes (flat % on subtotal after discount).
 * @param {number} subtotalAfterDiscount
 * @returns {number}
 */
export function calcTax(subtotalAfterDiscount) {
  return subtotalAfterDiscount * TAX_RATE;
}

/**
 * Full cart summary computation — single source of truth.
 * @param {CartItem[]} cart
 * @param {string|null} couponCode
 * @returns {CartSummary}
 */
export function calcCartSummary(cart, couponCode = null) {
  const subtotal     = calcSubtotal(cart);
  const totalWeight  = calcTotalWeight(cart);
  const discountInfo = calcDiscount(subtotal, couponCode);
  const discountAmt  = subtotal * (discountInfo.percent / 100);
  const subtotalNet  = subtotal - discountAmt;
  const tax          = calcTax(subtotalNet);
  const shippingInfo = calcShipping(totalWeight);
  const total        = subtotalNet + tax + shippingInfo.cost;

  return {
    subtotal,
    tax,
    discount:        discountAmt,
    discountPercent: discountInfo.percent,
    discountLabel:   discountInfo.label,
    shipping:        shippingInfo.cost,
    shippingZone:    shippingInfo.zone,
    total,
    totalWeight,
  };
}

// ── CART QUERIES ─────────────────────────────────────────────

/**
 * Returns total item count in cart.
 * @param {CartItem[]} cart
 * @returns {number}
 */
export function cartItemCount(cart) {
  return cart.reduce((acc, item) => acc + item.quantity, 0);
}

/**
 * Checks whether a product id is already in the cart.
 * @param {CartItem[]} cart
 * @param {string} productId
 * @returns {boolean}
 */
export function isInCart(cart, productId) {
  return cart.some((item) => item.id === productId);
}

// ── COUPONS ──────────────────────────────────────────────────

/** Valid coupon registry (simulates backend validation) */
export const VALID_COUPONS = {
  SHOPFLOW10: { percent: 10, label: '10% de desconto' },
  WELCOME20:  { percent: 20, label: '20% de desconto' },
  PROMO5:     { percent: 5,  label: '5% de desconto' },
};

/**
 * Validates a coupon code.
 * @param {string} code
 * @returns {{ valid: boolean, message: string, percent?: number }}
 */
export function validateCoupon(code) {
  const coupon = VALID_COUPONS[code.toUpperCase()];
  if (!coupon) return { valid: false, message: 'Cupom inválido ou expirado.' };
  return { valid: true, message: `✓ Cupom aplicado: ${coupon.label}`, percent: coupon.percent };
}
