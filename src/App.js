import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import TiendaProductos from "./components/TiendaProductos";
import logoImg from "./img/logo.jpg";

const API_URL = "http://localhost:8080";

export default function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem("petshop_token") || ""
  );
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("petshop_user");
    return saved ? JSON.parse(saved) : null;
  });

  // Estado Login
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loadingAuth, setLoadingAuth] = useState(false);

  // Estado Usuarios & Admin UI
  const [usuarios, setUsuarios] = useState([]);
  const [mostrarFormNuevo, setMostrarFormNuevo] = useState(false);
  const [nuevoUsername, setNuevoUsername] = useState("");
  const [nuevoPassword, setNuevoPassword] = useState("");
  const [nuevoRole, setNuevoRole] = useState("USER");
  const [editId, setEditId] = useState(null);
  const [editRole, setEditRole] = useState("USER");
  const [statusMsg, setStatusMsg] = useState("");

  // Estado Tienda y Carrito (rol USER)
  const [vistaUser, setVistaUser] = useState("productos");
  const [carrito, setCarrito] = useState([]);
  const [compraConfirmada, setCompraConfirmada] = useState("");

  const authHeaders = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  async function cargarUsuarios(currentToken = token) {
    if (!currentToken) return;
    try {
      const res = await fetch(`${API_URL}/api/usuarios`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${currentToken}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setUsuarios(Array.isArray(data) ? data : []);
      }
    } catch {
      setStatusMsg("No se pudo conectar con el backend en http://localhost:8080");
    }
  }

  useEffect(() => {
    if (token) {
      cargarUsuarios(token);
    }
  }, [token]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError("");
    setLoadingAuth(true);

    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Credenciales inválidas");
        setLoadingAuth(false);
        return;
      }

      const sessionUser = { username: data.username, role: data.role };
      localStorage.setItem("petshop_token", data.token);
      localStorage.setItem("petshop_user", JSON.stringify(sessionUser));

      setToken(data.token);
      setUser(sessionUser);
      setUsername("");
      setPassword("");
      setStatusMsg("");
      setVistaUser("productos");
      setCompraConfirmada("");
    } catch {
      setLoginError("Error de conexión con el servidor (puerto 8080)");
    } finally {
      setLoadingAuth(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("petshop_token");
    localStorage.removeItem("petshop_user");
    setToken("");
    setUser(null);
    setUsuarios([]);
    setMostrarFormNuevo(false);
    setStatusMsg("");
    setCompraConfirmada("");
  }

  async function handleCrearUsuario(e) {
    e.preventDefault();
    setStatusMsg("");
    try {
      const res = await fetch(`${API_URL}/api/usuarios`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          username: nuevoUsername,
          password: nuevoPassword,
          role: nuevoRole,
        }),
      });

      if (res.status === 201 || res.ok) {
        setNuevoUsername("");
        setNuevoPassword("");
        setNuevoRole("USER");
        setMostrarFormNuevo(false);
        setStatusMsg("Usuario registrado correctamente en la base de datos.");
        cargarUsuarios();
      } else if (res.status === 403) {
        setStatusMsg("Acceso denegado: solo un Administrador puede crear usuarios.");
      } else {
        const txt = await res.text();
        setStatusMsg(txt || "Error al crear usuario.");
      }
    } catch {
      setStatusMsg("Error de conexión al registrar usuario.");
    }
  }

  async function handleActualizarRol(id) {
    setStatusMsg("");
    try {
      const res = await fetch(`${API_URL}/api/usuarios/${id}`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ role: editRole }),
      });
      if (res.ok) {
        setEditId(null);
        setStatusMsg("Rol actualizado correctamente.");
        cargarUsuarios();
      } else {
        setStatusMsg("No tienes permisos para editar usuarios.");
      }
    } catch {
      setStatusMsg("Error de conexión al actualizar.");
    }
  }

  async function handleEliminarUsuario(id) {
    setStatusMsg("");
    try {
      const res = await fetch(`${API_URL}/api/usuarios/${id}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      if (res.ok || res.status === 204) {
        setStatusMsg("Usuario eliminado correctamente.");
        cargarUsuarios();
      } else {
        setStatusMsg("No tienes permisos para eliminar usuarios.");
      }
    } catch {
      setStatusMsg("Error de conexión al eliminar.");
    }
  }

  function handleAgregarAlCarrito(producto) {
    setCompraConfirmada("");
    setCarrito((prev) => {
      const existe = prev.find((item) => item.id === producto.id);
      if (existe) {
        return prev.map((item) =>
          item.id === producto.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }
      return [...prev, { ...producto, cantidad: 1 }];
    });
  }

  function handleCambiarCantidad(id, delta) {
    setCarrito((prev) =>
      prev
        .map((item) =>
          item.id === id
            ? { ...item, cantidad: item.cantidad + delta }
            : item
        )
        .filter((item) => item.cantidad > 0)
    );
  }

  function handleQuitarItem(id) {
    setCarrito((prev) => prev.filter((item) => item.id !== id));
  }

  function handleFinalizarCompra() {
    if (carrito.length === 0) return;
    setCarrito([]);
    setCompraConfirmada(
      "¡Compra registrada con éxito! Gracias por preferir PetShop-EYC."
    );
  }

  // ==========================================
  // VISTA 1: LOGIN
  // ==========================================
  if (!token || !user) {
    return (
      <div className="d-flex flex-column min-vh-100 bg-light">
        <nav className="navbar navbar-dark bg-dark px-4 py-3 shadow-sm">
          <span className="navbar-brand fw-bold fs-4 mb-0 d-flex align-items-center gap-2">
            <img
              src={logoImg}
              alt="PetShop-EYC"
              style={{ width: 34, height: 34, objectFit: "cover", borderRadius: "50%" }}
            />
            <span className="text-warning">PetShop-EYC</span>{" "}
            <span className="text-white-50 fw-normal fs-5">| Acceso al Sistema</span>
          </span>
        </nav>

        <main className="container my-auto py-5">
          <div className="row justify-content-center">
            <div className="col-md-5">
              <div className="card shadow border-0 rounded-3">
                <div className="card-body p-4">
                  <h3 className="fw-bold mb-1">Iniciar Sesión</h3>
                  <p className="text-muted small mb-4">
                    Ingresa tus credenciales para acceder a PetShop-EYC
                  </p>

                  <form onSubmit={handleLogin}>
                    <div className="mb-3">
                      <label className="form-label fw-semibold">Usuario</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Ej: admin o user"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-semibold">Contraseña</label>
                      <input
                        type="password"
                        className="form-control"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>

                    {loginError && (
                      <div className="alert alert-danger py-2 small">{loginError}</div>
                    )}

                    <button
                      type="submit"
                      disabled={loadingAuth}
                      className="btn btn-primary w-100 fw-semibold py-2"
                    >
                      {loadingAuth ? "Verificando..." : "Ingresar"}
                    </button>
                  </form>

                  <hr className="my-3" />
                  <div className="small text-muted">
                    <div>
                      <strong>Admin:</strong> <code>admin</code> / <code>admin123</code>
                    </div>
                    <div>
                      <strong>Usuario tienda:</strong> <code>user</code> / <code>user123</code>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        <footer className="bg-dark text-white-50 text-center py-3 mt-auto">
          PetShop-EYC © 2026 - (Duoc UC)
        </footer>
      </div>
    );
  }

  const isAdmin = user.role === "ADMIN";
  const totalUnidadesCarrito = carrito.reduce(
    (acc, item) => acc + item.cantidad,
    0
  );
  const totalMontoCarrito = carrito.reduce(
    (acc, item) => acc + item.precio * item.cantidad,
    0
  );

  // ==========================================
  // VISTA 2: TIENDA PARA ROL USER
  // ==========================================
  if (!isAdmin) {
    return (
      <div className="d-flex flex-column min-vh-100 bg-light">
        <nav className="navbar navbar-dark bg-dark px-4 py-3 shadow-sm">
          <span className="navbar-brand fw-bold fs-4 mb-0 d-flex align-items-center gap-2">
            <img
              src={logoImg}
              alt="PetShop-EYC"
              style={{ width: 34, height: 34, objectFit: "cover", borderRadius: "50%" }}
            />
            <span className="text-warning">PetShop-EYC</span>{" "}
            <span className="text-white-50 fw-normal fs-5">| Tienda</span>
          </span>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setVistaUser("productos")}
              className={`btn btn-sm ${
                vistaUser === "productos" ? "btn-warning fw-semibold" : "btn-outline-light"
              }`}
            >
              Productos
            </button>
            <button
              type="button"
              onClick={() => setVistaUser("carrito")}
              className={`btn btn-sm ${
                vistaUser === "carrito" ? "btn-warning fw-semibold" : "btn-outline-light"
              }`}
            >
              Carrito ({totalUnidadesCarrito})
            </button>

            <span className="text-light small ms-2">
              <strong>{user.username}</strong>{" "}
              <span className="badge bg-primary">Usuario</span>
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-outline-danger btn-sm ms-1"
            >
              Cerrar sesión
            </button>
          </div>
        </nav>

        <main className="container my-5">
          {compraConfirmada && (
            <div className="alert alert-success alert-dismissible fade show" role="alert">
              {compraConfirmada}
              <button
                type="button"
                className="btn-close"
                onClick={() => setCompraConfirmada("")}
              ></button>
            </div>
          )}

          {vistaUser === "productos" ? (
            <TiendaProductos
              carrito={carrito}
              onAgregarAlCarrito={handleAgregarAlCarrito}
            />
          ) : (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h2 className="fw-bold mb-1">Tu Carrito de Compras</h2>
                  <p className="text-muted mb-0">
                    Revisa tus productos antes de confirmar el pedido
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setVistaUser("productos")}
                  className="btn btn-outline-primary"
                >
                  Seguir comprando
                </button>
              </div>

              {carrito.length === 0 ? (
                <div className="card border-0 shadow-sm p-4 text-center">
                  <p className="text-muted mb-3">Tu carrito está vacío.</p>
                  <div>
                    <button
                      type="button"
                      onClick={() => setVistaUser("productos")}
                      className="btn btn-primary"
                    >
                      Ir al catálogo
                    </button>
                  </div>
                </div>
              ) : (
                <div className="card border-0 shadow-sm">
                  <div className="table-responsive">
                    <table className="table align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th className="ps-4">Producto</th>
                          <th>Precio</th>
                          <th>Cantidad</th>
                          <th>Subtotal</th>
                          <th className="text-end pe-4">Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {carrito.map((item) => (
                          <tr key={item.id}>
                            <td className="ps-4 fw-semibold">{item.nombre}</td>
                            <td>${item.precio.toLocaleString("es-CL")}</td>
                            <td>
                              <div className="btn-group btn-group-sm">
                                <button
                                  type="button"
                                  className="btn btn-outline-secondary"
                                  onClick={() => handleCambiarCantidad(item.id, -1)}
                                >
                                  -
                                </button>
                                <span className="btn btn-light disabled">
                                  {item.cantidad}
                                </span>
                                <button
                                  type="button"
                                  className="btn btn-outline-secondary"
                                  onClick={() => handleCambiarCantidad(item.id, 1)}
                                >
                                  +
                                </button>
                              </div>
                            </td>
                            <td className="fw-bold">
                              ${(item.precio * item.cantidad).toLocaleString("es-CL")}
                            </td>
                            <td className="text-end pe-4">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => handleQuitarItem(item.id)}
                              >
                                Quitar
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="card-footer bg-white d-flex justify-content-between align-items-center py-3 px-4">
                    <div className="fs-5 fw-bold">
                      Total:{" "}
                      <span className="text-primary">
                        ${totalMontoCarrito.toLocaleString("es-CL")}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleFinalizarCompra}
                      className="btn btn-success fw-semibold px-4"
                    >
                      Confirmar compra
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>

        <footer className="bg-dark text-white-50 text-center py-3 mt-auto">
          PetShop-EYC © 2026 - (Duoc UC)
        </footer>
      </div>
    );
  }

  // ==========================================
  // VISTA 3: PANEL ADMIN (ROL ADMIN)
  // ==========================================
  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <nav className="navbar navbar-dark bg-dark px-4 py-3 shadow-sm">
        <span className="navbar-brand fw-bold fs-4 mb-0 d-flex align-items-center gap-2">
          <img
            src={logoImg}
            alt="PetShop-EYC"
            style={{ width: 34, height: 34, objectFit: "cover", borderRadius: "50%" }}
          />
          <span className="text-warning">PetShop-EYC</span>{" "}
          <span className="text-white-50 fw-normal fs-5">| Panel Admin</span>
        </span>

        <div className="d-flex align-items-center gap-3">
          <span className="text-light small">
            Sesión: <strong>{user.username}</strong>{" "}
            <span className="badge bg-danger">Administrador</span>
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-outline-light btn-sm"
          >
            Cerrar sesión
          </button>
        </div>
      </nav>

      <main className="container my-5">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <h1 className="fw-bold mb-1">Panel de Administración</h1>
            <p className="text-muted mb-0">
              Gestión general de PetShop-EYC - Control de usuarios y registros
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMostrarFormNuevo(!mostrarFormNuevo)}
            className="btn btn-primary fw-semibold px-4 py-2 shadow-sm"
          >
            {mostrarFormNuevo ? "Cancelar" : "+ Nuevo Usuario"}
          </button>
        </div>

        {statusMsg && (
          <div className="alert alert-info alert-dismissible fade show" role="alert">
            {statusMsg}
            <button
              type="button"
              className="btn-close"
              onClick={() => setStatusMsg("")}
            ></button>
          </div>
        )}

        {mostrarFormNuevo && (
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-header bg-primary text-white fw-semibold">
              Registrar Nuevo Usuario en el Sistema
            </div>
            <div className="card-body">
              <form onSubmit={handleCrearUsuario} className="row g-3 align-items-end">
                <div className="col-md-4">
                  <label className="form-label fw-semibold">Nombre de Usuario</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Ej: maria.gonzalez"
                    value={nuevoUsername}
                    onChange={(e) => setNuevoUsername(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold">Contraseña</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Contraseña de acceso"
                    value={nuevoPassword}
                    onChange={(e) => setNuevoPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label fw-semibold">Rol Asignado</label>
                  <select
                    className="form-select"
                    value={nuevoRole}
                    onChange={(e) => setNuevoRole(e.target.value)}
                  >
                    <option value="USER">Usuario (USER)</option>
                    <option value="ADMIN">Administrador (ADMIN)</option>
                  </select>
                </div>
                <div className="col-md-2">
                  <button
                    type="submit"
                    className="btn btn-success w-100 fw-semibold"
                  >
                    Guardar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="row g-4 mb-4">
          <div className="col-md-4">
            <div
              className="card shadow-sm border-0 h-100"
              style={{ borderLeft: "4px solid #0d6efd" }}
            >
              <div className="card-body">
                <div className="text-uppercase text-muted fw-bold small mb-2">
                  TOTAL REGISTRADOS
                </div>
                <div className="display-5 fw-bold text-primary">
                  {usuarios.length}
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div
              className="card shadow-sm border-0 h-100"
              style={{ borderLeft: "4px solid #198754" }}
            >
              <div className="card-body">
                <div className="text-uppercase text-muted fw-bold small mb-2">
                  INVENTARIO ACTIVO
                </div>
                <div className="fs-2 fw-bold text-success">45 Productos</div>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div
              className="card shadow-sm border-0 h-100"
              style={{ borderLeft: "4px solid #ffc107" }}
            >
              <div className="card-body">
                <div className="text-uppercase text-muted fw-bold small mb-2">
                  ESTADO DEL SISTEMA
                </div>
                <div className="fs-2 fw-bold text-warning">Operativo</div>
              </div>
            </div>
          </div>
        </div>

        <div className="card shadow-sm border-0">
          <div className="card-header bg-white py-3">
            <h5 className="fw-bold text-secondary mb-0">
              Listado de Usuarios del Sistema
            </h5>
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th className="ps-4">#</th>
                  <th>NOMBRE DE USUARIO</th>
                  <th>CORREO / IDENTIFICADOR</th>
                  <th>ROL ASIGNADO</th>
                  <th className="text-end pe-4">ACCIONES</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.id}>
                    <td className="ps-4 fw-bold">{u.id}</td>
                    <td className="fw-semibold">{u.username}</td>
                    <td className="text-muted">{u.username}@petshop.cl</td>
                    <td>
                      {editId === u.id ? (
                        <select
                          className="form-select form-select-sm w-auto"
                          value={editRole}
                          onChange={(e) => setEditRole(e.target.value)}
                        >
                          <option value="USER">USER</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      ) : (
                        <span
                          className={`badge px-3 py-2 ${
                            u.role === "ADMIN" ? "bg-danger" : "bg-primary"
                          }`}
                        >
                          {u.role === "ADMIN" ? "Administrador" : "Usuario"}
                        </span>
                      )}
                    </td>
                    <td className="text-end pe-4">
                      {editId === u.id ? (
                        <div className="btn-group btn-group-sm">
                          <button
                            type="button"
                            onClick={() => handleActualizarRol(u.id)}
                            className="btn btn-success"
                          >
                            Guardar
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditId(null)}
                            className="btn btn-secondary"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <div className="btn-group btn-group-sm">
                          <button
                            type="button"
                            onClick={() => {
                              setEditId(u.id);
                              setEditRole(u.role);
                            }}
                            className="btn btn-outline-primary"
                          >
                            Editar rol
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEliminarUsuario(u.id)}
                            className="btn btn-outline-danger"
                          >
                            Eliminar
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <footer className="bg-dark text-white-50 text-center py-3 mt-auto">
        PetShop-EYC © 2026 - (Duoc UC)
      </footer>
    </div>
  );
}