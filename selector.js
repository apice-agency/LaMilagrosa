"use strict";

const sabores = new Map(pizzas.map(pizza => [pizza.name, pizza]));
const grande = document.querySelector(".destacada");
const opciones = document.querySelector(".miniaturas");
const titulo = document.querySelector("h3");
const descripcion = document.querySelector(".descripcion");
const movimientoReducido = matchMedia("(prefers-reduced-motion: reduce)");

function mostrarDetalle(nombre) {
  const pizza = sabores.get(nombre);
  const soldOut = isPizzaSoldOut(pizza);
  grande.classList.toggle("is-sold-out", soldOut);
  titulo.textContent = soldOut ? `${nombre} — SOLD OUT` : nombre;
  descripcion.replaceChildren(pizza.description + " · ", pizzaPrice(pizza));
}

function animarViaje(imagen, origen, giro) {
  const destino = imagen.getBoundingClientRect();
  const dx = origen.left + origen.width / 2 - destino.left - destino.width / 2;
  const dy = origen.top + origen.height / 2 - destino.top - destino.height / 2;
  imagen.animate([
    { transform: `translate(${dx}px, ${dy}px) scale(${origen.width / destino.width}) rotate(${giro}deg)` },
    { transform: "none" }
  ], { duration: 650, easing: "cubic-bezier(.22,.7,.22,1)" });
}

function elegir(boton) {
  const entra = boton.firstElementChild;
  const sale = grande.firstElementChild;
  for (const imagen of [entra, sale]) {
    for (const animacion of imagen.getAnimations()) animacion.cancel();
  }
  const desdeMiniatura = entra.getBoundingClientRect();
  const desdeGrande = sale.getBoundingClientRect();
  entra.sizes = "(max-width: 650px) 72vw, 43vw";
  sale.sizes = "(max-width: 650px) 17vw, 10vw";
  grande.replaceChildren(entra);
  boton.replaceChildren(sale);
  boton.setAttribute("aria-label", "Elegir " + sale.alt);
  boton.title = sale.alt;
  mostrarDetalle(entra.alt);
  if (!movimientoReducido.matches) {
    animarViaje(entra, desdeMiniatura, -150);
    animarViaje(sale, desdeGrande, 150);
  }
}

const inicial = pizzas.find(pizza => pizza.id === "tres-quesos");
for (const pizza of [inicial, ...pizzas.filter(item => item !== inicial)]) {
  const nombre = pizza.name;
  const imagen = new Image();
  imagen.sizes = pizza === inicial ? "(max-width: 650px) 72vw, 43vw" : "(max-width: 650px) 17vw, 10vw";
  imagen.srcset = `${pizzaThumbnail(pizza)} 192w, ${pizza.image} 800w`;
  imagen.decoding = "async";
  imagen.src = pizza.image;
  imagen.alt = nombre;
  if (!grande.firstElementChild) {
    grande.append(imagen);
    mostrarDetalle(nombre);
    continue;
  }
  const boton = document.createElement("button");
  boton.type = "button";
  boton.title = nombre;
  boton.setAttribute("aria-label", "Elegir " + nombre);
  boton.append(imagen);
  boton.addEventListener("click", () => elegir(boton));
  opciones.append(boton);
}
