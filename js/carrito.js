const PRODUCTOS = {
  beisbolera: [
    { id: "bb-1", nombre: "Gorra LA Dodgers", precio: 200000, foto: "img/beisbolera2.jpg" },
    { id: "bb-2", nombre: "Clasica negra", precio: 80000, foto: "img/beisbolera.jpg" },
    { id: "bb-3", nombre: "Clasica beige", precio: 95000, foto: "img/beisbolerayk.jpg" },
  ],
  planas: [
    { id: "pl-1", nombre: "Los Angeles", precio: 170000, foto: "img/plana.png" },
    { id: "pl-2", nombre: "Lakers", precio: 159000, foto: "img/lakers.png" },
    { id: "pl-3", nombre: "Yankees", precio: 199900, foto: "img/plana2.png" },
  ],
  camioneras: [
    { id: "ca-1", nombre: "North Face", precio: 89900, foto: "img/north.png" },
    { id: "ca-2", nombre: "Bear Truck", precio: 149900, foto: "img/bear.png" },
    { id: "ca-3", nombre: "New Era basica", precio: 129900, foto: "img/newera.png" },
  ],
  cerrada: [
    { id: "ce-1", nombre: "Cavaliers", precio: 150000, foto: "img/cavaliers.png" },
    { id: "ce-2", nombre: "San Diego", precio: 199900, foto: "img/cafe.png" },
    { id: "ce-3", nombre: "Toronto", precio: 249900, foto: "img/azul.png" },
  ],
};

const CLAVE_CARRITO = "gorras_carrito";
let carrito = {};

function obtener(id) {
  return document.getElementById(id);
}

function guardarCarrito() {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
}

function cargarCarrito() {
  try {
    carrito = JSON.parse(localStorage.getItem(CLAVE_CARRITO) || "{}");
  } catch {
    carrito = {};
  }
}

function formatoPesos(valor) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(valor);
}

