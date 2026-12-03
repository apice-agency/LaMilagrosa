(() => {
  const dialog = document.getElementById("checkout-dialog");
  const cartDialog = document.getElementById("cart-dialog");
  const form = document.getElementById("checkout-form");
  const items = document.getElementById("checkout-items");
  const subtotal = document.getElementById("checkout-subtotal");
  const addressField = document.getElementById("checkout-address-field");
  const address = form.elements.namedItem("address");
  const currency = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });
  const whatsapp = "https://wa.me/5492657230884";
  let order = [];
  let onOrderSubmitted;

  function describeSubtotal() {
    const priced = order.filter(line => Number.isFinite(line.price));
    if (!priced.length) return "";

    const amount = priced.reduce((sum, line) => sum + line.price * line.quantity, 0);
    const label = priced.length === order.length ? "Subtotal de pizzas" : "Subtotal de pizzas con precio";
    return `${label}: ${currency.format(amount)}`;
  }

  function describeLine(line) {
    const removals = line.removed.length ? ` (sin ${line.removed.join(", ")})` : "";
    const price = Number.isFinite(line.price)
      ? ` · ${currency.format(line.price * line.quantity)}`
      : " · Precio a confirmar";
    return `${line.quantity} × ${line.name}${removals}${price}`;
  }

  function updateAddress() {
    const delivery = form.elements.namedItem("handoff").value === "delivery";
    addressField.hidden = !delivery;
    address.disabled = !delivery;
    address.required = delivery;
  }

  function backToCart() {
    dialog.close();
    if (!cartDialog.open) cartDialog.showModal();
    document.getElementById("cart-checkout").focus();
  }

  window.openCheckout = (lines, onSubmit) => {
    if (!lines.length || dialog.open) return;

    order = lines;
    onOrderSubmitted = onSubmit;
    items.replaceChildren(...order.map(line => {
      const item = document.createElement("li");
      item.textContent = describeLine(line);
      return item;
    }));
    subtotal.textContent = describeSubtotal();
    subtotal.hidden = !subtotal.textContent;
    updateAddress();

    if (cartDialog.open) cartDialog.close();
    dialog.showModal();
  };

  form.addEventListener("change", event => {
    if (event.target.name === "handoff") updateAddress();
  });

  document.getElementById("checkout-back").addEventListener("click", backToCart);
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    backToCart();
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(form);
    const delivery = data.get("handoff") === "delivery";
    const details = [
      `Nombre o apodo: ${data.get("customer").trim()}`,
      `Modalidad: ${delivery ? "Envío" : "Retiro"}`,
    ];
    if (delivery) {
      details.push(`Dirección: ${data.get("address").trim()}`, "Costo de envío a confirmar");
    }
    details.push(`Medio de pago: ${data.get("payment")}`);

    const pizzas = order.map(line => `• ${describeLine(line)}`);
    const amounts = subtotal.textContent ? ["", subtotal.textContent] : [];
    const message = ["¡Hola! Quiero hacer este pedido a La Milagrosa:", "", ...pizzas, ...amounts, "", ...details];
    const url = new URL(whatsapp);
    url.searchParams.set("text", message.join("\n"));
    window.open(url.href, "_blank", "noopener,noreferrer");
    onOrderSubmitted();
    order = [];
    form.reset();
    dialog.close();
    document.getElementById("cart-toggle").focus();
  });
})();
