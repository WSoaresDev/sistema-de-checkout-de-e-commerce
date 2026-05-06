// ============================================================
// config/constants.js — App Configuration
// All magic numbers and config values live here.
// In production, sensitive keys come from .env via build tool.
// ============================================================

/**
 * Tax rate applied on top of discounted subtotal.
 * Simulates marketplace fee (3%).
 */
export const TAX_RATE = 0.03;

/**
 * Progressive discount tiers.
 * Each tier applies if subtotal >= threshold.
 * @type {{ threshold: number, percent: number, label: string }[]}
 */
export const DISCOUNT_TIERS = [
  { threshold: 1500, percent: 15, label: '15% acima de R$ 1.500' },
  { threshold: 800,  percent: 10, label: '10% acima de R$ 800' },
  { threshold: 500,  percent:  5, label: '5% acima de R$ 500' },
];

/**
 * Shipping zones based on total cart weight (kg).
 * Dynamic freight simulation.
 * @type {{ maxWeight: number, baseCost: number, label: string }[]}
 */
export const SHIPPING_CONFIG = [
  { maxWeight: 0.5,  baseCost: 9.90,  label: 'Carta Registrada (até 500g)' },
  { maxWeight: 1,    baseCost: 14.90, label: 'Pac Mini (até 1kg)' },
  { maxWeight: 3,    baseCost: 22.90, label: 'Pac Standard (até 3kg)' },
  { maxWeight: 7,    baseCost: 34.90, label: 'Sedex (até 7kg)' },
  { maxWeight: 15,   baseCost: 49.90, label: 'Sedex Pesado (até 15kg)' },
  { maxWeight: 30,   baseCost: 79.90, label: 'Carga Expressa (até 30kg)' },
];

/**
 * LocalStorage key for cart persistence.
 */
export const CART_STORAGE_KEY = 'shopflow_cart_v1';

/**
 * LocalStorage key for active coupon.
 */
export const COUPON_STORAGE_KEY = 'shopflow_coupon_v1';

/**
 * Simulated API keys (in production, these come from .env).
 * See .env.example for the actual variable names.
 */
export const API_CONFIG = {
  gatewayKey:   import.meta.env?.VITE_PAYMENT_GATEWAY_KEY   ?? 'pk_sandbox_demo_key',
  shippingKey:  import.meta.env?.VITE_SHIPPING_API_KEY      ?? 'shp_sandbox_demo_key',
  analyticsKey: import.meta.env?.VITE_ANALYTICS_KEY         ?? 'anl_sandbox_demo_key',
};
