import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import JsBarcode from 'jsbarcode'; // Importación añadida
import {
  CButton,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CForm,
  CFormInput,
  CRow,
  CCol,
  CAlert,
  CDropdown,
  CDropdownToggle,
  CDropdownMenu,
  CDropdownItem,
} from '@coreui/react';

const Inventario = () => {
  const [inventarioCompleto, setInventarioCompleto] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargandoImagen, setCargandoImagen] = useState(false);
  
  const [visibleModalNuevo, setVisibleModalNuevo] = useState(false);
  const [visibleModalStock, setVisibleModalStock] = useState(false);
  const [visibleModalEditar, setVisibleModalEditar] = useState(false);
  const [visibleModalEliminar, setVisibleModalEliminar] = useState(false);
  const [visibleModalDetalle, setVisibleModalDetalle] = useState(false); 
  
  const [ajusteStock, setAjusteStock] = useState({ item: null, tipo: '', cantidad: '' });
  const [errorValidacion, setErrorValidacion] = useState('');
  const [productoAEditar, setProductoAEditar] = useState({ id: '', code_bar: '', model_name: '', investment_cost: '', sale_price: '' });
  const [productoAEliminar, setProductoAEliminar] = useState(null);
  const [productoDetalle, setProductoDetalle] = useState(null); 

  const [nuevoProducto, setNuevoProducto] = useState({ 
    code_bar: '', model_name: '', investment_cost: '', sale_price: '', stock_en_almacen: '', image_url: null 
  });

  const API_URL = 'http://localhost:5002'; 

  const formatearCOP = (valor) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(valor || 0);
  };

  // Función para generar la imagen del código de barras
  const generarBarcodeDataURL = (text) => {
    const canvas = document.createElement('canvas');
    JsBarcode(canvas, text, { format: "CODE128", width: 2, height: 40, displayValue: true });
    return canvas.toDataURL("image/png");
  };

  const descargarImagen = async (url, nombre) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${nombre.replace(/\s+/g, '_')}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      alert("Error al descargar la imagen");
    }
  };

  const cargarInventario = async () => {
    try {
      const [resBags, resInv] = await Promise.all([
        fetch(`${API_URL}/bags`),
        fetch(`${API_URL}/physical_inventory`)
      ]);
      if (!resBags.ok || !resInv.ok) throw new Error("Error en servidor");
      const dataBags = await resBags.json();
      const dataInv = await resInv.json();

      const consolidado = dataInv
        .filter(inv => inv.status !== "Eliminado")
        .map(inv => {
          const bolso = dataBags.find(b => b.bag_id === inv.bag_id);
          return { ...inv, ...bolso };
        });
      setInventarioCompleto(consolidado);
    } catch (err) {
      console.error("Error cargando inventario:", err);
    }
  };

  useEffect(() => {
    cargarInventario();
  }, []);

  const generarCodigoBarras = () => Math.floor(100000000000 + Math.random() * 900000000000).toString();

  const uploadToCloudinary = async (file) => {
    setCargandoImagen(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'inventario_bolsos'); 
    try {
      const res = await fetch('https://api.cloudinary.com/v1_1/dbfp7cya7/image/upload', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error("Error Cloudinary");
      const data = await res.json();
      setCargandoImagen(false);
      return data.secure_url;
    } catch (err) {
      setCargandoImagen(false);
      alert("Error al subir imagen");
      return null;
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = await uploadToCloudinary(file);
      if (url) setNuevoProducto(prev => ({ ...prev, image_url: url }));
    }
  };

  const guardarNuevoProducto = async (e) => {
    e.preventDefault();
    if (!nuevoProducto.image_url) {
      alert("Espera a que suba la imagen.");
      return;
    }
    const nuevoId = Date.now(); 
    const costo = parseFloat(nuevoProducto.investment_cost);
    const stock = parseInt(nuevoProducto.stock_en_almacen);
    const codigoBarras = nuevoProducto.code_bar || generarCodigoBarras();

    const estructuraBag = {
      id: nuevoId.toString(), bag_id: nuevoId, code_bar: codigoBarras,
      model_name: nuevoProducto.model_name, investment_cost: costo,
      sale_price: parseFloat(nuevoProducto.sale_price), image_url: nuevoProducto.image_url,
      status: "Activo"
    };

    const estructuraInventory = {
      id: nuevoId.toString(), id_inventory: nuevoId, bag_id: nuevoId,
      stock_inicial: stock, stock_en_almacen: stock, dinero_invertido_total: stock * costo,
      status: "Activo"
    };

    try {
      const [res1, res2] = await Promise.all([
        fetch(`${API_URL}/bags`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(estructuraBag) }),
        fetch(`${API_URL}/physical_inventory`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(estructuraInventory) })
      ]);
      if (res1.ok && res2.ok) {
        setInventarioCompleto(prev => [...prev, { ...estructuraInventory, ...estructuraBag }]);
        setNuevoProducto({ code_bar: '', model_name: '', investment_cost: '', sale_price: '', stock_en_almacen: '', image_url: null });
        setVisibleModalNuevo(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const abrirModalEditar = (item) => {
    setProductoAEditar({
      id: item.id,
      bag_id: item.bag_id,
      code_bar: item.code_bar,
      model_name: item.model_name,
      investment_cost: item.investment_cost,
      sale_price: item.sale_price,
      stock_en_almacen: item.stock_en_almacen
    });
    setVisibleModalEditar(true);
  };

  const ejecutarEdicionProducto = async (e) => {
    e.preventDefault();
    const costo = parseFloat(productoAEditar.investment_cost);
    const nuevoTotalInvertido = productoAEditar.stock_en_almacen * costo;

    try {
      const res1 = await fetch(`${API_URL}/bags/${productoAEditar.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code_bar: productoAEditar.code_bar,
          model_name: productoAEditar.model_name,
          investment_cost: costo,
          sale_price: parseFloat(productoAEditar.sale_price)
        })
      });

      const res2 = await fetch(`${API_URL}/physical_inventory/${productoAEditar.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dinero_invertido_total: nuevoTotalInvertido
        })
      });

      if (res1.ok && res2.ok) {
        setInventarioCompleto(prev =>
          prev.map(item =>
            item.id === productoAEditar.id
              ? { ...item, ...productoAEditar, investment_cost: costo, sale_price: parseFloat(productoAEditar.sale_price), dinero_invertido_total: nuevoTotalInvertido }
              : item
          )
        );
        setVisibleModalEditar(false);
      }
    } catch (err) {
      console.error("Error al editar artículo:", err);
    }
  };

  const abrirModalEliminar = (item) => {
    setProductoAEliminar(item);
    setVisibleModalEliminar(true);
  };

  const ejecutarEliminacionReal = async () => {
    if (!productoAEliminar) return;

    try {
      await Promise.all([
        fetch(`${API_URL}/bags/${productoAEliminar.id}`, { 
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: "Eliminado" })
        }),
        fetch(`${API_URL}/physical_inventory/${productoAEliminar.id}`, { 
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: "Eliminado" })
        })
      ]);

      setInventarioCompleto(prev => prev.filter(item => item.id !== productoAEliminar.id));
      setVisibleModalEliminar(false);
      setProductoAEliminar(null);
    } catch (err) {
      console.error("Error cambiando el status a Eliminado:", err);
    }
  };

  const abrirModalAjuste = (item, tipo) => {
    setErrorValidacion('');
    setAjusteStock({ item, tipo, cantidad: '' });
    setVisibleModalStock(true);
  };

  const manejarCambioCantidad = (valor) => {
    setErrorValidacion('');
    const unidades = parseInt(valor);
    if (valor !== '') {
      if (isNaN(unidades) || unidades <= 0) {
        setErrorValidacion('Ingresa un número entero mayor a 0.');
        setAjusteStock(prev => ({ ...prev, cantidad: valor }));
        return;
      }
      if (ajusteStock.tipo === 'devolucion') {
        const stockInicial = ajusteStock.item.stock_inicial || ajusteStock.item.stock_en_almacen;
        const unidadesVendidas = stockInicial - ajusteStock.item.stock_en_almacen;
        if (unidades > unidadesVendidas) {
          setErrorValidacion(`Inválido. Solo se han vendido ${unidadesVendidas} unidades de este lote.`);
        }
      }
    }
    setAjusteStock(prev => ({ ...prev, cantidad: valor }));
  };

  const ejecutarAjusteStock = async (e) => {
    e.preventDefault();
    if (errorValidacion || !ajusteStock.cantidad) return;
    const { item, tipo, cantidad } = ajusteStock;
    const unidades = parseInt(cantidad);

    const nuevoStock = item.stock_en_almacen + unidades;
    const nuevoStockInicial = tipo === 'restock' ? (item.stock_inicial || item.stock_en_almacen) + unidades : item.stock_inicial;
    const nuevoTotalInvertido = nuevoStock * item.investment_cost;

    try {
      const res = await fetch(`${API_URL}/physical_inventory/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock_inicial: nuevoStockInicial, stock_en_almacen: nuevoStock, dinero_invertido_total: nuevoTotalInvertido })
      });
      if (res.ok) {
        setInventarioCompleto(prev => prev.map(inv => inv.bag_id === item.bag_id ? { ...inv, stock_inicial: nuevoStockInicial, stock_en_almacen: nuevoStock, dinero_invertido_total: nuevoTotalInvertido } : inv));
        setVisibleModalStock(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const inventarioFiltrado = inventarioCompleto.filter(item => 
    item.model_name?.toLowerCase().includes(busqueda.toLowerCase()) || item.code_bar?.includes(busqueda)
  );

  const totalInvertidoSistema = inventarioCompleto.reduce((acc, curr) => acc + (curr.dinero_invertido_total || 0), 0);
  const totalArticulosDisponibles = inventarioCompleto.reduce((acc, curr) => acc + (curr.stock_en_almacen || 0), 0);

  const exportarPDF = (modo) => {
    const doc = new jsPDF();
    const fecha = new Date().toLocaleDateString();
    let datosAProcesar = [];
    let tituloReporte = "";

    if (modo === 'todo') {
      datosAProcesar = inventarioCompleto;
      tituloReporte = "Reporte Completo de Inventario General";
    } else if (modo === 'filtrado') {
      datosAProcesar = inventarioFiltrado;
      tituloReporte = `Reporte de Inventario Filtrado (Filtro: "${busqueda}")`;
    } else if (modo === 'existencias') {
      datosAProcesar = inventarioCompleto;
      tituloReporte = "Balance General de Existencias y Capital";
    } else if (modo === 'barcodes') {
      datosAProcesar = inventarioCompleto;
      tituloReporte = "Catálogo de Etiquetas de Código de Barras";
    }

    doc.setFillColor(33, 37, 41);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("REPORTE - CONTROL DE INVENTARIO", 14, 20);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Tipo de Reporte: ${tituloReporte}`, 14, 28);
    doc.text(`Fecha de Emisión: ${fecha}`, 150, 28);

    if (modo === 'barcodes') {
      const columnas = ["Modelo", "Código de Barras"];
      const filas = datosAProcesar.map(item => [item.model_name, ""]);
      autoTable(doc, { 
        startY: 50, head: [columnas], body: filas,
        didDrawCell: (data) => {
          if (data.column.index === 1 && data.cell.section === 'body') {
            const imgData = generarBarcodeDataURL(datosAProcesar[data.row.index].code_bar);
            doc.addImage(imgData, 'PNG', data.cell.x + 5, data.cell.y + 2, 40, 15);
          }
        },
        columnStyles: { 1: { minCellHeight: 20 } }
      });
    } else if (modo === 'existencias') {
      const columnas = ["Código de Barras", "Modelo del Artículo", "Stock Inicial", "Stock Disponible", "Unidades Vendidas"];
      const filas = datosAProcesar.map(item => [
        item.code_bar, item.model_name, `${item.stock_inicial || item.stock_en_almacen} unds`, `${item.stock_en_almacen} unds`, `${(item.stock_inicial || item.stock_en_almacen) - item.stock_en_almacen} unds`
      ]);
      autoTable(doc, { startY: 50, head: [columnas], body: filas, theme: 'striped', headStyles: { fillColor: [44, 62, 80], fontStyle: 'bold' }, styles: { halign: 'center', fontSize: 9 } });
    } else {
      const columnas = ["Código", "Descripción / Modelo", "Costo Inv.", "Precio Venta", "Stock Disp.", "Total Invertido"];
      const filas = datosAProcesar.map(item => [
        item.code_bar, item.model_name, formatearCOP(item.investment_cost), formatearCOP(item.sale_price), `${item.stock_en_almacen} unds`, formatearCOP(item.dinero_invertido_total)
      ]);
      autoTable(doc, { startY: 50, head: [columnas], body: filas, theme: 'striped', headStyles: { fillColor: [33, 37, 41], fontStyle: 'bold' }, styles: { halign: 'center', fontSize: 9 }, columnStyles: { 1: { halign: 'left' } } });
    }

    if (modo !== 'barcodes') {
        const totalDinero = datosAProcesar.reduce((acc, curr) => acc + (curr.dinero_invertido_total || 0), 0);
        const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 60;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(33, 37, 41);
        doc.text(`Valor Total Auditado en este Reporte: ${formatearCOP(totalDinero)}`, 14, finalY + 15);
    }
    
    doc.save(`Reporte_Inventario_${modo}_${Date.now()}.pdf`);
  };

  return (
    <div className="container-fluid p-4 bg-light min-vh-100">
      <div className="d-flex flex-column flex-md-row justify-content-between align-md-items-center mb-4 pb-3 border-bottom bg-white p-3 rounded shadow-sm">
        <div>
          <h1 className="h3 text-gray-800 m-0 font-weight-bold">Gestión de Inventario </h1>
          <p className="text-muted small m-0">Auditoría de almacén, existencias y reingresos del sistema</p>
        </div>
        <div className="d-flex align-items-center gap-2 mt-3 mt-md-0">
          <CDropdown variant="btn-group">
            <CButton color="outline-secondary" className="shadow-sm font-weight-bold">📂 Exportar Reporte PDF</CButton>
            <CDropdownToggle color="outline-secondary" split />
            <CDropdownMenu>
              <CDropdownItem onClick={() => exportarPDF('todo')}>Descargar Inventario Completo</CDropdownItem>
              <CDropdownItem onClick={() => exportarPDF('filtrado')} disabled={!busqueda}>Descargar Vista Filtrada Actual</CDropdownItem>
              <CDropdownItem onClick={() => exportarPDF('existencias')}>Descargar Solo Existencias (Cuantos hay)</CDropdownItem>
              <CDropdownItem onClick={() => exportarPDF('barcodes')}>Descargar Etiquetas Códigos de Barras</CDropdownItem>
            </CDropdownMenu>
          </CDropdown>
          <CButton color="dark" className="shadow-sm font-weight-bold" onClick={() => setVisibleModalNuevo(true)}>➕ Registrar Nuevo Modelo</CButton>
        </div>
      </div>

      <CRow className="mb-4 g-3">
        <CCol sm={6} xl={4}>
          <div className="card text-white bg-dark h-100 shadow border-0" style={{ background: 'linear-gradient(45deg, #212529 0%, #343a40 100%)' }}>
            <div className="card-body d-flex flex-column justify-content-center p-4">
              <div className="text-uppercase tracking-wide small mb-1 opacity-75">Capital Total Invertido</div>
              <div className="display-6 font-weight-bold">{formatearCOP(totalInvertidoSistema)}</div>
            </div>
          </div>
        </CCol>
        <CCol sm={6} xl={4}>
          <div className="card text-white bg-primary h-100 shadow border-0" style={{ background: 'linear-gradient(45deg, #0d6efd 0%, #0a58ca 100%)' }}>
            <div className="card-body d-flex flex-column justify-content-center p-4">
              <div className="text-uppercase tracking-wide small mb-1 opacity-75">Físico Disponible en Rack</div>
              <div className="display-6 font-weight-bold">{totalArticulosDisponibles} Unidades</div>
            </div>
          </div>
        </CCol>
      </CRow>

      <div className="card shadow-sm border-0 mb-4">
        <div className="card-body bg-white rounded p-3">
          <div className="input-group">
            <span className="input-group-text bg-light border-end-0 text-muted">🔍</span>
            <input 
              type="text" 
              placeholder="Escribe el nombre del bolso, código de barras o palabra clave (ej. Cartera)..." 
              className="form-control bg-light border-start-0 py-2 ps-1" 
              value={busqueda} 
              onChange={e => setBusqueda(e.target.value)} 
            />
            {busqueda && <button className="btn btn-outline-secondary border-start-0" onClick={() => setBusqueda('')}>Limpiar</button>}
          </div>
        </div>
      </div>

      <div className="card shadow border-0 overflow-hidden rounded">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 bg-white">
            <thead className="table-dark text-uppercase font-weight-bold" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
              <tr>
                <th scope="col" className="ps-4 py-3 text-start">Detalle del Producto</th>
                <th scope="col" className="py-3 text-center">Código Barras</th>
                <th scope="col" className="py-3 text-center">Métricas Lote</th>
                <th scope="col" className="py-3 text-center">Stock Actual</th>
                <th scope="col" className="py-3 text-end pe-4">Valor Inversión</th>
                <th scope="col" className="py-3 text-center">Acciones Operativas</th>
              </tr>
            </thead>
            <tbody>
              {inventarioFiltrado.map(item => {
                const inicial = item.stock_inicial || item.stock_en_almacen;
                const vendidas = inicial - item.stock_en_almacen;
                
                return (
                  <tr key={item.bag_id}>
                    <td className="ps-4 py-3">
                      <div className="d-flex align-items-center gap-3">
                        <div className="rounded border bg-light d-flex align-items-center justify-content-center overflow-hidden shadow-sm" style={{ width: '56px', height: '56px' }}>
                          {item.image_url ? (
                            <img src={item.image_url} alt={item.model_name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <span className="text-muted font-weight-bold" style={{ fontSize: '10px' }}>NO FOTO</span>
                          )}
                        </div>
                        <div>
                          <div className="font-weight-bold text-dark h6 mb-0">{item.model_name}</div>
                          <span className="badge bg-light text-dark border mt-1" style={{ fontSize: '10px' }}>
                            P. Venta: {formatearCOP(item.sale_price)}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="text-center">
                      <code className="text-dark bg-light px-2 py-1 rounded border font-weight-bold" style={{ fontSize: '13px' }}>{item.code_bar}</code>
                    </td>
                    <td className="text-center">
                      <div className="small text-muted">Inicial: <strong>{inicial}</strong></div>
                      <div className="small text-success">Vendidos: <strong>{vendidas}</strong></div>
                    </td>
                    <td className="text-center">
                      <span className={`h5 font-weight-bold ${item.stock_en_almacen > 5 ? 'text-primary' : 'text-danger'}`}>{item.stock_en_almacen}</span> <span className="text-muted small">unds</span>
                    </td>
                    <td className="text-end font-weight-bold text-dark pe-4">{formatearCOP(item.dinero_invertido_total || 0)}</td>
                    <td className="text-center">
                      <div className="d-flex flex-column flex-xl-row justify-content-center gap-1">
                        <button className="btn btn-sm btn-info px-2 text-white" onClick={() => { setProductoDetalle(item); setVisibleModalDetalle(true); }}> Ver</button>
                        <button className="btn btn-sm btn-success px-2 text-white font-weight-bold" onClick={() => abrirModalAjuste(item, 'restock')}> Restock</button>
                        <button className="btn btn-sm btn-outline-secondary px-2 font-weight-bold" onClick={() => abrirModalAjuste(item, 'devolucion')}> Dev.</button>
                        <button className="btn btn-sm btn-outline-dark px-2" onClick={() => abrirModalEditar(item)}> Editar</button>
                        <button className="btn btn-sm btn-danger text-white px-2" onClick={() => abrirModalEliminar(item)}> Borrar</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <CModal visible={visibleModalDetalle} onClose={() => setVisibleModalDetalle(false)} alignment="center">
        <CModalHeader className="bg-dark text-white"><CModalTitle>Detalle del Modelo</CModalTitle></CModalHeader>
        <CModalBody className="text-center">
          {productoDetalle && (
            <>
              <img src={productoDetalle.image_url} alt="bolso" className="img-fluid rounded mb-3 shadow" />
              <h5>{productoDetalle.model_name}</h5>
              <p className="text-muted">Código: {productoDetalle.code_bar}</p>
              <CButton color="dark" onClick={() => descargarImagen(productoDetalle.image_url, productoDetalle.model_name)}>⬇️ Descargar Imagen</CButton>
            </>
          )}
        </CModalBody>
      </CModal>

      <CModal visible={visibleModalNuevo} onClose={() => setVisibleModalNuevo(false)} size="lg" backdrop="static">
        <CModalHeader className="bg-dark text-white"><CModalTitle className="h5 font-weight-bold">Registrar Artículo por Primera Vez</CModalTitle></CModalHeader>
        <CForm onSubmit={guardarNuevoProducto}>
          <CModalBody className="p-4">
            <CRow className="g-3">
              <CCol md={6}><CFormInput type="text" label="Código de Barras (Opcional)" value={nuevoProducto.code_bar} onChange={e => setNuevoProducto({...nuevoProducto, code_bar: e.target.value})} /></CCol>
              <CCol md={6}><CFormInput type="text" label="Nombre de Modelo / Descripción" required value={nuevoProducto.model_name} onChange={e => setNuevoProducto({...nuevoProducto, model_name: e.target.value})} /></CCol>
              <CCol md={4}><CFormInput type="number" label="Costo Inversión (COP)" required value={nuevoProducto.investment_cost} onChange={e => setNuevoProducto({...nuevoProducto, investment_cost: e.target.value})} /></CCol>
              <CCol md={4}><CFormInput type="number" label="Precio Venta (COP)" required value={nuevoProducto.sale_price} onChange={e => setNuevoProducto({...nuevoProducto, sale_price: e.target.value})} /></CCol>
              <CCol md={4}><CFormInput type="number" label="Cantidad Inicial" required value={nuevoProducto.stock_en_almacen} onChange={e => setNuevoProducto({...nuevoProducto, stock_en_almacen: e.target.value})} /></CCol>
              <CCol md={12} className="mt-4">
                <CFormInput type="file" accept="image/*" required onChange={handleFileChange} />
                {cargandoImagen && <div className="text-primary mt-2 small font-weight-bold">Subiendo imagen a Cloudinary...</div>}
                {nuevoProducto.image_url && <div className="text-success mt-2 small font-weight-bold">✓ Imagen vinculada correctamente.</div>}
              </CCol>
            </CRow>
          </CModalBody>
          <CModalFooter className="bg-light">
            <CButton color="secondary" variant="ghost" onClick={() => setVisibleModalNuevo(false)}>Cerrar</CButton>
            <CButton type="submit" color="dark" disabled={cargandoImagen}>Guardar en Servidor</CButton>
          </CModalFooter>
        </CForm>
      </CModal>

      <CModal visible={visibleModalEditar} onClose={() => setVisibleModalEditar(false)} size="lg" backdrop="static">
        <CModalHeader className="bg-primary text-white"><CModalTitle className="h5 font-weight-bold">✏️ Corregir Información del Modelo</CModalTitle></CModalHeader>
        <CForm onSubmit={ejecutarEdicionProducto}>
          <CModalBody className="p-4">
            <CRow className="g-3">
              <CCol md={6}><CFormInput type="text" label="Código de Barras" required value={productoAEditar.code_bar} onChange={e => setProductoAEditar({...productoAEditar, code_bar: e.target.value})} /></CCol>
              <CCol md={6}><CFormInput type="text" label="Nombre del Modelo" required value={productoAEditar.model_name} onChange={e => setProductoAEditar({...productoAEditar, model_name: e.target.value})} /></CCol>
              <CCol md={6}><CFormInput type="number" label="Costo Inversión Unitario (COP)" required value={productoAEditar.investment_cost} onChange={e => setProductoAEditar({...productoAEditar, investment_cost: e.target.value})} /></CCol>
              <CCol md={6}><CFormInput type="number" label="Precio Venta (COP)" required value={productoAEditar.sale_price} onChange={e => setProductoAEditar({...productoAEditar, sale_price: e.target.value})} /></CCol>
            </CRow>
          </CModalBody>
          <CModalFooter className="bg-light">
            <CButton color="secondary" variant="ghost" onClick={() => setVisibleModalEditar(false)}>Descartar</CButton>
            <CButton type="submit" color="primary" className="text-white">Aplicar Cambios</CButton>
          </CModalFooter>
        </CForm>
      </CModal>

      <CModal visible={visibleModalEliminar} onClose={() => setVisibleModalEliminar(false)} alignment="center" size="sm">
        <CModalHeader className="bg-danger text-white"><CModalTitle className="h6 font-weight-bold">⚠️ Confirmar Eliminación</CModalTitle></CModalHeader>
        <CModalBody className="p-3 text-center">
          <div className="mb-2 text-dark font-weight-bold">¿Seguro que deseas eliminar este artículo?</div>
          <p className="text-muted small">Esta acción removerá el modelo <span className="text-danger font-weight-bold">"{productoAEliminar?.model_name}"</span> de forma definitiva.</p>
        </CModalBody>
        <CModalFooter className="bg-light justify-content-center py-2">
          <CButton color="secondary" variant="ghost" size="sm" onClick={() => setVisibleModalEliminar(false)}>Cancelar</CButton>
          <CButton color="danger" className="text-white font-weight-bold" size="sm" onClick={ejecutarEliminacionReal}>Eliminar Registro</CButton>
        </CModalFooter>
      </CModal>

      <CModal visible={visibleModalStock} onClose={() => setVisibleModalStock(false)} size="sm" alignment="center">
        <CModalHeader className={ajusteStock.tipo === 'restock' ? 'bg-success text-white' : 'bg-danger text-white'}>
          <CModalTitle className="h6 font-weight-bold">{ajusteStock.tipo === 'restock' ? '📈 Ingresar Restock' : '↩️ Registrar Devolución'}</CModalTitle>
        </CModalHeader>
        <CForm onSubmit={ejecutarAjusteStock}>
          <CModalBody className="p-3">
            <div className="mb-3 text-dark">Modelo seleccionado: <br /><strong>{ajusteStock.item?.model_name}</strong></div>
            {errorValidacion && <CAlert color="danger" className="py-2 px-3 small mb-3 font-weight-bold">⚠️ {errorValidacion}</CAlert>}
            <CFormInput type="number" label={ajusteStock.tipo === 'restock' ? "Cantidad entrante:" : "Cantidad a reingresar:"} required min="1" placeholder="Ej. 10" value={ajusteStock.cantidad} onChange={e => manejarCambioCantidad(e.target.value)} autoFocus />
          </CModalBody>
          <CModalFooter className="bg-light py-2">
            <CButton color="secondary" variant="ghost" size="sm" onClick={() => setVisibleModalStock(false)}>Cancelar</CButton>
            <CButton type="submit" color={ajusteStock.tipo === 'restock' ? 'success' : 'danger'} className="text-white font-weight-bold" size="sm" disabled={!!errorValidacion || !ajusteStock.cantidad}>
              {ajusteStock.tipo === 'restock' ? 'Aplicar Ingreso' : 'Procesar Reintegro'}
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>
    </div>
  );
};

export default Inventario;