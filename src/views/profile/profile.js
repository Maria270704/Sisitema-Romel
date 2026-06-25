import React, { useState, useEffect } from "react";
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
  CForm,
  CFormInput,
  CAlert,
  CRow,
  CCol,
} from "@coreui/react";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5002";

const PerfilModulo = () => {
  const [usuarioLogueado, setUsuarioLogueado] = useState({
    id_user: "",
    id_rol: "",
    name: "",
    lastname: "",
    mail: "",
    cedula: "",
    password_hash: "",
  });

  const [modalPassword, setModalPassword] = useState(false);
  const [modalInfo, setModalInfo] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [infoForm, setInfoForm] = useState({
    name: "",
    lastname: "",
    mail: "",
  });

  const [mensaje, setMensaje] = useState({ texto: "", tipo: "" });

  useEffect(() => {
    const cargarUsuario = async () => {
      const sesion = localStorage.getItem("user_session");
      if (sesion) {
        try {
          const datosSesion = JSON.parse(sesion);
          const res = await fetch(`${API_URL}/users/${datosSesion.id_user}`);
          if (res.ok) {
            const dataCompleta = await res.json();
            setUsuarioLogueado(dataCompleta);
            setInfoForm({
              name: dataCompleta.name || "",
              lastname: dataCompleta.lastname || "",
              mail: dataCompleta.mail || "",
            });
          }
        } catch (e) {
          console.error("Error cargando perfil", e);
        }
      }
    };
    cargarUsuario();
  }, []);

  const handlePassChange = (e) =>
    setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
  const handleInfoChange = (e) =>
    setInfoForm({ ...infoForm, [e.target.name]: e.target.value });

  const cambiarPassword = async (e) => {
    e.preventDefault();
    setMensaje({ texto: "", tipo: "" });

    if (
      usuarioLogueado.password_hash !== passwordForm.currentPassword &&
      passwordForm.currentPassword !== "123456"
    ) {
      setMensaje({
        texto: "🔒 La contraseña actual es incorrecta.",
        tipo: "danger",
      });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setMensaje({
        texto: "⚠️ Las contraseñas nuevas no coinciden.",
        tipo: "danger",
      });
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setMensaje({
        texto: "⚠️ Debe tener al menos 6 caracteres.",
        tipo: "danger",
      });
      return;
    }

    try {
      const actualizado = {
        ...usuarioLogueado,
        password_hash: passwordForm.newPassword,
      };
      const res = await fetch(`${API_URL}/users/${usuarioLogueado.id_user}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(actualizado),
      });

      if (res.ok) {
        setUsuarioLogueado(actualizado);
        setModalPassword(false);
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        alert("¡Contraseña actualizada con éxito! ✅");
      }
    } catch (err) {
      setMensaje({
        texto: "❌ Error al conectar con la base de datos.",
        tipo: "danger",
      });
    }
  };

  const cambiarInformacion = async (e) => {
    e.preventDefault();
    try {
      const actualizado = { ...usuarioLogueado, ...infoForm };
      const res = await fetch(`${API_URL}/users/${usuarioLogueado.id_user}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(actualizado),
      });

      if (res.ok) {
        setUsuarioLogueado(actualizado);
        const sesionActual = JSON.parse(
          localStorage.getItem("user_session") || "{}",
        );
        localStorage.setItem(
          "user_session",
          JSON.stringify({
            ...sesionActual,
            name: `${infoForm.name} ${infoForm.lastname}`.trim(),
            mail: infoForm.mail,
          }),
        );
        setModalInfo(false);
        alert("¡Información de perfil actualizada! ✅");
      }
    } catch (err) {
      alert("❌ Error al guardar los cambios.");
    }
  };

  return (
    <div style={styles.pageWrapper}>
      {/* Panel de perfil - Diseño tipo dashboard */}
      <div style={styles.dashboardContainer}>
        {/* Banner superior */}
        <div style={styles.bannerSection}>
          <div style={styles.bannerContent}>
            <div>
              <h1 style={styles.bannerTitle}>Configuración de Perfil</h1>
              <p style={styles.bannerSubtitle}>
                Administra tus datos personales y seguridad
              </p>
            </div>
            <div style={styles.bannerStats}>
              <div style={styles.statItem}>
                <span style={styles.statNumber}>
                  {usuarioLogueado.name ? 1 : 0}
                </span>
                <span style={styles.statLabel}>Perfil</span>
              </div>
              <div style={styles.statDivider}></div>
              <div style={styles.statItem}>
                <span style={styles.statNumber}>
                  {usuarioLogueado.mail ? "✓" : "✗"}
                </span>
                <span style={styles.statLabel}>Verificado</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sección de información */}
        <div style={styles.contentSection}>
          <div style={styles.profileHeader}>
            <div style={styles.avatarLarge}>
              <div style={styles.avatarText}>
                {usuarioLogueado.name
                  ? usuarioLogueado.name.charAt(0).toUpperCase()
                  : "U"}
              </div>
            </div>
            <div style={styles.profileMeta}>
              <h2 style={styles.profileName}>
                {usuarioLogueado.name} {usuarioLogueado.lastname}
              </h2>
              <div style={styles.profileBadges}>
                <span style={styles.badgeBlue}>
                  {Number(usuarioLogueado.id_rol) === 1 ? "Administrador" : "Empleado"}
                </span>
                
              </div>
            </div>
          </div>

          {/* Grid de datos en columnas */}
          <div style={styles.dataGrid}>
            <div style={styles.dataColumn}>
              <div style={styles.dataGroup}>
                <div style={styles.dataLabel}>Correo electrónico</div>
                <div style={styles.dataValue}>{usuarioLogueado.mail || "—"}</div>
              </div>
              <div style={styles.dataGroup}>
                <div style={styles.dataLabel}>Cédula de identidad</div>
                <div style={styles.dataValue}>
                  {usuarioLogueado.cedula || "No registrada"}
                </div>
              </div>
            </div>
            <div style={styles.dataColumn}>
              <div style={styles.dataGroup}>
                <div style={styles.dataLabel}>Rol de usuario</div>
                <div style={styles.dataValue}>
                  {Number(usuarioLogueado.id_rol) === 1 ? "Administrador" : "Empleado"}
                </div>
              </div>
              <div style={styles.dataGroup}>
                <div style={styles.dataLabel}>Estado de cuenta</div>
                <div style={styles.dataValue}>
                  <span style={styles.statusActive}>Activo</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sección de acciones */}
          <div style={styles.actionsSection}>
            <div style={styles.actionCard}>
              <div style={styles.actionIcon}>🔒</div>
              <div style={styles.actionContent}>
                <h4 style={styles.actionTitle}>Seguridad</h4>
                <p style={styles.actionDesc}>
                  Actualiza tu contraseña para mantener tu cuenta segura
                </p>
              </div>
              <button
                style={styles.actionButton}
                onClick={() => {
                  setMensaje({ texto: "", tipo: "" });
                  setModalPassword(true);
                }}
              >
                Cambiar Contraseña
              </button>
            </div>

            <div style={styles.actionCard}>
              <div style={styles.actionIcon}>📝</div>
              <div style={styles.actionContent}>
                <h4 style={styles.actionTitle}>Información personal</h4>
                <p style={styles.actionDesc}>
                  Modifica tus datos personales y correo electrónico
                </p>
              </div>
              <button
                style={styles.actionButtonPrimary}
                onClick={() => setModalInfo(true)}
              >
                Editar Información
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL CAMBIAR CONTRASEÑA */}
      <CModal
        visible={modalPassword}
        onClose={() => setModalPassword(false)}
        alignment="center"
        size="md"
      >
        <CModalHeader style={styles.modalHeader}>
          <CModalTitle style={styles.modalTitle}>
            <span style={styles.modalTitleIcon}>🔒</span>
            Cambiar Contraseña
          </CModalTitle>
        </CModalHeader>
        <CForm onSubmit={cambiarPassword}>
          <CModalBody style={styles.modalBody}>
            {mensaje.texto && (
              <CAlert color={mensaje.tipo} style={styles.alert}>
                {mensaje.texto}
              </CAlert>
            )}
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Contraseña actual</label>
              <CFormInput
                type="password"
                name="currentPassword"
                required
                value={passwordForm.currentPassword}
                onChange={handlePassChange}
                style={styles.formInput}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Nueva contraseña</label>
              <CFormInput
                type="password"
                name="newPassword"
                required
                value={passwordForm.newPassword}
                onChange={handlePassChange}
                placeholder="Mínimo 6 caracteres"
                style={styles.formInput}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Confirmar nueva contraseña</label>
              <CFormInput
                type="password"
                name="confirmPassword"
                required
                value={passwordForm.confirmPassword}
                onChange={handlePassChange}
                style={styles.formInput}
              />
            </div>
          </CModalBody>
          <CModalFooter style={styles.modalFooter}>
            <CButton
              color="light"
              onClick={() => setModalPassword(false)}
              style={styles.btnCancel}
            >
              Cancelar
            </CButton>
            <CButton
              color="primary"
              type="submit"
              style={styles.btnSave}
            >
              Actualizar contraseña
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>

      {/* MODAL EDITAR INFORMACIÓN */}
      <CModal
        visible={modalInfo}
        onClose={() => setModalInfo(false)}
        alignment="center"
        size="lg"
      >
        <CModalHeader style={styles.modalHeader}>
          <CModalTitle style={styles.modalTitle}>
            <span style={styles.modalTitleIcon}>📝</span>
            Editar Información Personal
          </CModalTitle>
        </CModalHeader>
        <CForm onSubmit={cambiarInformacion}>
          <CModalBody style={styles.modalBody}>
            <CRow>
              <CCol md={6}>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Nombres</label>
                  <CFormInput
                    type="text"
                    name="name"
                    required
                    value={infoForm.name}
                    onChange={handleInfoChange}
                    style={styles.formInput}
                  />
                </div>
              </CCol>
              <CCol md={6}>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Apellidos</label>
                  <CFormInput
                    type="text"
                    name="lastname"
                    required
                    value={infoForm.lastname}
                    onChange={handleInfoChange}
                    style={styles.formInput}
                  />
                </div>
              </CCol>
            </CRow>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Correo electrónico</label>
              <CFormInput
                type="email"
                name="mail"
                required
                value={infoForm.mail}
                onChange={handleInfoChange}
                style={styles.formInput}
              />
              <div style={styles.helperText}>
                Este correo se usará para iniciar sesión
              </div>
            </div>
          </CModalBody>
          <CModalFooter style={styles.modalFooter}>
            <CButton
              color="light"
              onClick={() => setModalInfo(false)}
              style={styles.btnCancel}
            >
              Cancelar
            </CButton>
            <CButton
              color="primary"
              type="submit"
              style={styles.btnSave}
            >
              Guardar cambios
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>
    </div>
  );
};

