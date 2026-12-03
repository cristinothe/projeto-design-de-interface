// Pata em casa — site estático
const PRODUCTS = [
  {
    id: "tigela-ceramica",
    name: "Tigela de cerâmica",
    description: "Esmaltada à mão, base antiderrapante.",
    price: 89,
    image: "https://media.base44.com/images/public/6b10df455f50b1f6b2b8202d/ae70cc001cf81b22f297460f0894e4df_generated_image.png"
  },
  {
    id: "shampoo-suave",
    name: "Shampoo suave",
    description: "Fórmula neutra com aloe e camomila.",
    price: 64,
    image: "https://media.base44.com/images/public/6b10df455f50b1f6b2b8202d/e779a74c30f3d85fbc8099dbdcb08465_generated_image.png"
  },
  {
    id: "cama-pet",
    name: "Cama aconchegante",
    description: "Tecido bouclé macio, lavável e quentinho.",
    price: 189,
    image: "https://media.base44.com/images/public/6b10df455f50b1f6b2b8202d/e8fb02a618cf12f7ca9fad6f205913c8_generated_image.png"
  },
  {
    id: "coleira-couro",
    name: "Coleira de couro",
    description: "Couro curtido à mão com fivela de latão.",
    price: 79,
    image: "https://media.base44.com/images/public/6b10df455f50b1f6b2b8202d/118696ecb102b52d44203b540ef8dbc0_generated_image.png"
  },
  {
    id: "brinquedo-corda",
    name: "Brinquedo de corda",
    description: "Algodão natural, ótimo para mordeduras saudáveis.",
    price: 39,
    image: "https://media.base44.com/images/public/6b10df455f50b1f6b2b8202d/ff05f50d2f23b74ed550d3b6e111dc94_generated_image.png"
  },
  {
    id: "petisco-natural",
    name: "Petisco natural",
    description: "Biscoitos sem corantes no pote de vidro.",
    price: 49,
    image: "https://media.base44.com/images/public/6b10df455f50b1f6b2b8202d/b39c66df827444c671e83dc5fe9bcbf3_generated_image.png"
  }
];

const CARE = {
  creche: {
    label: "Creche e day care",
    desc: "Companhia e rotina gostosa o dia todo, pertinho de casa."
  },
  passeio: {
    label: "Passeio",
    desc: "Passeios no horário que combina com você, com quem já é de confiança."
  },
  banho: {
    label: "Banho e tosa",
    desc: "Produtos suaves, água na temperatura certa e muito carinho."
  }
};

const STORAGE_KEY = "pata-carrinho";
const formatBRL = (v) =>
  (Number(v) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {}
}

function addToCart(product, qty = 1) {
  const items = getCart();
  const existing = items.find((item) => item.id === product.id);
  if (existing) {
    existing.qty += qty;
  } else {
    items.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty
    });
  }
  saveCart(items);
  refreshCart();
}

function updateQty(id, qty) {
  const items = getCart().map((item) =>
    item.id === id ? { ...item, qty: Math.max(1, qty) } : item
  );
  saveCart(items);
  refreshCart();
}

function removeItem(id) {
  saveCart(getCart().filter((item) => item.id !== id));
  refreshCart();
}

function clearCart() {
  saveCart([]);
  refreshCart();
}

function cartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

function cartTotal() {
  return getCart().reduce((sum, item) => sum + item.qty * item.price, 0);
}

function toast(msg, type = "default") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(8px)";
    setTimeout(() => el.remove(), 250);
  }, 2600);
}

function refreshCart() {
  const badge = document.getElementById("cart-badge");
  const headerBadge = document.getElementById("header-cart-badge");
  const sub = document.getElementById("cart-summary-sub");
  const count = cartCount();

  if (badge) badge.textContent = count;
  if (headerBadge) headerBadge.textContent = count;
  if (sub) {
    sub.textContent =
      count === 0
        ? "Vazio por enquanto"
        : `${count} ${count === 1 ? "item" : "itens"} • ${formatBRL(cartTotal())}`;
  }
  if (document.body.dataset.page === "cart") {
    renderCartPage();
  }
}

