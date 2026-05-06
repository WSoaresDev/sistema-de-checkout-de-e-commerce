// ============================================================
// data/products.js — Product Catalog
// Pure data module: no DOM, no side effects
// ============================================================

/**
 * @typedef {Object} Product
 * @property {string}  id
 * @property {string}  name
 * @property {string}  category
 * @property {number}  price       - price in BRL
 * @property {number}  weight      - weight in kg (used for shipping)
 * @property {string}  emoji       - display icon
 * @property {string}  description
 */

/** @type {Product[]} */
export const PRODUCTS = [
  {
    id: 'p1',
    name: 'Headset Pro X7',
    category: 'Áudio',
    price: 349.90,
    weight: 0.45,
    emoji: '🎧',
    description: 'Headset gamer com cancelamento de ruído ativo',
  },
  {
    id: 'p2',
    name: 'Teclado Mecânico RGB',
    category: 'Periféricos',
    price: 279.90,
    weight: 1.2,
    emoji: '⌨️',
    description: 'Switches blue, anti-ghosting full-key',
  },
  {
    id: 'p3',
    name: 'Mouse Gamer 16000 DPI',
    category: 'Periféricos',
    price: 189.90,
    weight: 0.18,
    emoji: '🖱️',
    description: 'Sensor óptico de alta precisão, 7 botões',
  },
  {
    id: 'p4',
    name: 'Monitor 4K 144Hz',
    category: 'Monitores',
    price: 2499.00,
    weight: 6.8,
    emoji: '🖥️',
    description: 'Painel IPS 27", HDR600, G-Sync Compatible',
  },
  {
    id: 'p5',
    name: 'Webcam Full HD 1080p',
    category: 'Câmeras',
    price: 229.90,
    weight: 0.22,
    emoji: '📷',
    description: 'Autofoco inteligente, microfone estéreo embutido',
  },
  {
    id: 'p6',
    name: 'SSD NVMe 1TB',
    category: 'Armazenamento',
    price: 399.90,
    weight: 0.08,
    emoji: '💾',
    description: 'PCIe 4.0 x4, leitura 7000 MB/s',
  },
  {
    id: 'p7',
    name: 'Mousepad XL 90cm',
    category: 'Acessórios',
    price: 89.90,
    weight: 0.5,
    emoji: '🟫',
    description: 'Base antiderrapante, bordas costuradas',
  },
  {
    id: 'p8',
    name: 'Hub USB-C 10 em 1',
    category: 'Conectividade',
    price: 149.90,
    weight: 0.15,
    emoji: '🔌',
    description: 'HDMI 4K, 3x USB-A, USB-C PD 100W, SD, Ethernet',
  },
];

/**
 * Finds a product by id.
 * @param {string} id
 * @returns {Product|undefined}
 */
export const findProductById = (id) => PRODUCTS.find((p) => p.id === id);
