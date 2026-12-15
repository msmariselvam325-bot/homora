const products = [
  {
    id: "sunday-sofa",
    name: "Sunday Sofa",
    category: "Living",
    price: 1890,
    color: "Oatmeal linen",
    badge: "Bestseller",
    rating: "★★★★★",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80",
    description: "A deep, easygoing seat with softly rounded arms and a sink-in feel. Built with a solid hardwood frame and finished in a durable, natural linen blend."
  },
  {
    id: "milo-lounge-chair",
    name: "Milo Lounge Chair",
    category: "Living",
    price: 740,
    color: "Natural oak · Bouclé",
    badge: "Made to order",
    rating: "★★★★★",
    image: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80",
    description: "A sculptural oak frame meets a soft, welcoming seat. A little reading nook, a quiet corner, or the best seat in the house."
  },
  {
    id: "arch-coffee-table",
    name: "Arch Coffee Table",
    category: "Living",
    price: 520,
    color: "Solid white oak",
    badge: "New arrival",
    rating: "★★★★★",
    image: "https://images.unsplash.com/photo-1499933374294-4584851497cc?auto=format&fit=crop&w=900&q=80",
    description: "Simple lines and a beautifully tactile finish make this oak coffee table a natural centrepiece. Finished by hand with a low-sheen, water-based oil."
  },
  {
    id: "hearth-sideboard",
    name: "Hearth Sideboard",
    category: "Storage",
    price: 1280,
    color: "Warm walnut",
    badge: "",
    rating: "★★★★★",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80",
    description: "Room for the things you love and a surface for the things you want to show. The Hearth's sliding doors keep everyday storage beautifully simple."
  },
  {
    id: "haven-bed",
    name: "Haven Bed",
    category: "Bedroom",
    price: 1490,
    color: "Natural ash",
    badge: "Bestseller",
    rating: "★★★★★",
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
    description: "A calm, considered silhouette with a gently curved headboard. Made from responsibly sourced ash, designed to make slowing down feel natural."
  },
  {
    id: "sunday-bedside",
    name: "Sunday Bedside",
    category: "Bedroom",
    price: 340,
    color: "White oak",
    badge: "",
    rating: "★★★★★",
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80",
    description: "A small but thoughtful companion for your bedside. One roomy drawer keeps your essentials close and your evenings a little more peaceful."
  },
  {
    id: "gather-dining-table",
    name: "Gather Dining Table",
    category: "Dining",
    price: 1120,
    color: "Solid oak · Seats 6",
    badge: "Made to order",
    rating: "★★★★★",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80",
    description: "Made for weeknight dinners that turn into long evenings. A solid oak top, softly rounded edges, and room for everyone to pull up a chair."
  },
  {
    id: "gather-dining-chair",
    name: "Gather Dining Chair",
    category: "Dining",
    price: 280,
    color: "Natural oak",
    badge: "",
    rating: "★★★★★",
    image: "https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=900&q=80",
    description: "Comfortable enough to linger, light enough to move around. The Gather chair brings a gentle curve and honest oak to the everyday table."
  }
];

const OFFICIAL_STORE_URL = "";
const OFFICIAL_PRODUCT_URLS = {};

const state = {
  category: "All",
  query: "",
  sort: "featured",
  cart: loadCart(),
  favorites: new Set()
};

const productGrid = document.querySelector("#productGrid");
const emptyState = document.querySelector("#emptyState");
const cartDrawer = document.querySelector("#cartDrawer");
const drawerBackdrop = document.querySelector("#drawerBackdrop");
const toast = document.querySelector("#toast");
let toastTimer;

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("homora-cart") || localStorage.getItem("homoranu-cart") || "[]");
    return Array.isArray(saved) ? saved.filter((item) => products.some((product) => product.id === item.id) && Number.isInteger(item.quantity) && item.quantity > 0) : [];
  } catch (error) {
    console.warn("Could not restore the saved shopping bag.", error);
    return [];
  }
}

