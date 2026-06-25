import React, { useState, useEffect } from "react";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5002";

const UsuariosModulo = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [modalForm, setModalForm] = useState({
    abierto: false,
    modo: "crear",
    usuarioId: null,
  });
  const [modalDetalle, setModalDetalle] = useState({
    abierto: false,
    usuario: null,
  });
  const [paginaActual, setPaginaActual] = useState(1);
  const usuariosPorPagina = 5;

  const [formData, setFormData] = useState({
    cedula: "",
    name: "",
    mail: "",
    phone: "",
    id_rol: 2,
    status: "Activo",
    password: "",
  });

  const cargarUsuarios = async () => {
    try {
      const res = await fetch(`${API_URL}/users`);
      const data = await res.json();
      setUsuarios(data);
    } catch (error) {
      console.error("Error al cargar usuarios:", error);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  useEffect(() => {
    setPaginaActual(1);
  }, [busqueda]);

  const usuariosFiltrados = usuarios.filter(
    (user) =>
      (user.name?.toLowerCase() || "").includes(busqueda.toLowerCase()) ||
      (user.mail?.toLowerCase() || "").includes(busqueda.toLowerCase()) ||
      (user.cedula || "").includes(busqueda),
  );

  const totalPaginas =
    Math.ceil(usuariosFiltrados.length / usuariosPorPagina) || 1;
  const indiceUltimoUsuario = paginaActual * usuariosPorPagina;
  const indicePrimerUsuario = indiceUltimoUsuario - usuariosPorPagina;
  const usuariosPaginados = usuariosFiltrados.slice(
    indicePrimerUsuario,
    indiceUltimoUsuario,
  );

  const abrirModalForm = (modo, usuario = null) => {
    if (modo === "editar" && usuario) {
      setFormData({
        ...usuario,
        password: "",
      });
      setModalForm({
        abierto: true,
        modo: "editar",
        usuarioId: usuario.id_user,
      });
    } else {
      setFormData({
        cedula: "",
        name: "",
        mail: "",
        phone: "",
        id_rol: 2,
        status: "Activo",
        password: "",
      });
      setModalForm({ abierto: true, modo: "crear", usuarioId: null });
    }
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    const adminsActuales = usuarios.filter(
      (u) => Number(u.id_rol) === 1 && u.id_user !== modalForm.usuarioId,
    ).length;

    if (Number(formData.id_rol) === 1 && adminsActuales >= 2) {
      alert(
        "⚠️ Límite alcanzado: El sistema solo permite un máximo de 2 Administradores.",
      );
      return;
    }

    try {
      const { password, ...datosAEnviar } = formData;

      if (modalForm.modo === "crear") {
        const proximoId =
          usuarios.length > 0
            ? Math.max(...usuarios.map((u) => u.id_user || u.id)) + 1
            : 1;

        const nuevoUsuario = {
          id: proximoId,
          id_user: proximoId,
          ...datosAEnviar,
          id_rol: Number(formData.id_rol),
          password_hash: password
            ? `$2b$12$simulado_${btoa(password).substring(0, 10)}...`
            : "$2b$12$eImiTxKlqd764...",
        };

        const res = await fetch(`${API_URL}/users`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(nuevoUsuario),
        });
        if (res.ok) cargarUsuarios();
      } else {
        const usuarioOriginal = usuarios.find(
          (u) => u.id_user === modalForm.usuarioId,
        );

        const usuarioEditado = {
          ...datosAEnviar,
          id_rol: Number(formData.id_rol),
          password_hash: password
            ? `$2b$12$simulado_${btoa(password).substring(0, 10)}...`
            : usuarioOriginal?.password_hash || "$2b$12$eImiTxKlqd764...",
        };

        const res = await fetch(`${API_URL}/users/${modalForm.usuarioId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(usuarioEditado),
        });
        if (res.ok) cargarUsuarios();
      }
      setModalForm({ abierto: false, modo: "crear", usuarioId: null });
    } catch (error) {
      alert("Error al conectar con el servidor.");
    }
  };

  const handleEliminar = async (id, id_rol) => {
    if (Number(id_rol) === 1) return;
    if (confirm("¿Estás seguro de que deseas eliminar este usuario?")) {
      try {
        const res = await fetch(`${API_URL}/users/${id}`, { method: "DELETE" });
        if (res.ok) {
          cargarUsuarios();
          if (usuariosPaginados.length === 1 && paginaActual > 1) {
            setPaginaActual(paginaActual - 1);
          }
        }
      } catch (error) {
        alert("No se pudo eliminar el usuario.");
      }
    }
  };

  const getRolColor = (rol) => {
    return Number(rol) === 1 ? "#2eb85c" : "#321fdb";
  };

  const getRolName = (rol) => {
    return Number(rol) === 1 ? "Administrador" : "Empleado";
  };

  const getStatusColor = (status) => {
    return status === "Activo" ? "#2eb85c" : "#e55353";
  };

  return (
    <div style={styles.cardContainer}>
      {/* Card Header - NEGRO */}
      <div style={styles.cardHeader}>
        <div style={styles.headerLeft}>
          <span style={styles.cardTitle}>👥 Gestión de Usuarios</span>
          <span style={styles.userCount}>{usuarios.length} usuarios</span>
        </div>
        <button
          style={styles.btnAgregar}
          onClick={() => abrirModalForm("crear")}
        >
          <span style={styles.btnIcon}>+</span>
          Nuevo Usuario
        </button>
      </div>

      <div style={styles.cardBody}>
        {/* Buscador mejorado */}
        <div style={styles.searchContainer}>
          <div style={styles.searchWrapper}>
            <svg
              style={styles.searchSvg}
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#6c757d"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Buscar por cédula, nombre o correo..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              style={styles.searchInput}
            />
            {busqueda && (
              <button
                style={styles.clearSearch}
                onClick={() => setBusqueda("")}
              >
                ×
              </button>
            )}
          </div>
          <div style={styles.resultCount}>
            {usuariosFiltrados.length} resultado
            {usuariosFiltrados.length !== 1 ? "s" : ""}
          </div>
        </div>

        {/* Tabla mejorada - HEADER NEGRO */}
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thRow}>
                <th style={{ ...styles.th, width: "30px" }}>#</th>
                <th style={styles.th}>USUARIO</th>
                <th style={styles.th}>ROL</th>
                <th style={styles.th}>CORREO</th>
                <th style={styles.th}>ESTADO</th>
                <th
                  style={{ ...styles.th, textAlign: "center", width: "130px" }}
                >
                  ACCIONES
                </th>
              </tr>
            </thead>
            <tbody>
              {usuariosPaginados.map((user, index) => (
                <tr key={user.id_user || user.id} style={styles.tr}>
                  <td style={styles.tdIndex}>
                    {index + 1 + (paginaActual - 1) * usuariosPorPagina}
                  </td>
                  <td style={styles.tdName}>
                    <div style={styles.userCell}>
                      <div style={styles.userAvatar}>
                        {user.name?.charAt(0).toUpperCase() || "U"}
                      </div>
                      <div>
                        <div style={styles.userFullName}>{user.name}</div>
                        <div style={styles.userCedula}>{user.cedula}</div>
                      </div>
                    </div>
                  </td>
                  <td style={styles.td}>
                    <span
                      style={{
                        ...styles.roleBadge,
                        backgroundColor: getRolColor(user.id_rol),
                      }}
                    >
                      {getRolName(user.id_rol)}
                    </span>
                  </td>
                  <td style={styles.tdEmail}>
                    <div style={styles.emailText}>{user.mail}</div>
                    {user.phone && (
                      <div style={styles.phoneText}>{user.phone}</div>
                    )}
                  </td>
                  <td style={styles.td}>
                    <span
                      style={{
                        ...styles.statusBadge,
                        backgroundColor: getStatusColor(
                          user.status || "Activo",
                        ),
                      }}
                    >
                      <span style={styles.statusDot}></span>
                      {user.status || "Activo"}
                    </span>
                  </td>
                  <td style={styles.tdActions}>
                    <button
                      style={{ ...styles.btnAction, ...styles.btnView }}
                      onClick={() =>
                        setModalDetalle({ abierto: true, usuario: user })
                      }
                      title="Ver detalles"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    </button>
                    <button
                      style={{ ...styles.btnAction, ...styles.btnEdit }}
                      onClick={() => abrirModalForm("editar", user)}
                      title="Editar"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                      </svg>
                    </button>
                    <button
                      style={{
                        ...styles.btnAction,
                        ...styles.btnDelete,
                        ...(Number(user.id_rol) === 1 && styles.btnDisabled),
                      }}
                      onClick={() =>
                        handleEliminar(user.id_user || user.id, user.id_rol)
                      }
                      disabled={Number(user.id_rol) === 1}
                      title={
                        Number(user.id_rol) === 1
                          ? "No se puede eliminar un administrador"
                          : "Eliminar"
                      }
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
              {usuariosFiltrados.length === 0 && (
                <tr>
                  <td colSpan="6" style={styles.noResults}>
                    <div style={styles.noResultsContent}>
                      <span style={styles.noResultsIcon}>🔍</span>
                      <p style={styles.noResultsText}>
                        No se encontraron usuarios
                      </p>
                      <span style={styles.noResultsSub}>
                        Prueba con otros términos de búsqueda
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación mejorada */}
        <div style={styles.paginationContainer}>
          <div style={styles.paginationInfo}>
            Mostrando{" "}
            <strong>
              {usuariosFiltrados.length > 0 ? indicePrimerUsuario + 1 : 0}
            </strong>{" "}
            -{" "}
            <strong>
              {Math.min(indiceUltimoUsuario, usuariosFiltrados.length)}
            </strong>{" "}
            de <strong>{usuariosFiltrados.length}</strong> usuarios
          </div>
          <div style={styles.pagination}>
            <button
              style={{
                ...styles.pageBtn,
                ...(paginaActual === 1 && styles.pageBtnDisabled),
              }}
              disabled={paginaActual === 1}
              onClick={() => setPaginaActual(paginaActual - 1)}
            >
              Anterior
            </button>

            {Array.from({ length: totalPaginas }, (_, i) => i + 1).map(
              (num) => (
                <button
                  key={num}
                  style={{
                    ...styles.pageBtn,
                    ...(paginaActual === num && styles.pageActive),
                  }}
                  onClick={() => setPaginaActual(num)}
                >
                  {num}
                </button>
              ),
            )}

            <button
              style={{
                ...styles.pageBtn,
                ...(paginaActual === totalPaginas && styles.pageBtnDisabled),
              }}
              disabled={paginaActual === totalPaginas}
              onClick={() => setPaginaActual(paginaActual + 1)}
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>

      {/* MODAL FORMULARIO - HEADER NEGRO */}
      {modalForm.abierto && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>
                {modalForm.modo === "crear"
                  ? "Crear Usuario"
                  : "Editar Usuario"}
              </h3>
              <button
                style={styles.closeBtn}
                onClick={() =>
                  setModalForm({
                    abierto: false,
                    modo: "crear",
                    usuarioId: null,
                  })
                }
              >
                ×
              </button>
            </div>
            <form onSubmit={handleGuardar} style={styles.form}>
              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Cédula</label>
                  <input
                    type="text"
                    required
                    style={{
                      ...styles.input,
                      ...(modalForm.modo === "editar" && styles.inputDisabled),
                    }}
                    value={formData.cedula || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, cedula: e.target.value })
                    }
                    placeholder="V-12345678"
                    disabled={modalForm.modo === "editar"}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Nombre Completo</label>
                  <input
                    type="text"
                    required
                    style={styles.input}
                    value={formData.name || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Nombre y Apellido"
                  />
                </div>
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Correo Electrónico</label>
                  <input
                    type="email"
                    required
                    style={styles.input}
                    value={formData.mail || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, mail: e.target.value })
                    }
                    placeholder="correo@empresa.com"
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Teléfono</label>
                  <input
                    type="text"
                    style={styles.input}
                    value={formData.phone || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="+58 414-1234567"
                  />
                </div>
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Contraseña</label>
                  <input
                    type="password"
                    required={modalForm.modo === "crear"}
                    style={{
                      ...styles.input,
                      ...(modalForm.modo === "editar" && styles.inputDisabled),
                    }}
                    value={formData.password || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    placeholder={
                      modalForm.modo === "crear"
                        ? "Asigna una contraseña"
                        : ""
                    }
                    disabled={modalForm.modo === "editar"}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Rol</label>
                  <select
                    style={styles.select}
                    value={formData.id_rol}
                    onChange={(e) =>
                      setFormData({ ...formData, id_rol: e.target.value })
                    }
                  >
                    <option value={1}>Administrador</option>
                    <option value={2}>Empleado</option>
                  </select>
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Estado</label>
                <select
                  style={styles.select}
                  value={formData.status || "Activo"}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value })
                  }
                >
                  <option value="Activo">Activo</option>
                  <option value="Inactivo">Inactivo</option>
                </select>
              </div>

              <div style={styles.modalFooter}>
                <button
                  type="button"
                  style={styles.btnFormCancel}
                  onClick={() =>
                    setModalForm({
                      abierto: false,
                      modo: "crear",
                      usuarioId: null,
                    })
                  }
                >
                  Cancelar
                </button>
                <button type="submit" style={styles.btnFormSubmit}>
                  {modalForm.modo === "crear" ? "Crear Usuario" : "Actualizar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DETALLES - HEADER NEGRO */}
      {modalDetalle.abierto && modalDetalle.usuario && (
        <div style={styles.modalOverlay}>
          <div style={{ ...styles.modalContent, maxWidth: "450px" }}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>Detalles del Usuario</h3>
              <button
                style={styles.closeBtn}
                onClick={() =>
                  setModalDetalle({ abierto: false, usuario: null })
                }
              >
                ×
              </button>
            </div>
            <div style={styles.detailCard}>
              <div style={styles.detailHeader}>
                <div style={styles.detailAvatar}>
                  {modalDetalle.usuario.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div>
                  <div style={styles.detailUserName}>
                    {modalDetalle.usuario.name}
                  </div>
                  <span
                    style={{
                      ...styles.statusBadge,
                      backgroundColor: getStatusColor(
                        modalDetalle.usuario.status || "Activo",
                      ),
                      fontSize: "11px",
                    }}
                  >
                    <span style={styles.statusDot}></span>
                    {modalDetalle.usuario.status || "Activo"}
                  </span>
                </div>
              </div>
              <div style={styles.detailInfo}>
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>Cédula</span>
                  <span style={styles.detailValue}>
                    {modalDetalle.usuario.cedula || "No registrada"}
                  </span>
                </div>
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>Correo</span>
                  <span style={styles.detailValue}>
                    {modalDetalle.usuario.mail}
                  </span>
                </div>
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>Teléfono</span>
                  <span style={styles.detailValue}>
                    {modalDetalle.usuario.phone || "No registrado"}
                  </span>
                </div>
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>Rol</span>
                  <span
                    style={{
                      ...styles.roleBadge,
                      backgroundColor: getRolColor(modalDetalle.usuario.id_rol),
                      fontSize: "12px",
                    }}
                  >
                    {getRolName(modalDetalle.usuario.id_rol)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Estilos profesionales - HEADERS EN NEGRO
const styles = {
  cardContainer: {
    backgroundColor: "#ffffff",
    borderRadius: "12px",
    border: "1px solid #e9ecef",
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
    margin: "24px",
    overflow: "hidden",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 24px",
    backgroundColor: "#1a1a2e",
    borderBottom: "1px solid #2d2d44",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  cardTitle: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#ffffff",
    letterSpacing: "-0.3px",
  },
  userCount: {
    fontSize: "13px",
    color: "#a8a8b8",
    backgroundColor: "rgba(255,255,255,0.1)",
    padding: "4px 12px",
    borderRadius: "20px",
    fontWeight: "500",
  },
  btnAgregar: {
    backgroundColor: "#0d6efd",
    color: "#ffffff",
    border: "none",
    padding: "8px 20px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
    transition: "all 0.2s",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  btnIcon: {
    fontSize: "18px",
    lineHeight: "1",
  },
  cardBody: {
    padding: "24px",
  },
  searchContainer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
    gap: "16px",
    flexWrap: "wrap",
  },
  searchWrapper: {
    flex: 1,
    position: "relative",
    minWidth: "250px",
  },
  searchSvg: {
    position: "absolute",
    left: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    pointerEvents: "none",
  },
  searchInput: {
    width: "100%",
    padding: "10px 40px 10px 40px",
    borderRadius: "8px",
    border: "1px solid #dee2e6",
    fontSize: "14px",
    outline: "none",
    transition: "border-color 0.2s",
    backgroundColor: "#fff",
  },
  clearSearch: {
    position: "absolute",
    right: "10px",
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    fontSize: "20px",
    cursor: "pointer",
    color: "#6c757d",
    padding: "0 4px",
  },
  resultCount: {
    fontSize: "14px",
    color: "#6c757d",
    whiteSpace: "nowrap",
  },
  tableWrapper: {
    overflowX: "auto",
    borderRadius: "8px",
    border: "1px solid #e9ecef",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "14px",
  },
  thRow: {
    backgroundColor: "#1a1a2e",
    borderBottom: "2px solid #2d2d44",
  },
  th: {
    padding: "12px 16px",
    textAlign: "left",
    fontWeight: "700",
    color: "#ffffff",
    fontSize: "12px",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  tr: {
    borderBottom: "1px solid #f1f3f5",
    transition: "background 0.15s",
  },
  tdIndex: {
    padding: "12px 16px",
    color: "#6c757d",
    textAlign: "center",
    fontSize: "13px",
  },
  tdName: {
    padding: "12px 16px",
  },
  userCell: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  userAvatar: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    backgroundColor: "#0d6efd",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "600",
    fontSize: "15px",
    flexShrink: 0,
  },
  userFullName: {
    fontWeight: "600",
    color: "#212529",
  },
  userCedula: {
    fontSize: "12px",
    color: "#6c757d",
  },
  tdEmail: {
    padding: "12px 16px",
  },
  emailText: {
    color: "#212529",
  },
  phoneText: {
    fontSize: "12px",
    color: "#6c757d",
    marginTop: "2px",
  },
  td: {
    padding: "12px 16px",
  },
  tdActions: {
    padding: "12px 16px",
    textAlign: "center",
    display: "flex",
    gap: "4px",
    justifyContent: "center",
  },
  roleBadge: {
    color: "#ffffff",
    padding: "4px 12px",
    borderRadius: "4px",
    fontSize: "12px",
    fontWeight: "600",
    display: "inline-block",
    letterSpacing: "0.3px",
  },
  statusBadge: {
    color: "#ffffff",
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    letterSpacing: "0.3px",
  },
  statusDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    backgroundColor: "#ffffff",
    display: "inline-block",
  },
  btnAction: {
    border: "none",
    borderRadius: "6px",
    width: "32px",
    height: "32px",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.2s",
  },
  btnView: {
    backgroundColor: "#e9ecef",
    color: "#495057",
  },
  btnEdit: {
    backgroundColor: "#fff3cd",
    color: "#856404",
  },
  btnDelete: {
    backgroundColor: "#f8d7da",
    color: "#721c24",
  },
  btnDisabled: {
    opacity: 0.4,
    cursor: "not-allowed",
  },
  noResults: {
    padding: "48px 20px",
    textAlign: "center",
  },
  noResultsContent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "4px",
  },
  noResultsIcon: {
    fontSize: "40px",
    marginBottom: "8px",
  },
  noResultsText: {
    margin: 0,
    color: "#6c757d",
    fontSize: "15px",
  },
  noResultsSub: {
    fontSize: "13px",
    color: "#adb5bd",
  },
  paginationContainer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "24px",
    paddingTop: "16px",
    borderTop: "1px solid #e9ecef",
    flexWrap: "wrap",
    gap: "12px",
  },
  paginationInfo: {
    fontSize: "14px",
    color: "#6c757d",
  },
  pagination: {
    display: "flex",
    gap: "4px",
  },
  pageBtn: {
    backgroundColor: "#fff",
    border: "1px solid #dee2e6",
    padding: "6px 14px",
    borderRadius: "4px",
    fontSize: "14px",
    color: "#0d6efd",
    cursor: "pointer",
    fontWeight: "500",
    transition: "all 0.2s",
  },
  pageBtnDisabled: {
    color: "#6c757d",
    cursor: "not-allowed",
    opacity: 0.6,
  },
  pageActive: {
    backgroundColor: "#0d6efd",
    color: "#ffffff",
    borderColor: "#0d6efd",
  },
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1050,
    padding: "20px",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: "12px",
    width: "100%",
    maxWidth: "560px",
    maxHeight: "90vh",
    overflow: "auto",
    boxShadow: "0 10px 40px rgba(0,0,0,0.15)",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 24px",
    backgroundColor: "#1a1a2e",
    borderBottom: "1px solid #2d2d44",
    borderTopLeftRadius: "12px",
    borderTopRightRadius: "12px",
  },
  modalTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: "700",
    color: "#ffffff",
  },
  closeBtn: {
    background: "none",
    border: "none",
    fontSize: "28px",
    cursor: "pointer",
    color: "#ffffff",
    padding: "0 4px",
    lineHeight: "1",
    opacity: 0.7,
  },
  form: {
    padding: "24px",
  },
  formRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
    marginBottom: "16px",
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#495057",
  },
  input: {
    padding: "8px 12px",
    borderRadius: "6px",
    border: "1px solid #dee2e6",
    fontSize: "14px",
    outline: "none",
    transition: "border-color 0.2s",
    backgroundColor: "#ffffff",
  },
  inputDisabled: {
    backgroundColor: "#e9ecef",
    cursor: "not-allowed",
    opacity: 0.7,
  },
  select: {
    padding: "8px 12px",
    borderRadius: "6px",
    border: "1px solid #dee2e6",
    fontSize: "14px",
    backgroundColor: "#fff",
    outline: "none",
    transition: "border-color 0.2s",
  },
  modalFooter: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    marginTop: "24px",
    paddingTop: "16px",
    borderTop: "1px solid #e9ecef",
  },
  btnFormCancel: {
    padding: "8px 20px",
    borderRadius: "6px",
    border: "1px solid #dee2e6",
    backgroundColor: "#fff",
    color: "#495057",
    cursor: "pointer",
    fontWeight: "500",
    fontSize: "14px",
    transition: "all 0.2s",
  },
  btnFormSubmit: {
    padding: "8px 20px",
    borderRadius: "6px",
    border: "none",
    backgroundColor: "#0d6efd",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "500",
    fontSize: "14px",
    transition: "all 0.2s",
  },
  detailCard: {
    padding: "24px",
  },
  detailHeader: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    paddingBottom: "20px",
    borderBottom: "1px solid #e9ecef",
    marginBottom: "20px",
  },
  detailAvatar: {
    width: "56px",
    height: "56px",
    borderRadius: "50%",
    backgroundColor: "#0d6efd",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
    fontWeight: "600",
    flexShrink: 0,
  },
  detailUserName: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#212529",
  },
  detailInfo: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  detailRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px 0",
    borderBottom: "1px solid #f1f3f5",
  },
  detailLabel: {
    color: "#6c757d",
    fontSize: "14px",
  },
  detailValue: {
    fontWeight: "600",
    color: "#212529",
    fontSize: "14px",
  },
};

// Agregar estilos de hover
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  .btn-action:hover {
    transform: scale(1.05);
  }
  .btn-action:active {
    transform: scale(0.95);
  }
  input:focus, select:focus {
    border-color: #0d6efd !important;
    box-shadow: 0 0 0 3px rgba(13, 110, 253, 0.1);
  }
  tr:hover {
    background-color: #f8f9fa;
  }
  .btn-agregar:hover {
    background-color: #0b5ed7;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(13, 110, 253, 0.3);
  }
  .btn-form-submit:hover {
    background-color: #0b5ed7;
    transform: translateY(-1px);
  }
  .close-btn:hover {
    opacity: 1 !important;
  }
`;
document.head.appendChild(styleSheet);

export default UsuariosModulo;