import React, { useState } from "react";
import alimentoImg from "../img/alimento.jpg";
import alimentosImg from "../img/alimentos.jpg";
import accesoriosImg from "../img/accesorios.jpg";
import juguetesImg from "../img/juguetes.jpg";
import pelotaImg from "../img/pelota.jpg";

const PRODUCTOS_INICIALES = [
  {
    id: 1,
    nombre: "Alimento Premium Perro Adulto 15kg",
    categoria: "Alimento",
    precio: 34990,
    imagen: alimentoImg,
    descripcion: "Nutrición balanceada con proteínas de calidad para perros adultos.",
  },
  {
    id: 2,
    nombre: "Pack Alimento Seco y Snacks Mascotas",
    categoria: "Alimento",
    precio: 18990,
    imagen: alimentosImg,
    descripcion: "Combinación ideal para el día a día de tu mascota.",
  },
  {
    id: 3,
    nombre: "Set Accesorios Paseo y Collar",
    categoria: "Accesorios",
    precio: 12990,
    imagen: accesoriosImg,
    descripcion: "Resistente, cómodo y pensado para paseos seguros.",
  },
  {
    id: 4,
    nombre: "Pack Juguetes Interactivos",
    categoria: "Juguetes",
    precio: 9990,
    imagen: juguetesImg,
    descripcion: "Estimula el juego y reduce el aburrimiento en casa.",
  },
  {
    id: 5,
    nombre: "Pelota Resistente para Mascotas",
    categoria: "Juguetes",
    precio: 5490,
    imagen: pelotaImg,
    descripcion: "Ideal para juegos de buscar y ejercicio diario.",
  },
];

export default function TiendaProductos({ onAgregarAlCarrito, carrito = [] }) {
  const [categoriaActiva, setCategoriaActiva] = useState("Todos");
  const [agregadoId, setAgregadoId] = useState(null);

  const categorias = ["Todos", "Alimento", "Accesorios", "Juguetes"];

  const productosFiltrados =
    categoriaActiva === "Todos"
      ? PRODUCTOS_INICIALES
      : PRODUCTOS_INICIALES.filter((p) => p.categoria === categoriaActiva);

  function obtenerCantidadEnCarrito(id) {
    const item = carrito.find((prod) => prod.id === id);
    return item ? item.cantidad : 0;
  }

  function handleAgregar(producto) {
    if (onAgregarAlCarrito) {
      onAgregarAlCarrito(producto);
    }
    setAgregadoId(producto.id);
    setTimeout(() => setAgregadoId(null), 1000);
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Catálogo de Productos</h2>
          <p className="text-muted mb-0">
            Explora alimento, accesorios y juguetes para tu mascota
          </p>
        </div>

        <div className="btn-group flex-wrap" role="group" aria-label="Filtro por categoría">
          {categorias.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoriaActiva(cat)}
              className={`btn ${
                categoriaActiva === cat ? "btn-primary" : "btn-outline-primary"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="row g-4">
        {productosFiltrados.map((prod) => {
          const cantidadActual = obtenerCantidadEnCarrito(prod.id);
          const recienAgregado = agregadoId === prod.id;

          return (
            <div className="col-sm-6 col-lg-4" key={prod.id}>
              <div className="card h-100 shadow-sm border-0">
                <img
                  src={prod.imagen}
                  alt={prod.nombre}
                  className="card-img-top"
                  style={{ height: "200px", objectFit: "cover" }}
                />
                <div className="card-body d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="badge bg-secondary">{prod.categoria}</span>
                    {cantidadActual > 0 && (
                      <span className="badge bg-success">
                        En carrito: {cantidadActual}
                      </span>
                    )}
                  </div>

                  <h5 className="card-title fw-bold">{prod.nombre}</h5>
                  <p className="card-text text-muted small flex-grow-1">
                    {prod.descripcion}
                  </p>

                  <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
                    <span className="fs-5 fw-bold text-primary">
                      ${prod.precio.toLocaleString("es-CL")}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleAgregar(prod)}
                      className={`btn btn-sm fw-semibold ${
                        recienAgregado ? "btn-success" : "btn-primary"
                      }`}
                    >
                      {recienAgregado ? "¡Agregado!" : "+ Agregar al carrito"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}