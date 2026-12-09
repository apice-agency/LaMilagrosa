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
const pizzas = [
  {
    "id": "cantimpalo-picante",
    "name": "Cantimpalo",
    "image": "assets/cantimpalo-picante.webp",
    "description": "Salsa de pimientos asados, Mozzarella, Cantimpalo, Mascarpone, Ají molido y Pimienta.",
    "price": 18000,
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
    "price": 16500,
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
    "price": 21000,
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
    "price": 15500,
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
    "price": 16500,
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
    "price": 17000,
    "ingredients": [
      "Mozzarella",
      "Panceta ahumada",
      "Reggianito",
      "Yema de huevo",
      "Pimienta"
    ]
  }
];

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
