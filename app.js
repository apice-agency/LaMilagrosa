// El primer nombre y su descripción provienen de Figma. Los demás son editables.
const pizzas = [
  ["Tres quesos", "PizzaGrande", "Salsa de tomate, quesos, tomates, salsa de queso y ajo"],
  ["Clásica de tomate", "Image2"],
  ["Especial de la casa", "Image3"],
  ["Verde fresca", "Image4"],
  ["Verde y queso", "Image5"],
  ["Salsa amarilla", "Image6"]
];
const get = id => document.getElementById(id);
const photo = index => "assets/7-44-" + pizzas[index][1] + ".png";
const large = get("large");
let selected = 0;
let transition;
const buttons = [];

function selectPizza(index, animate = true) {
  selected = (index + pizzas.length) % pizzas.length;
  const [name, , description] = pizzas[selected];
  large.src = photo(selected);
  large.alt = "Pizza " + name;
  get("name").textContent = name;
  get("ingredients").textContent = description || "";
  buttons.forEach((button, i) => {
    button.setAttribute("aria-pressed", String(i === selected));
    get("dots").children[i].setAttribute("aria-pressed", String(i === selected));
  });
  transition?.cancel();
  if (animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    transition = large.animate([
      {opacity:.45, transform:"scale(.95) rotate(-6deg)"},
      {opacity:1, transform:"none"}
    ], {duration:320, easing:"ease-out"});
  }
}

pizzas.forEach(([name], index) => {
  const thumb = document.createElement("button");
  thumb.type = "button";
  thumb.title = name;
  thumb.setAttribute("aria-label", "Elegir " + name);
  const image = new Image();
  image.src = photo(index);
  image.alt = "";
  thumb.append(image);
  thumb.onclick = () => selectPizza(index);
  get("options").append(thumb);
  buttons.push(thumb);

  const dot = document.createElement("button");
  dot.type = "button";
  dot.className = "dot";
  dot.setAttribute("aria-label", "Mostrar " + name);
  dot.onclick = () => selectPizza(index);
  get("dots").append(dot);
});
get("next").onclick = () => selectPizza(selected + 1);
get("prev").onclick = () => selectPizza(selected - 1);
selectPizza(0, false);

const menuToggle = get("menu-toggle");
const navLinks = get("nav-links");
menuToggle.hidden = false;
menuToggle.onclick = () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
};
navLinks.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (link && menuToggle.getAttribute("aria-expanded") === "true") {
    menuToggle.setAttribute("aria-expanded", "false");
    const section = document.querySelector(link.hash);
    section.tabIndex = -1;
    section.focus({preventScroll: true});
  }
});
menuToggle.closest("nav").addEventListener("keydown", event => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.focus();
  }
});

const cartKey = "la-milagrosa-cart";
let storedCart = {};
try {
  storedCart = JSON.parse(localStorage.getItem(cartKey)) ?? {};
} catch {
  // El carrito también funciona durante la visita si el navegador bloquea el almacenamiento.
}
const cart = new Map(pizzas.flatMap(([, key], index) => {
  const amount = storedCart[key];
  return Number.isInteger(amount) && amount >= 1 && amount <= 99 ? [[index, amount]] : [];
}));

const pizzaDialog = get("pizza-dialog");
const cartDialog = get("cart-dialog");
const pizzaQuantity = get("pizza-quantity");
const pizzaError = get("pizza-error");
const cartItems = get("cart-items");
const checkout = get("cart-checkout");
let pizzaInDialog = 0;

function updateCart() {
  let total = 0;
  const summary = [];
  const saved = {};
  for (const [index, amount] of cart) {
    const [name, key] = pizzas[index];
    total += amount;
    summary.push(amount + " × " + name);
    saved[key] = amount;
  }
  get("cart-count").textContent = total;
  get("cart-empty").hidden = total > 0;
  checkout.hidden = total === 0;
  checkout.href = "https://wa.me/5492657230884?text=" +
    encodeURIComponent("¡Hola! Quiero hacer este pedido:\n" + summary.join("\n"));
  try {
    localStorage.setItem(cartKey, JSON.stringify(saved));
  } catch {
    // Las cantidades siguen disponibles en memoria.
  }
}

get("order").onclick = () => {
  pizzaInDialog = selected;
  const [name, , description] = pizzas[pizzaInDialog];
  get("pizza-dialog-title").textContent = name;
  get("pizza-dialog-image").src = photo(pizzaInDialog);
  get("pizza-dialog-description").textContent = description || "";
  pizzaQuantity.value = 1;
  pizzaError.textContent = "";
  pizzaDialog.showModal();
};

function stepQuantity(step) {
  const quantity = Math.trunc(pizzaQuantity.valueAsNumber || 1);
  pizzaQuantity.value = Math.max(1, Math.min(99, quantity + step));
  pizzaError.textContent = "";
}

get("quantity-down").onclick = () => stepQuantity(-1);
get("quantity-up").onclick = () => stepQuantity(1);
pizzaQuantity.oninput = () => { pizzaError.textContent = ""; };

get("pizza-form").onsubmit = event => {
  event.preventDefault();
  const amount = pizzaQuantity.valueAsNumber;
  const total = (cart.get(pizzaInDialog) || 0) + amount;
  if (total > 99) {
    pizzaError.textContent = "Podés pedir hasta 99 unidades de cada pizza.";
    return;
  }
  cart.set(pizzaInDialog, total);
  updateCart();
  pizzaDialog.close();
  get("cart-status").textContent = pizzas[pizzaInDialog][0] +
    " añadida al carrito. Total de esta pizza: " + total + ".";
};

get("cart-toggle").onclick = () => {
  cartItems.replaceChildren();
  for (const [index, amount] of cart) {
    const [name] = pizzas[index];
    const row = get("cart-item").content.firstElementChild.cloneNode(true);
    row.querySelector("img").src = photo(index);
    row.querySelector("strong").textContent = name;
    const input = row.querySelector("input");
    input.value = amount;
    input.setAttribute("aria-label", "Cantidad de " + name);
    input.onchange = () => {
      if (!input.validity.valid) {
        input.value = cart.get(index);
        return;
      }
      cart.set(index, input.valueAsNumber);
      updateCart();
    };
    const remove = row.querySelector("button");
    remove.setAttribute("aria-label", "Quitar " + name + " del carrito");
    remove.onclick = () => {
      const next = row.nextElementSibling || row.previousElementSibling;
      cart.delete(index);
      row.remove();
      updateCart();
      (next?.querySelector("button") || cartDialog.querySelector(".dialog-close button")).focus();
    };
    cartItems.append(row);
  }
  cartDialog.showModal();
};

updateCart();
