// true = agotado, false = disponible. El control general agota todas las pizzas.
const pizzasSoldOut = false;
const soldOutByPizza = {
  "cantimpalo-picante": false,
  "tres-quesos": false,
  "prosciutto-e-funghi": false, // Jamón y champiñones
  "muzza": false,
  "fugazzeta": false,
  "carbonara": false
};

function isPizzaSoldOut(pizza) {
  return pizzasSoldOut || soldOutByPizza[pizza.id] === true;
}

// Precios de la carta en pesos argentinos.
const promotionActive = false;
const pizzas = [
  {
    "id": "cantimpalo-picante",
    "name": "Cantimpalo",
    "image": "assets/cantimpalo-picante.webp",
    "description": "Salsa de pimientos asados, Mozzarella, Cantimpalo, Mascarpone, Ají molido y Pimienta.",
    "regularPrice": 18000,
    "regularHalfPrice": 9500,
    "ingredients": [
      "Salsa de pimientos asados",
      "Mozzarella",
      "Cantimpalo",
      "Mascarpone",
      "Ají molido",
      "Pimienta"
    ]
  },
  {
    "id": "tres-quesos",
    "name": "Tres quesos",
    "image": "assets/tres-quesos.webp",
    "description": "Salsa roquefort, Reggianito, Tomate, Mozzarella, Roquefort, Pimienta negra y Aceite ahumado.",
    "regularPrice": 16500,
    "regularHalfPrice": 8500,
    "ingredients": [
      "Salsa roquefort",
      "Reggianito",
      "Tomate",
      "Mozzarella",
      "Roquefort",
      "Pimienta negra",
      "Aceite ahumado."
    ]
  },
  {
    "id": "prosciutto-e-funghi",
    "name": "Jamón y champiñones",
    "image": "assets/prosciutto-e-funghi.webp",
    "description": "Salsa de hongos, Mozzarella, Champiñones grillados, Jamón cocido, Perejil fresco, Aceite de oliva y Pimienta.",
    "regularPrice": 21000,
    "regularHalfPrice": 11000,
    "ingredients": [
      "Salsa de hongos",
      "Mozzarella",
      "Champiñones",
      "Jamón cocido",
      "Perejil",
      "Aceite oliva",
      "Pimienta"
    ]
  },
  {
    "id": "muzza",
    "name": "Muzza",
    "image": "assets/muzza.webp",
    "description": "Tomate, Mozzarella, Orégano, Pasta de aceitunas y Frutos secos, Pimienta y Aceite de oliva.",
    "regularPrice": 15500,
    "regularHalfPrice": 8000,
    "ingredients": [
      "Tomate",
      "Mozzarella",
      "Orégano",
      "Pasta de aceitunas y frutos secos",
      "Aceite de oliva",
      "Pimienta negra"
    ]
  },
  {
    "id": "fugazzeta",
    "name": "Fugazzetta",
    "image": "assets/fugazzeta.webp",
    "description": "Mozzarella, Mix cebollas, Puerro, Pasta de aceitunas y frutos secos, Pimienta, Aceite de oliva y Aceite de ajo.",
    "regularPrice": 16500,
    "regularHalfPrice": 8500,
    "ingredients": [
      "Mozzarella",
      "Mix de cebollas",
      "Puerro",
      "Pasta de aceitunas y frutos secos",
      "Aceite de ajo",
      "Aceite de oliva",
      "Pimienta"
    ]
  },
  {
    "id": "carbonara",
    "name": "Carbonara",
    "image": "assets/carbonara.webp",
    "description": "Mozzarella, Panceta ahumada, Reggianito, Aceite de oliva, Crema de yema de huevo y Pimienta.",
    "regularPrice": 17000,
    "regularHalfPrice": 9000,
    "ingredients": [
      "Mozzarella",
      "Panceta ahumada",
      "Reggianito",
      "Yema de huevo",
      "Pimienta"
    ]
  }
];

for (const pizza of pizzas) {
  pizza.price = promotionActive ? pizza.regularPrice * 0.8 : pizza.regularPrice;
  pizza.halfPrice = promotionActive ? pizza.price / 2 : pizza.regularHalfPrice;
}

function displayMenuPrice(element, pizza) {
  element.replaceChildren(pizzaPrice(pizza));
  if (!promotionActive) return;
  if (pizza.regularPrice) {
    const original = document.createElement("del");
    original.textContent = pesoFormatter.format(pizza.regularPrice);
    element.prepend(original, " ");
  }
  const badge = document.createElement("span");
  badge.className = "offer";
  badge.textContent = "20% OFF";
  element.append(" ", badge);
}

const pesoFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2
});

function pizzaThumbnail(pizza) {
  return `assets/${pizza.id}-mini.webp`;
}

function pizzaPrice(pizza, quantity = 1) {
  return Number.isFinite(pizza.price)
    ? pesoFormatter.format(pizza.price * quantity)
    : "Precio a confirmar";
}
