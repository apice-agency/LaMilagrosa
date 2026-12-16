const get = id => document.getElementById(id);
const photo = index => pizzas[index].image;
const large = get("large");
const orderButton = get("order");
const orderLabel = orderButton.textContent;
let selected = 0;
let transition;
const buttons = [];

function selectPizza(index, animate = true) {
  selected = (index + pizzas.length) % pizzas.length;
  const pizza = pizzas[selected];
  const soldOut = isPizzaSoldOut(pizza);
  large.parentElement.classList.toggle("is-sold-out", soldOut);
  orderButton.disabled = soldOut;
  orderButton.textContent = soldOut ? "SOLD OUT" : orderLabel;
  if (soldOut) orderButton.removeAttribute("aria-haspopup");
  else orderButton.setAttribute("aria-haspopup", "dialog");
  large.src = photo(selected);
  large.alt = "Pizza " + pizza.name;
  get("name").textContent = pizza.name;
  get("ingredients").textContent = pizza.description;
  displayMenuPrice(get("price"), pizza);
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

pizzas.forEach(({name}, index) => {
  const thumb = document.createElement("button");
  thumb.type = "button";
  thumb.title = name;
  thumb.setAttribute("aria-label", "Elegir " + name);
  const image = new Image();
  image.loading = "lazy";
  image.decoding = "async";
  image.src = pizzaThumbnail(pizzas[index]);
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
selectPizza(Math.max(0, pizzas.findIndex(pizza => pizza.id === "tres-quesos")), false);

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

const cartKey = "la-milagrosa-cart-v2";
const maxCartQuantity = 99;
const cart = new Map();
const catalog = new Map(pizzas.map(pizza => [pizza.id, pizza]));
for (const left of pizzas) {
  for (const right of pizzas) {
    if (left === right || isPizzaSoldOut(left) || isPizzaSoldOut(right)) continue;
    const id = left.id + "+" + right.id;
    catalog.set(id, {
      id,
      name: `½ ${left.name} + ½ ${right.name}`,
      price: left.halfPrice + right.halfPrice,
      image: left.image,
      rightImage: right.image,
      ingredients: [left, right].flatMap(side =>
        side.ingredients.map(item => `${item} (${side.name})`))
    });
  }
}

function paintPizza(element, pizza) {
  element.style.setProperty("--left", `url("${pizza.image}")`);
  element.style.setProperty("--right", `url("${pizza.rightImage || pizza.image}")`);
}

const builder = get("builder");
const available = pizzas.filter(pizza => !isPizzaSoldOut(pizza));
const halves = [available[0], available[1]];
let mix;

function updateMix() {
  const [left, right] = halves;
  mix = left === right ? left : catalog.get(left.id + "+" + right.id);
  paintPizza(builder.querySelector(".pie"), mix);
  get("mix-name").textContent = left === right ? left.name : halves.map(side =>
    `½ ${side.name} (${pesoFormatter.format(side.halfPrice)})`).join(" + ");
  displayMenuPrice(get("mix-price"), mix);
  ["left", "right"].forEach((id, side) => {
    get(id).querySelectorAll("button").forEach((button, index) => {
      button.setAttribute("aria-pressed", String(halves[side] === pizzas[index]));
    });
  });
}

["left", "right"].forEach((id, side) => {
  for (const pizza of pizzas) {
    const button = document.createElement("button");
    button.type = "button";
    button.disabled = isPizzaSoldOut(pizza);
    const image = new Image();
    image.src = pizzaThumbnail(pizza);
    image.alt = "";
    button.title = pizza.name + (button.disabled ? " (agotada)" : "");
    button.setAttribute("aria-label", button.title);
    button.append(image);
    button.onclick = () => {
      halves[side] = pizza;
      updateMix();
    };
    get(id).append(button);
  }
});

get("build").disabled = available.length < 2;
get("whole").onclick = () => {
  builder.hidden = true;
  selectPizza(selected, false);
  get("build").focus({ preventScroll: true });
  document.querySelector(".selector").scrollIntoView({ block: "center" });
};
get("build").onclick = () => {
  builder.hidden = false;
  get("whole").focus({ preventScroll: true });
  builder.scrollIntoView({ block: "center" });
  if (!mix) {
    if (!isPizzaSoldOut(pizzas[selected])) halves[0] = pizzas[selected];
    halves[1] = available.find(pizza => pizza !== halves[0]);
  }
  updateMix();
  orderButton.disabled = false;
  orderButton.textContent = orderLabel;
  orderButton.setAttribute("aria-haspopup", "dialog");
};
const pizzaDialog = get("pizza-dialog");
const cartDialog = get("cart-dialog");
const pizzaQuantity = get("pizza-quantity");
const pizzaError = get("pizza-error");
const ingredientOptions = get("pizza-ingredients");
const cartItems = get("cart-items");
const checkout = get("cart-checkout");
let pizzaInDialog;
let editingLineKey = null;

function cartLineKey(pizzaId, removed) {
  return JSON.stringify([pizzaId, removed]);
}

function validCartQuantity(quantity) {
  return Number.isInteger(quantity) && quantity >= 1 && quantity <= maxCartQuantity;
}

function restoreCart() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(cartKey));
  } catch {
    return;
  }
  if (!Array.isArray(saved)) return;

  for (const line of saved) {
    if (!line || !validCartQuantity(line.quantity) || !Array.isArray(line.removed)) continue;

    const pizza = catalog.get(line.pizzaId);
    if (!pizza || isPizzaSoldOut(pizza)) continue;

    const removed = pizza.ingredients.filter(ingredient => line.removed.includes(ingredient));
    if (removed.length !== new Set(line.removed).size) continue;

    const key = cartLineKey(pizza.id, removed);
    const quantity = Math.min(maxCartQuantity, (cart.get(key)?.quantity ?? 0) + line.quantity);
    cart.set(key, { pizzaId: pizza.id, removed, quantity });
  }
}