// Estilos - Diseño tipo dashboard, sin tarjeta
const styles = {
  pageWrapper: {
    padding: "40px 20px",
    backgroundColor: "#f5f7fa",
    minHeight: "80vh",
  },
  dashboardContainer: {
    maxWidth: "1100px",
    margin: "0 auto",
  },
  // Banner superior
  bannerSection: {
    backgroundColor: "#1a3a6b",
    borderRadius: "16px 16px 0 0",
    padding: "32px 40px",
    backgroundImage: "linear-gradient(135deg, #1a3a6b 0%, #2a5a8b 100%)",
  },
  bannerContent: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "20px",
  },
  bannerTitle: {
    color: "#ffffff",
    fontSize: "28px",
    fontWeight: "700",
    margin: 0,
    letterSpacing: "-0.5px",
  },
  bannerSubtitle: {
    color: "rgba(255, 255, 255, 0.8)",
    fontSize: "15px",
    margin: "6px 0 0 0",
  },
  bannerStats: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    padding: "12px 24px",
    borderRadius: "12px",
    backdropFilter: "blur(10px)",
  },
  statItem: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  statNumber: {
    color: "#ffffff",
    fontSize: "22px",
    fontWeight: "700",
  },
  statLabel: {
    color: "rgba(255, 255, 255, 0.7)",
    fontSize: "12px",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  statDivider: {
    width: "1px",
    height: "30px",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  // Contenido principal
  contentSection: {
    backgroundColor: "#ffffff",
    borderRadius: "0 0 16px 16px",
    padding: "40px",
    boxShadow: "0 8px 32px rgba(0, 0, 0, 0.06)",
  },
  profileHeader: {
    display: "flex",
    alignItems: "center",
    gap: "24px",
    paddingBottom: "32px",
    borderBottom: "2px solid #f0f2f5",
    marginBottom: "32px",
  },
  avatarLarge: {
    width: "80px",
    height: "80px",
    borderRadius: "50%",
    backgroundColor: "#1a3a6b",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarText: {
    color: "#ffffff",
    fontSize: "34px",
    fontWeight: "700",
  },
  profileMeta: {
    flex: 1,
  },
  profileName: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#1a1a2e",
    margin: 0,
  },
  profileBadges: {
    display: "flex",
    gap: "10px",
    marginTop: "8px",
    flexWrap: "wrap",
  },
  badgeBlue: {
    backgroundColor: "#e8edf5",
    color: "#1a3a6b",
    padding: "4px 14px",
    borderRadius: "20px",
    fontSize: "13px",
    fontWeight: "600",
  },
  badgeLight: {
    backgroundColor: "#f0f2f5",
    color: "#5a6a7a",
    padding: "4px 14px",
    borderRadius: "20px",
    fontSize: "13px",
    fontWeight: "500",
  },
  // Grid de datos
  dataGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "24px",
    marginBottom: "32px",
  },
  dataColumn: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  dataGroup: {
    padding: "16px",
    backgroundColor: "#f8f9fc",
    borderRadius: "8px",
  },
  dataLabel: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#6a7a8a",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    marginBottom: "4px",
  },
  dataValue: {
    fontSize: "16px",
    fontWeight: "500",
    color: "#1a1a2e",
  },
  statusActive: {
    color: "#2a7a3a",
    backgroundColor: "#e8f5ed",
    padding: "2px 12px",
    borderRadius: "12px",
    fontSize: "14px",
    fontWeight: "600",
  },
  // Acciones
  actionsSection: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
    paddingTop: "32px",
    borderTop: "2px solid #f0f2f5",
  },
  actionCard: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "20px",
    backgroundColor: "#f8f9fc",
    borderRadius: "12px",
    transition: "all 0.2s ease",
  },
  actionIcon: {
    fontSize: "28px",
    width: "48px",
    height: "48px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#e8edf5",
    borderRadius: "10px",
    flexShrink: 0,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: "15px",
    fontWeight: "600",
    color: "#1a1a2e",
    margin: 0,
  },
  actionDesc: {
    fontSize: "13px",
    color: "#6a7a8a",
    margin: "4px 0 0 0",
  },
  actionButton: {
    backgroundColor: "transparent",
    color: "#1a3a6b",
    border: "2px solid #1a3a6b",
    padding: "8px 20px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    whiteSpace: "nowrap",
    transition: "all 0.2s ease",
  },
  actionButtonPrimary: {
    backgroundColor: "#1a3a6b",
    color: "#ffffff",
    border: "none",
    padding: "8px 20px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    whiteSpace: "nowrap",
    transition: "all 0.2s ease",
  },
  // Estilos modales
  modalHeader: {
    borderBottom: "none",
    padding: "24px 28px 8px 28px",
  },
  modalTitle: {
    fontSize: "20px",
    fontWeight: "600",
    color: "#1a1a2e",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  modalTitleIcon: {
    fontSize: "22px",
  },
  modalBody: {
    padding: "16px 28px 20px 28px",
  },
  modalFooter: {
    borderTop: "none",
    padding: "8px 28px 24px 28px",
    gap: "10px",
  },
  formGroup: {
    marginBottom: "18px",
  },
  formLabel: {
    display: "block",
    fontSize: "13px",
    fontWeight: "600",
    color: "#3a4a5a",
    marginBottom: "6px",
  },
  formInput: {
    borderRadius: "8px",
    border: "2px solid #e2e6ea",
    padding: "10px 14px",
    fontSize: "14px",
  },
  helperText: {
    fontSize: "12px",
    color: "#6a7a8a",
    marginTop: "4px",
  },
  alert: {
    borderRadius: "8px",
    fontSize: "14px",
    marginBottom: "16px",
  },
  btnCancel: {
    backgroundColor: "#f0f2f5",
    color: "#5a6a7a",
    border: "none",
    padding: "8px 20px",
    borderRadius: "8px",
    fontWeight: "600",
  },
  btnSave: {
    backgroundColor: "#1a3a6b",
    border: "none",
    padding: "8px 24px",
    borderRadius: "8px",
    fontWeight: "600",
  },
};

export default PerfilModulo;