function escapar(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

function buscarFoto(idProducto) {
  for (const categoria in PRODUCTOS) {
    const producto = PRODUCTOS[categoria].find((item) => item.id === idProducto);
    if (producto) return producto.foto;
  }
  return "";
}

function totalUnidades() {
  return Object.values(carrito).reduce((total, item) => total + item.cantidad, 0);
}

function subtotal() {
  return Object.values(carrito).reduce((total, item) => total + item.precio * item.cantidad, 0);
}

function mostrarTienda() {
  document.querySelectorAll("[data-categoria]").forEach((panel) => {
    const categoria = panel.dataset.categoria;
    const productos = PRODUCTOS[categoria] || [];
    panel.innerHTML =
      '<div class="grilla">' +
      productos
        .map(
          (producto) => `
            <article class="tarjeta">
              <div class="tarjeta-foto"><img src="${escapar(producto.foto)}" alt="${escapar(producto.nombre)}" loading="lazy"></div>
              <div class="tarjeta-cuerpo">
                <h3>${escapar(producto.nombre)}</h3>
                <p class="tipo">${escapar(categoria)}</p>
                <p class="precio">${formatoPesos(producto.precio)}</p>
                <button
                  type="button"
                  class="btn-anadir"
                  data-id="${escapar(producto.id)}"
                  data-nombre="${escapar(producto.nombre)}"
                  data-precio="${producto.precio}"
                  data-foto="${escapar(producto.foto)}"
                >Anadir al carrito</button>
              </div>
            </article>`
        )
        .join("") +
      "</div>";
  });
}

function activarPestanas() {
  const contenedor = document.querySelector(".pestanas");
  if (!contenedor) return;

  contenedor.addEventListener("click", (evento) => {
    const boton = evento.target.closest(".btn-pestana");
    if (!boton) return;
    const destino = boton.getAttribute("aria-controls");

    document.querySelectorAll(".btn-pestana").forEach((item) => {
      const activa = item === boton;
      item.classList.toggle("activa", activa);
      item.setAttribute("aria-selected", activa ? "true" : "false");
    });

    document.querySelectorAll(".panel").forEach((panel) => {
      const activo = panel.id === destino;
      panel.classList.toggle("activo", activo);
      panel.hidden = !activo;
    });
  });
}

function actualizarCantidadVisible() {
  const badge = obtener("cantidadCarrito");
  const titulo = obtener("cantidadTitulo");
  if (badge) badge.textContent = totalUnidades();
  if (titulo) titulo.textContent = totalUnidades();
}

function mostrarCarrito() {
  const lista = obtener("listaCarrito");
  const vacio = obtener("carritoVacio");
  const conProductos = obtener("carritoConProductos");
  if (!lista || !vacio || !conProductos) return;

  const productos = Object.values(carrito);
  obtener("txtSubtotal").textContent = formatoPesos(subtotal());
  obtener("txtTotal").textContent = formatoPesos(subtotal());

  if (!productos.length) {
    vacio.classList.remove("oculto");
    conProductos.classList.add("oculto");
    lista.innerHTML = "";
    return;
  }

  vacio.classList.add("oculto");
  conProductos.classList.remove("oculto");
  lista.innerHTML = productos
    .map((item) => {
      const foto = item.foto || buscarFoto(item.id);
      return `
        <li class="linea">
          <div class="linea-arriba">
            <div class="linea-miniatura"><img src="${escapar(foto)}" alt="${escapar(item.nombre)}" loading="lazy"></div>
            <div class="linea-datos">
              <h2 class="linea-titulo">${escapar(item.nombre)}</h2>
              <p class="texto-suave">${formatoPesos(item.precio)} c/u</p>
            </div>
            <button type="button" class="btn-quitar" data-id="${escapar(item.id)}">×</button>
          </div>
          <div class="linea-abajo">
            <div class="cantidad">
              <button type="button" class="btn-menos" data-id="${escapar(item.id)}">−</button>
              <input class="input-cantidad" type="number" min="1" value="${item.cantidad}" data-id="${escapar(item.id)}">
              <button type="button" class="btn-mas" data-id="${escapar(item.id)}">+</button>
            </div>
            <strong>${formatoPesos(item.precio * item.cantidad)}</strong>
          </div>
        </li>`;
    })
    .join("");
}

function refrescarPantalla() {
  guardarCarrito();
  actualizarCantidadVisible();
  mostrarCarrito();
}

function anadirProducto(id, nombre, precio, foto) {
  if (carrito[id]) carrito[id].cantidad += 1;
  else carrito[id] = { id, nombre, precio, cantidad: 1, foto };
  refrescarPantalla();
}

function cambiarCantidad(id, cantidad) {
  if (!carrito[id]) return;
  const numero = parseInt(cantidad, 10);
  if (isNaN(numero) || numero < 1) delete carrito[id];
  else carrito[id].cantidad = numero;
  refrescarPantalla();
}

function quitarProducto(id) {
  delete carrito[id];
  refrescarPantalla();
}

document.addEventListener("DOMContentLoaded", () => {
  cargarCarrito();
  actualizarCantidadVisible();

  if (document.body.dataset.page === "tienda") {
    mostrarTienda();
    activarPestanas();

    const btnMenu = obtener("btnMenu");
    const menu = obtener("navMain");
    if (btnMenu && menu) {
      btnMenu.addEventListener("click", () => {
        const abierto = menu.classList.toggle("abierto");
        btnMenu.setAttribute("aria-expanded", abierto ? "true" : "false");
      });
    }
  }

  if (document.body.dataset.page === "carrito") {
    mostrarCarrito();
    obtener("btnVaciar")?.addEventListener("click", () => {
      if (Object.keys(carrito).length && confirm("Vaciar todo el carrito?")) {
        carrito = {};
        refrescarPantalla();
      }
    });
  }

  window.addEventListener("storage", (evento) => {
    if (evento.key !== CLAVE_CARRITO) return;
    cargarCarrito();
    actualizarCantidadVisible();
    mostrarCarrito();
  });

  document.body.addEventListener("click", (evento) => {
    const el = evento.target;
    if (!(el instanceof HTMLElement)) return;

    if (el.classList.contains("btn-anadir")) {
      anadirProducto(el.dataset.id, el.dataset.nombre, parseFloat(el.dataset.precio || "0"), el.dataset.foto || "");
    } else if (el.classList.contains("btn-quitar") && el.dataset.id) {
      quitarProducto(el.dataset.id);
    } else if (el.classList.contains("btn-menos") && el.dataset.id && carrito[el.dataset.id]) {
      cambiarCantidad(el.dataset.id, carrito[el.dataset.id].cantidad - 1);
    } else if (el.classList.contains("btn-mas") && el.dataset.id && carrito[el.dataset.id]) {
      cambiarCantidad(el.dataset.id, carrito[el.dataset.id].cantidad + 1);
    }
  });

  document.body.addEventListener("change", (evento) => {
    const el = evento.target;
    if (el instanceof HTMLInputElement && el.classList.contains("input-cantidad") && el.dataset.id) {
      cambiarCantidad(el.dataset.id, el.value);
    }
  });
});