function renderTreats() {
  const grid = document.getElementById("treats-grid");
  if (!grid) return;
  grid.innerHTML = PRODUCTS.map(
    (p) => `
      <article class="treat-card">
        <div class="treat-media"><img src="${p.image}" alt="${p.name}" /></div>
        <div class="treat-body">
          <div class="treat-top">
            <div><h3>${p.name}</h3><p class="treat-desc">${p.description}</p></div>
            <span class="treat-price">${formatBRL(p.price)}</span>
          </div>
          <button class="btn treat-add" data-id="${p.id}">Adicionar ao carrinho</button>
        </div>
      </article>
    `
  ).join("");

  grid.querySelectorAll(".treat-add").forEach((btn) => {
    btn.addEventListener("click", () => {
      const product = PRODUCTS.find((p) => p.id === btn.dataset.id);
      if (product) {
        addToCart(product);
        toast(`${product.name} adicionado ao carrinho`, "success");
      }
    });
  });
}

function initSearch() {
  const form = document.getElementById("search-form");
  if (!form) return;
  const typeEl = document.getElementById("careType");
  const nbEl = document.getElementById("neighborhood");
  const errType = document.getElementById("err-careType");
  const errNb = document.getElementById("err-neighborhood");
  const results = document.getElementById("search-results");
  const btn = document.getElementById("search-btn");
  const clearBtn = document.getElementById("clear-btn");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    errType.textContent = "";
    errNb.textContent = "";
    typeEl.parentElement.classList.remove("invalid");
    nbEl.parentElement.classList.remove("invalid");

    if (!typeEl.value) {
      errType.textContent = "Escolha o tipo de cuidado.";
      typeEl.parentElement.classList.add("invalid");
      ok = false;
    }
    if (!nbEl.value.trim()) {
      errNb.textContent = "Informe o seu bairro.";
      nbEl.parentElement.classList.add("invalid");
      ok = false;
    }
    if (!ok) {
      const firstInvalid = !typeEl.value ? typeEl : nbEl;
      firstInvalid.focus();
      toast("Confira os campos destacados para buscar.", "error");
      return;
    }

    btn.disabled = true;
    btn.textContent = "Buscando...";
    setTimeout(() => {
      const care = CARE[typeEl.value];
      const neighborhood = nbEl.value.trim();
      results.hidden = false;
      results.innerHTML = `
        <div class="result-title">✓ Encontramos ${care.label} perto de ${neighborhood}</div>
        <div class="result-card">
          <div class="result-ic">🐾</div>
          <div>
            <b>${care.label}</b>
            <p>${care.desc}</p>
            <p>Próximo passo: alinhe horário, rotina e valor diretamente com o cuidador da região.</p>
          </div>
        </div>
      `;
      btn.disabled = false;
      btn.textContent = "Buscar cuidados →";
      toast("Busca realizada! Veja os cuidados perto de você.", "success");
      results.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 550);
  });

  clearBtn.addEventListener("click", () => {
    typeEl.value = "";
    nbEl.value = "";
    errType.textContent = "";
    errNb.textContent = "";
    typeEl.parentElement.classList.remove("invalid");
    nbEl.parentElement.classList.remove("invalid");
    results.hidden = true;
    results.innerHTML = "";
    toast("Busca limpa. Pode começar de novo.");
  });
}

function initAccordion() {
  document.querySelectorAll(".acc-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.parentElement;
      const content = trigger.nextElementSibling;
      const isOpen = item.classList.contains("open");
      document.querySelectorAll(".acc-item").forEach((other) => {
        other.classList.remove("open");
        other.querySelector(".acc-content").style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add("open");
        content.style.maxHeight = `${content.scrollHeight}px`;
      }
    });
  });
}