function goToOfficialStore(productId) {
  const destination = (productId && OFFICIAL_PRODUCT_URLS[productId]) || OFFICIAL_STORE_URL;
  if (!destination) {
    showToast("Homora official store link hasn't been added yet.");
    return;
  }
  try {
    const url = new URL(destination);
    if (url.protocol !== "https:") throw new Error("The official store link must use HTTPS.");
    window.location.assign(url.href);
  } catch (error) {
    console.error("Invalid Homora official store URL.", error);
    showToast("The Homora official store link is invalid.");
  }
}

function saveCart() {
  try {
    localStorage.setItem("homora-cart", JSON.stringify(state.cart));
  } catch (error) {
    console.warn("Could not save the shopping bag.", error);
  }
}

function formatPrice(price) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(price);
}

function productCard(product) {
  const favorite = state.favorites.has(product.id);
  return `
    <article class="product-card" data-product-id="${product.id}">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.name}, ${product.color}" loading="lazy" />
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
        <button class="favorite-button${favorite ? " active" : ""}" data-favorite="${product.id}" aria-label="${favorite ? "Remove" : "Add"} ${product.name} ${favorite ? "from" : "to"} favorites" aria-pressed="${favorite}">${favorite ? "♥" : "♡"}</button>
        <button class="quick-add" data-quick-add="${product.id}">Quick add <span aria-hidden="true">＋</span></button>
      </div>
      <div class="product-info">
        <div class="product-name-row"><h3 class="product-name">${product.name}</h3><span class="product-price">${formatPrice(product.price)}</span></div>
        <div class="product-meta"><span>${product.color}</span><span class="product-rating">${product.rating}</span></div>
      </div>
    </article>`;
}

function renderProducts() {
  let visible = products.filter((product) => {
    const matchesCategory = state.category === "All" || product.category === state.category;
    const search = state.query.trim().toLowerCase();
    const matchesQuery = !search || `${product.name} ${product.category} ${product.color} ${product.description}`.toLowerCase().includes(search);
    return matchesCategory && matchesQuery;
  });
  if (state.sort === "low") visible = visible.sort((a, b) => a.price - b.price);
  if (state.sort === "high") visible = visible.sort((a, b) => b.price - a.price);
  if (state.sort === "name") visible = visible.sort((a, b) => a.name.localeCompare(b.name));
  productGrid.innerHTML = visible.map(productCard).join("");
  emptyState.hidden = visible.length > 0;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function addToCart(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  const existing = state.cart.find((item) => item.id === id);
  if (existing) existing.quantity += 1;
  else state.cart.push({ id, quantity: 1 });
  saveCart();
  renderCart();
  showToast(`${product.name} added to your bag`);
}

function renderCart() {
  const itemCount = state.cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = state.cart.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return total + (product ? product.price * item.quantity : 0);
  }, 0);
  document.querySelector("#cartCount").textContent = itemCount;
  document.querySelector("#drawerItemCount").textContent = `(${itemCount})`;
  document.querySelector("#cartEmpty").hidden = itemCount > 0;
  document.querySelector("#cartFooter").hidden = itemCount === 0;
  document.querySelector("#cartItems").innerHTML = state.cart.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    if (!product) return "";
    return `<article class="cart-item">
      <img src="${product.image}" alt="" />
      <div class="cart-item-info"><h3>${product.name}</h3><p>${product.color}</p><div class="quantity-control"><button data-quantity="${product.id}" data-change="-1" aria-label="Remove one ${product.name}">−</button><span>${item.quantity}</span><button data-quantity="${product.id}" data-change="1" aria-label="Add one ${product.name}">+</button></div></div>
      <div class="cart-item-price">${formatPrice(product.price * item.quantity)}<button class="remove-item" data-remove="${product.id}">Remove</button></div>
    </article>`;
  }).join("");
  document.querySelector("#cartSubtotal").textContent = formatPrice(subtotal);
  const remaining = Math.max(0, 500 - subtotal);
  document.querySelector("#shippingNote").textContent = remaining ? `You're ${formatPrice(remaining)} away from complimentary delivery.` : "Lovely choice — your order qualifies for complimentary delivery.";
}