function saveCart() {
  try {
    localStorage.setItem(cartKey, JSON.stringify([...cart.values()]));
  } catch {
    // El carrito también funciona durante la visita si el navegador bloquea el almacenamiento.
  }
}

function getCheckoutLines() {
  return [...cart.values()].map(line => {
    const { name, price } = catalog.get(line.pizzaId);
    return { name, price: Number.isFinite(price) ? price : null, quantity: line.quantity, removed: [...line.removed] };
  });
}

function updateCartSummary() {
  let count = 0;
  let subtotal = 0;
  let hasKnownPrice = false;
  let hasUnknownPrice = false;

  for (const { price, quantity } of getCheckoutLines()) {
    count += quantity;
    if (price === null) {
      hasUnknownPrice = true;
    } else {
      hasKnownPrice = true;
      subtotal += price * quantity;
    }
  }

  get("cart-count").textContent = count;
  get("cart-empty").hidden = count > 0;
  get("cart-totals").hidden = count === 0;
  checkout.hidden = count === 0;

  const partialSubtotal = get("cart-subtotal");
  partialSubtotal.hidden = !(hasKnownPrice && hasUnknownPrice);
  partialSubtotal.textContent = `Subtotal confirmado ${pesoFormatter.format(subtotal)}`;
  get("cart-total").textContent = hasUnknownPrice
    ? "Total a confirmar"
    : `Total ${pesoFormatter.format(subtotal)}`;
}

function showPizzaDialog(pizza, lineKey = null) {
  pizzaInDialog = pizza;
  editingLineKey = lineKey;
  const line = cart.get(lineKey);
  get("pizza-dialog-title").textContent = pizzaInDialog.name;
  paintPizza(get("pizza-dialog-image"), pizza);
  get("pizza-dialog-price").replaceChildren(pizzaPrice(pizzaInDialog));
  get("pizza-customization").open = false;
  get("pizza-customization").hidden = pizzaInDialog.ingredients.length === 0;
  get("pizza-customization-unavailable").hidden = pizzaInDialog.ingredients.length > 0;
  ingredientOptions.replaceChildren();

  for (const ingredient of pizzaInDialog.ingredients) {
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = ingredient;
    checkbox.checked = line?.removed.includes(ingredient) ?? false;
    label.append(checkbox, document.createTextNode(ingredient));
    ingredientOptions.append(label);
  }

  get("pizza-submit").textContent = line ? "Guardar cambios" : "Añadir al carrito";
  pizzaQuantity.value = line?.quantity ?? 1;
  pizzaError.textContent = "";
  pizzaDialog.showModal();
}