function initHeader() {
  const header = document.getElementById("header");
  const menuBtn = document.getElementById("menu-btn");
  const navMobile = document.getElementById("nav-mobile");

  const syncScroll = () => {
    if (!header || document.body.dataset.page === "cart") return;
    header.classList.toggle("scrolled", window.scrollY > 10);
  };

  window.addEventListener("scroll", syncScroll, { passive: true });
  syncScroll();

  if (menuBtn && navMobile) {
    menuBtn.addEventListener("click", () => {
      const isOpen = navMobile.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });
    navMobile.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        navMobile.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navMobile.classList.contains("open")) {
        navMobile.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.focus();
      }
    });
  }

  const toTop = document.getElementById("to-top");
  if (toTop) {
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }
}

function renderCartPage() {
  const items = getCart();
  const page = document.getElementById("cart-content");
  if (!page) return;

  if (items.length === 0) {
    page.innerHTML = `
      <div class="cart-empty">
        <span class="empty-icon">🛍️</span>
        <h2>Seu carrinho está vazio</h2>
        <p>Adicione mimos para o seu pet e eles aparecem aqui.</p>
        <a href="index.html#mimos" class="btn btn-primary" style="margin-top:1.5rem">Ver mimos</a>
      </div>
    `;
    return;
  }

  page.innerHTML = `
    <div id="cart-list"></div>
    <div class="cart-total" id="cart-total"></div>
  `;

  const list = document.getElementById("cart-list");
  list.innerHTML = items
    .map(
      (i) => `
        <div class="cart-item">
          <div class="cart-item-img"><img src="${i.image}" alt="${i.name}" /></div>
          <div class="cart-item-body">
            <div class="cart-item-top">
              <div><h3>${i.name}</h3><p class="unit">${formatBRL(i.price)} a unidade</p></div>
              <button class="cart-remove" data-remove="${i.id}" aria-label="Remover ${i.name}">🗑</button>
            </div>
            <div class="cart-bottom">
              <div class="qty">
                <button data-dec="${i.id}" aria-label="Diminuir quantidade de ${i.name}" ${i.qty <= 1 ? "disabled" : ""}>−</button>
                <span>${i.qty}</span>
                <button data-inc="${i.id}" aria-label="Aumentar quantidade de ${i.name}">+</button>
              </div>
              <span class="line-total">${formatBRL(i.price * i.qty)}</span>
            </div>
          </div>
        </div>
      `
    )
    .join("");

  list.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", () => {
      removeItem(btn.dataset.remove);
      toast("Item removido.");
    });
  });

  list.querySelectorAll("[data-inc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const current = getCart().find((i) => i.id === btn.dataset.inc);
      if (current) updateQty(btn.dataset.inc, current.qty + 1);
    });
  });

  list.querySelectorAll("[data-dec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const current = getCart().find((i) => i.id === btn.dataset.dec);
      if (current) updateQty(btn.dataset.dec, current.qty - 1);
    });
  });

  const total = document.getElementById("cart-total");
  total.innerHTML = `
    <div class="cart-total-row">
      <span class="total-label">Total</span>
      <span class="total-value">${formatBRL(cartTotal())}</span>
    </div>
    <div class="cart-total-actions">
      <button class="btn btn-primary" id="checkout-btn">Finalizar compra</button>
      <button class="btn btn-soft" id="clear-cart-btn">🗑 Limpar</button>
    </div>
  `;

  document.getElementById("checkout-btn").addEventListener("click", () => {
    toast("Pagamento online em breve! Em breve você poderá finalizar a compra por aqui.", "info");
  });

  document.getElementById("clear-cart-btn").addEventListener("click", () => {
    if (window.confirm("Deseja remover todos os itens do carrinho?")) {
      clearCart();
      toast("Carrinho esvaziado.");
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initHeader();
  renderTreats();
  initSearch();
  initAccordion();
  refreshCart();
});