function openCart() {
  cartDrawer.classList.add("open");
  drawerBackdrop.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("drawer-open");
  document.querySelector("#closeCart").focus();
}

function closeCart() {
  cartDrawer.classList.remove("open");
  drawerBackdrop.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("drawer-open");
}

function openProduct(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  document.querySelector("#modalContent").innerHTML = `
    <img src="${product.image}" alt="${product.name}, ${product.color}" />
    <div class="modal-details">
      <p class="eyebrow">${product.category} · ${product.badge || "Thoughtfully made"}</p>
      <h2>${product.name}</h2><p class="modal-price">${formatPrice(product.price)}</p>
      <p>${product.description}</p>
      <div class="product-meta"><span>${product.color}</span><span class="product-rating">${product.rating}</span></div>
      <button class="button button-dark" data-modal-buy="${product.id}">Buy at official store <span>↗</span></button>
    </div>`;
  document.querySelector("#productModal").showModal();
}

document.querySelector("#productGrid").addEventListener("click", (event) => {
  const target = event.target.closest("button");
  if (!target) {
    const card = event.target.closest(".product-card");
    if (card) openProduct(card.dataset.productId);
    return;
  }
  if (target.dataset.quickAdd) addToCart(target.dataset.quickAdd);
  if (target.dataset.favorite) {
    const id = target.dataset.favorite;
    state.favorites.has(id) ? state.favorites.delete(id) : state.favorites.add(id);
    renderProducts();
  }
});

document.querySelector("#cartItems").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.quantity) {
    const item = state.cart.find((entry) => entry.id === button.dataset.quantity);
    if (!item) return;
    item.quantity += Number(button.dataset.change);
    if (item.quantity <= 0) state.cart = state.cart.filter((entry) => entry.id !== item.id);
  }
  if (button.dataset.remove) state.cart = state.cart.filter((entry) => entry.id !== button.dataset.remove);
  saveCart();
  renderCart();
});

document.querySelector(".filter-tabs").addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  state.category = button.dataset.filter;
  document.querySelectorAll(".filter-button").forEach((item) => item.classList.toggle("active", item === button));
  renderProducts();
});

document.querySelectorAll(".category-card").forEach((card) => {
  card.addEventListener("click", () => {
    state.category = card.dataset.category;
    state.query = "";
    document.querySelector("#searchInput").value = "";
    document.querySelectorAll(".filter-button").forEach((button) => button.classList.toggle("active", button.dataset.filter === state.category));
    renderProducts();
  });
});

document.querySelector("#sortProducts").addEventListener("change", (event) => {
  state.sort = event.target.value;
  renderProducts();
});

const searchPanel = document.querySelector("#searchPanel");
document.querySelector("#searchToggle").addEventListener("click", () => {
  const opening = !searchPanel.classList.contains("open");
  searchPanel.classList.toggle("open", opening);
  searchPanel.setAttribute("aria-hidden", String(!opening));
  if (opening) document.querySelector("#searchInput").focus();
});
document.querySelector("#closeSearch").addEventListener("click", () => {
  searchPanel.classList.remove("open");
  searchPanel.setAttribute("aria-hidden", "true");
});
document.querySelector("#searchInput").addEventListener("input", (event) => {
  state.query = event.target.value;
  renderProducts();
});
document.querySelector("#searchInput").addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  searchPanel.classList.remove("open");
  searchPanel.setAttribute("aria-hidden", "true");
  document.querySelector("#shop").scrollIntoView({ behavior: "smooth", block: "start" });
});

document.querySelector("#cartToggle").addEventListener("click", openCart);
document.querySelector("#closeCart").addEventListener("click", closeCart);
drawerBackdrop.addEventListener("click", closeCart);
document.querySelector("#continueShopping").addEventListener("click", closeCart);
document.querySelector("#continueShoppingBottom").addEventListener("click", closeCart);

