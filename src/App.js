import React, { Suspense, useEffect } from "react";
import { HashRouter, Route, Routes, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

import { CSpinner, useColorModes } from "@coreui/react";
import "./scss/style.scss";
import "./scss/examples.scss";

// Containers
const DefaultLayout = React.lazy(() => import("./layout/DefaultLayout"));

// Pages
const Login = React.lazy(() => import("./views/pages/login/Login"));
const Register = React.lazy(() => import("./views/pages/register/Register"));
const Page404 = React.lazy(() => import("./views/pages/page404/Page404"));
const Page500 = React.lazy(() => import("./views/pages/page500/Page500"));

// 🛡️ Guardián de Rutas: Bloquea el acceso si no hay sesión iniciada
const RutaProtegida = ({ children }) => {
  const sesionActiva = localStorage.getItem("user_session");
  
  // Si no hay datos de sesión, redirige inmediatamente al Login
  if (!sesionActiva) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

const App = () => {
  const { isColorModeSet, setColorMode } = useColorModes(
    "coreui-free-react-admin-template-theme",
  );
  const storedTheme = useSelector((state) => state.theme);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.href.split("?")[1]);
    const theme = urlParams.get("theme");
    if (theme) {
      setColorMode(theme);
    }

    if (isColorModeSet()) {
      return;
    }

    setColorMode(storedTheme);
  }, [isColorModeSet, setColorMode, storedTheme]);

  return (
    <HashRouter>
      <Suspense
        fallback={
          <div className="pt-3 text-center">
            <CSpinner color="primary" variant="grow" />
          </div>
        }
      >
        <Routes>
          {/* 1. Definimos la ruta raíz "/" para que compruebe la sesión o vaya a login */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* 2. Rutas Públicas */}
          <Route exact path="/login" name="Login Page" element={<Login />} />
          <Route exact path="/register" name="Register Page" element={<Register />} />
          <Route exact path="/404" name="Page 404" element={<Page404 />} />
          <Route exact path="/500" name="Page 500" element={<Page500 />} />
          
          {/* 3. Rutas Privadas del Sistema protegidas por el Guardián */}
          <Route 
            path="*" 
            name="Home" 
            element={
              <RutaProtegida>
                <DefaultLayout />
              </RutaProtegida>
            } 
          />
        </Routes>
      </Suspense>
    </HashRouter>
  );
};

export default App;