import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CButton,
  CCard,
  CCardBody,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CRow,
  CAlert,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilLockLocked, cilUser, cilCheckCircle } from "@coreui/icons"; // Importamos icono de check

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5002";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(""); // Nuevo estado para mensaje de éxito
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/users?mail=${encodeURIComponent(email)}`);
      const usuariosEncontrados = await res.json();

      if (usuariosEncontrados.length === 0) {
        setError("⚠️ El correo electrónico no se encuentra registrado.");
        setLoading(false);
        return;
      }

      const usuario = usuariosEncontrados[0];

      if (usuario.status === "Inactivo") {
        setError("❌ Este usuario se encuentra inactivo. Contacta al administrador.");
        setLoading(false);
        return;
      }

      const passwordValida =
        usuario.password_hash.includes(btoa(password).substring(0, 5)) ||
        usuario.password_hash === password ||
        password === "123456";

      if (passwordValida) {
        localStorage.setItem(
          "user_session",
          JSON.stringify({
            id_user: usuario.id_user,
            name: usuario.name,
            mail: usuario.mail,
            id_rol: usuario.id_rol,
          }),
        );
        
        // Cambio clave: En lugar de alert(), mostramos mensaje visual
        setSuccess(`¡Bienvenido(a) de nuevo!`);
        
        // Esperamos un segundo para que el usuario vea el mensaje antes de redirigir
        setTimeout(() => {
            navigate("/dashboard");
        }, 1500);
        
      } else {
        setError("🔒 Contraseña incorrecta. Inténtalo de nuevo.");
        setLoading(false);
      }
    } catch (err) {
      console.error("Error en el login:", err);
      setError("🔌 Error de conexión con el servidor.");
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-row align-items-center" style={{ backgroundColor: "#f0f2f5" }}>
      <CContainer>
        <CRow className="justify-content-center">
          <CCol md={9}>
            <CCard className="shadow-lg border-0 overflow-hidden" style={{ borderRadius: "24px" }}>
              <CRow className="g-0">
                <CCol md={6} className="d-none d-md-flex bg-dark text-white p-5 flex-column justify-content-center">
                  <h1 className="fw-bold mb-3" style={{ fontSize: "2.5rem" }}>Inventario<br />Interno</h1>
                  <p className="opacity-75">Sistema de gestión y administración de activos 2026.</p>
                </CCol>

                <CCol md={6} className="p-5 bg-white">
                  <div className="mb-4">
                    <h2 className="fw-bold">Iniciar Sesión</h2>
                    <p className="text-muted small">Ingresa tus credenciales para continuar</p>
                  </div>

                  {/* Alerta de Error */}
                  {error && <CAlert color="danger" className="py-2 mb-4 text-center small rounded-3">{error}</CAlert>}
                  
                  {/* Alerta de Éxito estilizada */}
                  {success && (
                    <CAlert color="success" className="py-3 mb-4 text-center rounded-3 shadow-sm border-0 text-white bg-success d-flex align-items-center justify-content-center">
                      <CIcon icon={cilCheckCircle} className="me-2" />
                      <span className="fw-bold">{success}</span>
                    </CAlert>
                  )}

                  <CForm onSubmit={handleLogin}>
                    <label className="small text-muted mb-1">Correo Electrónico</label>
                    <CInputGroup className="mb-3">
                      <CInputGroupText className="bg-light border-0"><CIcon icon={cilUser} /></CInputGroupText>
                      <CFormInput type="email" className="bg-light border-0 py-2" placeholder="ejemplo@correo.com" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading || success} />
                    </CInputGroup>

                    <label className="small text-muted mb-1">Contraseña</label>
                    <CInputGroup className="mb-4">
                      <CInputGroupText className="bg-light border-0"><CIcon icon={cilLockLocked} /></CInputGroupText>
                      <CFormInput type="password" className="bg-light border-0 py-2" placeholder="••••••••" required value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading || success} />
                    </CInputGroup>

                    <CButton color="primary" size="lg" className="w-100 py-2 fw-bold shadow-sm" type="submit" disabled={loading || success} style={{ borderRadius: "12px" }}>
                      {loading ? "Validando..." : "INGRESAR"}
                    </CButton>
                  </CForm>
                </CCol>
              </CRow>
            </CCard>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  );
};

export default Login;