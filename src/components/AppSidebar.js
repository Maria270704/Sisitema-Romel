import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom"; // 1. Importamos useNavigate para redirigir

import {
  CCloseButton,
  CSidebar,
  CSidebarBrand,
  CSidebarFooter,
  CSidebarHeader,
  CSidebarToggler,
  CSidebarNav,      // Importamos el contenedor de la lista si no estaba
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilAccountLogout } from "@coreui/icons"; // 2. Importamos el icono de salida

import { AppSidebarNav } from "./AppSidebarNav";

import { logo } from "../assets/brand/logo";
import { sygnet } from "../assets/brand/sygnet";

// sidebar nav config
import navigation from "../_nav";

const AppSidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate(); // 3. Inicializamos el hook de navegación
  const unfoldable = useSelector((state) => state.sidebarUnfoldable);
  const sidebarShow = useSelector((state) => state.sidebarShow);

  // 4. Función encargada de borrar la sesión e ir al Login
  const handleLogout = () => {
    localStorage.removeItem('user_session'); // Limpia tu localStorage
    navigate('/login'); // Redirige a la pestaña de login
  };

  return (
    <CSidebar
      className="border-end"
      colorScheme="dark"
      position="fixed"
      unfoldable={unfoldable}
      visible={sidebarShow}
      onVisibleChange={(visible) => {
        dispatch({ type: "set", sidebarShow: visible });
      }}
    >
      <CSidebarHeader className="border-bottom">
        <CSidebarBrand to="/">
          <CIcon customClassName="sidebar-brand-full" icon={logo} height={32} />
          <CIcon
            customClassName="sidebar-brand-narrow"
            icon={sygnet}
            height={32}
          />
        </CSidebarBrand>
        <CCloseButton
          className="d-lg-none"
          dark
          onClick={() => dispatch({ type: "set", sidebarShow: false })}
        />
      </CSidebarHeader>

      {/* Este renderiza tu menú normal (Dashboard, Usuarios, Inventario...) */}
      <AppSidebarNav items={navigation} />

      {/* 5. AGREGAMOS EL BOTÓN DE CERRAR SESIÓN AQUÍ ABAJO */}
      <CSidebarNav style={{ flex: 'none' }}>
        <div 
          onClick={handleLogout}
          className="nav-link text-danger fw-bold" 
          style={{ 
            cursor: 'pointer', 
            padding: '12px 20px', 
            display: 'flex', 
            alignItems: 'center',
            gap: '12px',
            backgroundColor: 'rgba(234, 67, 53, 0.08)' // Fondo rojo sutil muy elegante
          }}
        >
          <CIcon icon={cilAccountLogout} size="lg" className="text-danger" />
          {!unfoldable && <span>Cerrar Sesión</span>} 
        </div>
      </CSidebarNav>

      <CSidebarFooter className="border-top d-none d-lg-flex">
        <CSidebarToggler
          onClick={() =>
            dispatch({ type: "set", sidebarUnfoldable: !unfoldable })
          }
        />
      </CSidebarFooter>
    </CSidebar>
  );
};

export default React.memo(AppSidebar);