orderButton.onclick = () => showPizzaDialog(builder.hidden ? pizzas[selected] : mix);

function stepQuantity(step) {
  const quantity = Math.trunc(pizzaQuantity.valueAsNumber || 1);
  pizzaQuantity.value = Math.max(1, Math.min(maxCartQuantity, quantity + step));
  pizzaError.textContent = "";
}

get("quantity-down").onclick = () => stepQuantity(-1);
get("quantity-up").onclick = () => stepQuantity(1);
pizzaQuantity.oninput = () => { pizzaError.textContent = ""; };
ingredientOptions.onchange = () => { pizzaError.textContent = ""; };

get("pizza-form").onsubmit = event => {
  event.preventDefault();
  const quantity = pizzaQuantity.valueAsNumber;
  if (!validCartQuantity(quantity)) return;

  const removed = Array.from(ingredientOptions.querySelectorAll("input:checked"), input => input.value);
  const pizzaId = pizzaInDialog.id;
  const key = cartLineKey(pizzaId, removed);
  const otherQuantity = key === editingLineKey ? 0 : (cart.get(key)?.quantity ?? 0);
  const total = otherQuantity + quantity;
  if (total > maxCartQuantity) {
    pizzaError.textContent = `Podés pedir hasta ${maxCartQuantity} unidades de cada variante.`;
    return;
  }

  const isEditing = editingLineKey !== null;
  if (isEditing && key !== editingLineKey) cart.delete(editingLineKey);
  cart.set(key, { pizzaId, removed, quantity: total });
  saveCart();
  updateCartSummary();
  pizzaDialog.close();
  if (isEditing) {
    renderCartItems().get(key).focus();
  } else {
    get("cart-status").textContent = `${pizzaInDialog.name} añadida al carrito. Cantidad de esta variante: ${total}.`;
  }
};

function renderCartItems() {
  cartItems.replaceChildren();
  const editButtons = new Map();
  for (const [key, line] of cart) {
    const pizza = catalog.get(line.pizzaId);
    const row = get("cart-item").content.firstElementChild.cloneNode(true);
    paintPizza(row.querySelector(".pie"), pizza);
    row.querySelector("strong").textContent = pizza.name;

    const variant = line.removed.length ? `Sin ${line.removed.join(", ")}` : "Con todos los ingredientes";
    const lineLabel = `${pizza.name}, ${variant.toLowerCase()}`;
    row.querySelector(".cart-item-variant").textContent = variant;
    const linePrice = row.querySelector(".cart-item-price");
    const updateLinePrice = () => {
      linePrice.replaceChildren(pizzaPrice(pizza, line.quantity));
    };
    updateLinePrice();

    const input = row.querySelector("input");
    input.value = line.quantity;
    input.setAttribute("aria-label", `Cantidad de ${lineLabel}`);
    input.onchange = () => {
      if (!validCartQuantity(input.valueAsNumber)) {
        input.value = line.quantity;
        return;
      }
      line.quantity = input.valueAsNumber;
      saveCart();
      updateLinePrice();
      updateCartSummary();
    };

    const edit = row.querySelector(".edit-item");
    edit.setAttribute("aria-label", `Editar ${lineLabel}`);
    edit.onclick = () => showPizzaDialog(pizza, key);
    editButtons.set(key, edit);

    const remove = row.querySelector(".remove-item");
    remove.setAttribute("aria-label", `Quitar ${lineLabel} del carrito`);
    remove.onclick = () => {
      const next = row.nextElementSibling || row.previousElementSibling;
      cart.delete(key);
      row.remove();
      saveCart();
      updateCartSummary();
      (next?.querySelector(".remove-item") || cartDialog.querySelector(".dialog-close button")).focus();
    };
    cartItems.append(row);
  }
  return editButtons;
}

get("cart-toggle").onclick = () => {
  renderCartItems();
  cartDialog.showModal();
};

checkout.onclick = () => {
  const lines = getCheckoutLines();
  if (!lines.length) return;

  cartDialog.close();
  openCheckout(lines, () => {
    cart.clear();
    saveCart();
    renderCartItems();
    updateCartSummary();
  });
};

restoreCart();
updateCartSummary();