document.querySelector("#productModal").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) event.currentTarget.close();
  const buyButton = event.target.closest("[data-modal-buy]");
  if (buyButton) {
    addToCart(buyButton.dataset.modalBuy);
    event.currentTarget.close();
    openCheckout();
  }
});
document.querySelector("#closeModal").addEventListener("click", () => document.querySelector("#productModal").close());

function openCheckout() {
  if (!state.cart.length) {
    showToast("Your bag is empty.");
    return;
  }
  closeCart();
  const subtotal = state.cart.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return total + (product ? product.price * item.quantity : 0);
  }, 0);
  document.querySelector("#checkoutItems").innerHTML = state.cart.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    if (!product) return "";
    return `<div class="checkout-item"><span>${product.name} × ${item.quantity}</span><strong>${formatPrice(product.price * item.quantity)}</strong></div>`;
  }).join("");
  document.querySelector("#checkoutSubtotal").textContent = formatPrice(subtotal);
  document.querySelector("#checkoutTotal").textContent = formatPrice(subtotal);
  document.querySelector("#checkoutDelivery").textContent = "Free";
  document.querySelector("#checkoutModal").showModal();
}

document.querySelector("#closeCheckout").addEventListener("click", () => document.querySelector("#checkoutModal").close());
document.querySelector("#checkoutModal").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});

document.querySelectorAll('input[name="payment"]').forEach((input) => {
  input.addEventListener("change", () => {
    const cardFields = document.querySelector("#cardFields");
    const isCard = input.value === "Card";
    cardFields.hidden = !isCard;
    cardFields.querySelectorAll("input").forEach((field) => {
      field.required = isCard;
    });
  });
});

const cardNumberInput = document.querySelector('input[name="cardNumber"]');
cardNumberInput.addEventListener("input", (event) => {
  const digits = event.target.value.replace(/\D/g, "").slice(0, 16);
  event.target.value = digits.replace(/(.{4})/g, "$1 ").trim();
});

const expiryInput = document.querySelector('input[name="expiry"]');
expiryInput.addEventListener("input", (event) => {
  const digits = event.target.value.replace(/\D/g, "").slice(0, 4);
  event.target.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
});

document.querySelector("#checkoutForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!state.cart.length) return;
  const submitButton = event.currentTarget.querySelector(".place-order-button");
  submitButton.disabled = true;
  submitButton.firstChild.textContent = "Placing order ";

  const formData = new FormData(event.currentTarget);
  const orderItems = state.cart.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    return {
      id: item.id,
      name: product ? product.name : item.id,
      quantity: item.quantity,
      unitPrice: product ? product.price : 0,
    };
  });

  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        country: formData.get("country"),
        address: formData.get("address"),
        address2: formData.get("address2"),
        city: formData.get("city"),
        state: formData.get("state"),
        postal: formData.get("postal"),
        payment: formData.get("payment"),
        items: orderItems,
      }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not place the order.");

    document.querySelector("#orderNumber").textContent = result.order.id;
    state.cart = [];
    saveCart();
    renderCart();
    event.currentTarget.reset();
    document.querySelector("#checkoutModal").close();
    document.querySelector("#orderModal").showModal();
  } catch (error) {
    console.error("Order submission failed.", error);
    showToast(error.message || "Could not place the order.");
  } finally {
    submitButton.disabled = false;
    submitButton.firstChild.textContent = "Place order ";
  }
});

document.querySelector("#finishOrder").addEventListener("click", () => {
  document.querySelector("#orderModal").close();
  document.querySelector("#shop").scrollIntoView({ behavior: "smooth", block: "start" });
});

document.querySelector("#newsletterForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.querySelector("#newsletterEmail").value.trim();
  if (!email) return;
  document.querySelector("#newsletterMessage").textContent = "You're on the list — look out for a little note from us.";
  event.currentTarget.reset();
});

