# ShopFlow Checkout 🛒

> Sistema de Checkout de E-commerce de Alta Performance — projeto de portfólio demonstrando manipulação avançada de dados em JavaScript puro, arquitetura modular e UX profissional.

![ShopFlow Screenshot](https://via.placeholder.com/1200x630/0d0d0f/e8c97e?text=ShopFlow+Checkout)

---

## ✨ Funcionalidades

### Gestão de Carrinho
- **Adicionar / Remover / Atualizar** itens com lógica imutável de array (spread + filter + map)
- **Controle de quantidade** por item com botões de incremento e decremento
- **Esvaziar carrinho** com um clique
- **Persistência via LocalStorage** — o carrinho sobrevive a recarregamentos de página

### Cálculos Matemáticos
| Cálculo | Descrição |
|---|---|
| **Subtotal** | Soma de `preço × quantidade` de todos os itens |
| **Frete Dinâmico** | 6 faixas de peso (0,5 kg → 30 kg), com custo extra por kg acima do limite |
| **Desconto Progressivo** | 5% (≥ R$ 500), 10% (≥ R$ 800), 15% (≥ R$ 1.500) |
| **Cupons de Desconto** | Sistema de cupons com registro interno (`SHOPFLOW10`, `WELCOME20`, `PROMO5`) |
| **Taxa de Marketplace** | 3% sobre o subtotal após desconto |
| **Total** | Subtotal líquido + Taxa + Frete |

### Checkout Inteligente (3 Etapas)
- **Etapa 1 — Dados Pessoais**: Nome completo, CPF (com validação de dígitos verificadores), e-mail e telefone
- **Etapa 2 — Endereço**: CEP, rua, número, bairro, cidade e estado
- **Etapa 3 — Pagamento**: Crédito, débito, PIX e boleto

### Validação de Cartão em Tempo Real
- **Detecção de Bandeira**: Visa, Mastercard, Elo, Amex, Hipercard, Diners — identificada enquanto o usuário digita via Regex nas primeiras 6 séries do PAN
- **Algoritmo de Luhn**: Validação matemática do número do cartão
- **Validação de Validade**: Verifica mês válido (1-12) e se o cartão não está expirado em relação à data atual
- **Preview do Cartão**: Representação visual animada que atualiza em tempo real

### Máscaras de Input
- CPF: `000.000.000-00`
- Telefone: `(11) 99999-9999`
- CEP: `00000-000`
- Número do Cartão: `0000 0000 0000 0000` (Amex: `0000 000000 00000`)
- Validade: `MM/AA`

---

## 🏗️ Arquitetura

```
checkout/
├── index.html
├── .env.example
├── vite.config.js
├── package.json
├── css/
│   └── styles.css
└── js/
    ├── main.js                    ← Orquestrador (estado + eventos)
    ├── config/
    │   └── constants.js           ← Todas as constantes e config
    ├── data/
    │   └── products.js            ← Catálogo de produtos
    ├── services/                  ← LÓGICA DE NEGÓCIO (zero DOM)
    │   ├── cart.js                ← Funções puras do carrinho
    │   ├── payment.js             ← Validação de pagamento / máscaras
    │   └── storage.js             ← Abstração do LocalStorage
    └── ui/                        ← MANIPULAÇÃO DE DOM
        ├── cartRenderer.js        ← Renderiza sidebar do carrinho
        ├── catalogRenderer.js     ← Renderiza grid de produtos
        ├── checkoutController.js  ← Lógica do modal de checkout
        └── utils.js               ← Helpers de DOM (toast, badge, etc.)
```

### Separação de Responsabilidades

| Camada | Responsabilidade |
|---|---|
| `services/` | Funções **puras** de negócio. Recebem dados, retornam dados. Zero `document`. |
| `ui/` | Toda interação com o DOM. Recebe dados e callbacks, renderiza. |
| `main.js` | **Estado central** da aplicação. Chama services, passa resultados para ui/. |
| `config/constants.js` | Único lugar para números mágicos, tiers de desconto, frete, etc. |

---

## 🔧 Implementação Técnica

### Lógica do Carrinho (Imutabilidade)

O carrinho nunca é mutado diretamente. Cada operação retorna um **novo array**, seguindo o princípio de imutabilidade:

```js
// Adicionar item (imutável)
export function addItem(cart, product, qty = 1) {
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    return cart.map((item) =>
      item.id === product.id
        ? { ...item, quantity: item.quantity + qty }
        : item
    );
  }
  return [...cart, { ...product, quantity: qty }];
}

// Remover item (filter — não muta o array original)
export function removeItem(cart, itemId) {
  return cart.filter((item) => item.id !== itemId);
}
```

### Descontos Progressivos

Implementado com um array de tiers ordenado de forma decrescente, garantindo que o maior desconto aplicável seja selecionado:

```js
const tier = [...DISCOUNT_TIERS]
  .sort((a, b) => b.threshold - a.threshold)
  .find((t) => subtotal >= t.threshold);
```

### Frete Dinâmico por Peso

O peso total é calculado via `reduce` e comparado com zonas de frete configuráveis:

```js
export function calcShipping(totalWeight) {
  const zone = SHIPPING_CONFIG.find((z) => totalWeight <= z.maxWeight);
  if (!zone) {
    const last  = SHIPPING_CONFIG[SHIPPING_CONFIG.length - 1];
    const extra = totalWeight - last.maxWeight;
    return { cost: last.baseCost + extra * 4.5, zone: 'Carga pesada' };
  }
  return { cost: zone.baseCost, zone: zone.label };
}
```

### Algoritmo de Luhn

Valida matematicamente se um número de cartão é estruturalmente válido:

```js
export function luhnCheck(rawDigits) {
  let sum = 0, isEven = false;
  for (let i = rawDigits.length - 1; i >= 0; i--) {
    let digit = parseInt(rawDigits[i], 10);
    if (isEven) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    isEven = !isEven;
  }
  return sum % 10 === 0;
}
```

### Detecção de Bandeira por Regex

Cada bandeira é detectada pelos primeiros dígitos (IIN/BIN) via Regex padronizada:

```js
const CARD_BRANDS = [
  { name: 'Elo',        pattern: /^(4011|4312|...|6550)/ },
  { name: 'Mastercard', pattern: /^(5[1-5]|2(?:2[2-9][1-9]|...))/ },
  { name: 'Visa',       pattern: /^4/ },
  // ...
];

export function detectCardBrand(rawDigits) {
  return CARD_BRANDS.find((brand) => brand.pattern.test(rawDigits)) ?? null;
}
```

### Validação de CPF (Receita Federal)

Implementa o cálculo dos dois dígitos verificadores conforme o algoritmo oficial:

```js
export function validateCPF(cpf) {
  const raw = cpf.replace(/\D/g, '');
  if (raw.length !== 11 || /^(\d)\1{10}$/.test(raw)) return false;
  const calc = (len) =>
    raw.slice(0, len).split('').reduce((acc, d, i) => acc + d * (len + 1 - i), 0);
  const d1 = (calc(9) * 10) % 11 >= 10 ? 0 : (calc(9) * 10) % 11;
  const d2 = (calc(10) * 10) % 11 >= 10 ? 0 : (calc(10) * 10) % 11;
  return d1 === +raw[9] && d2 === +raw[10];
}
```

---

## 🚀 Como Rodar Localmente

### Pré-requisitos
- Node.js 18+
- npm 9+

### Instalação

```bash
# 1. Clone o repositório
git clone https://github.com/WSoaresDev/sistema-de-checkout-de-e-commerce.git
cd shopflow-checkout

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env
# Edite .env com suas chaves reais

# 4. Inicie o servidor de desenvolvimento
npm run dev
# → Abre em http://localhost:5173
```

### Build para Produção

```bash
npm run build
# Saída em ./dist/

npm run preview
# Preview do build de produção
```

### Rodar sem Build Tool (HTML puro)

Para usar sem Vite, substitua as importações ES Modules no `main.js` por `<script>` tags com `type="module"` e sirva via qualquer servidor HTTP local:

```bash
# Python (sem instalação)
python3 -m http.server 8080

# Node (npx)
npx serve .
```

---

## 🛠️ Tecnologias Utilizadas

| Tecnologia | Uso |
|---|---|
| **JavaScript ES2022+** | Modules, optional chaining, spread, destructuring |
| **CSS Custom Properties** | Sistema de design tokens (cores, espaçamentos, raios) |
| **Vite** | Build tool + dev server com HMR |
| **Google Fonts** | Syne (display) + DM Sans (corpo) |
| **LocalStorage API** | Persistência do carrinho |
| **HTML5 Semântico** | `<article>`, `<aside>`, `<section>`, `aria-*` |

**Zero dependências de runtime** — nenhum React, Vue ou jQuery. JavaScript puro.

---

## 💳 Cupons de Teste

| Cupom | Desconto |
|---|---|
| `SHOPFLOW10` | 10% |
| `WELCOME20` | 20% |
| `PROMO5` | 5% |

## 💳 Cartões de Teste (Luhn válidos)

| Bandeira | Número |
|---|---|
| Visa | `4111 1111 1111 1111` |
| Mastercard | `5500 0000 0000 0004` |
| Amex | `3714 496353 98431` |

---

## 📄 Licença

MIT © 2026 — Projeto de portfólio