const accountModal = document.querySelector("#accountModal");
const accountForm = document.querySelector("#accountForm");
const accountMessage = document.querySelector("#accountMessage");
const accountPassword = accountForm.querySelector('input[name="password"]');
const accountPasswordConfirmation = accountForm.querySelector('input[name="confirmPassword"]');
const passwordToggles = accountForm.querySelectorAll(".password-toggle");
accountForm.querySelector('input[name="dateOfBirth"]').max = new Date().toISOString().slice(0, 10);

passwordToggles.forEach((toggle) => {
  toggle.addEventListener("click", () => {
    const input = toggle.parentElement.querySelector("input");
    const visible = input.type === "password";
    input.type = visible ? "text" : "password";
    toggle.textContent = visible ? "Hide" : "Show";
    toggle.setAttribute("aria-label", `${visible ? "Hide" : "Show"} ${input.name === "confirmPassword" ? "confirm password" : "password"}`);
    toggle.setAttribute("aria-pressed", String(visible));
  });
});

function hideAccountPasswords() {
  [accountPassword, accountPasswordConfirmation].forEach((input) => {
    input.type = "password";
  });
  passwordToggles.forEach((toggle) => {
    toggle.textContent = "Show";
    toggle.setAttribute("aria-label", `Show ${toggle.parentElement.querySelector("input").name === "confirmPassword" ? "confirm password" : "password"}`);
    toggle.setAttribute("aria-pressed", "false");
  });
}

function validateAccountPasswords() {
  const passwordsMatch = accountPassword.value === accountPasswordConfirmation.value;
  accountPasswordConfirmation.setCustomValidity(passwordsMatch ? "" : "Passwords do not match.");
}

accountPassword.addEventListener("input", validateAccountPasswords);
accountPasswordConfirmation.addEventListener("input", validateAccountPasswords);
document.querySelector("#accountButton").addEventListener("click", () => {
  accountMessage.textContent = "";
  accountModal.showModal();
});
document.querySelector("#closeAccount").addEventListener("click", () => accountModal.close());
accountModal.addEventListener("click", (event) => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});

accountForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  validateAccountPasswords();
  if (!accountForm.reportValidity()) return;

  const submitButton = accountForm.querySelector(".account-submit");
  submitButton.disabled = true;
  submitButton.textContent = "Creating account...";
  accountMessage.textContent = "";

  const formData = new FormData(accountForm);
  try {
    const response = await fetch("/api/accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.get("name"),
        phone: formData.get("phone"),
        email: formData.get("email"),
        dateOfBirth: formData.get("dateOfBirth"),
        gender: formData.get("gender"),
        address: formData.get("address"),
        city: formData.get("city"),
        state: formData.get("state"),
        password: formData.get("password"),
        confirmPassword: formData.get("confirmPassword"),
        termsAccepted: formData.get("termsAccepted") === "on",
      }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not create your account.");

    accountForm.reset();
    hideAccountPasswords();
    accountMessage.textContent = `Account created for ${result.account.name}.`;
    accountModal.close();
    showToast("Your Homora account is ready.");
  } catch (error) {
    console.error("Account registration failed.", error);
    accountMessage.textContent = error.message || "Could not create your account. Please try again.";
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Create account";
  }
});

document.querySelector("#checkoutButton").addEventListener("click", openCheckout);

document.querySelector("#menuToggle").addEventListener("click", (event) => {
  const nav = document.querySelector("#mainNav");
  const open = nav.classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded", String(open));
  event.currentTarget.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});
document.querySelectorAll("#mainNav a").forEach((link) => link.addEventListener("click", () => {
  document.querySelector("#mainNav").classList.remove("open");
  document.querySelector("#menuToggle").setAttribute("aria-expanded", "false");
}));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCart();
    searchPanel.classList.remove("open");
    searchPanel.setAttribute("aria-hidden", "true");
  }
});

document.querySelector("#viewAll").addEventListener("click", () => {
  state.category = "All";
  state.query = "";
  document.querySelector("#searchInput").value = "";
  document.querySelectorAll(".filter-button").forEach((button) => button.classList.toggle("active", button.dataset.filter === "All"));
  renderProducts();
});

renderProducts();
renderCart();
