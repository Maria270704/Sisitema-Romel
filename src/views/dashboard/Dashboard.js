import React from 'react';
import * as XLSX from 'xlsx';

const { utils, book_new, book_append_sheet, writeFile } = XLSX;

const Estadisticas = ({ invoices = [] }) => {
  const facturasSimuladas = invoices.length ? invoices : [
    { id_invoices: 1, id_entrega: 1, id_user: 2, date_billing: "2026-06-22", amount_total: 450, efectivo: 250, transferencia: 200 }
  ];

  const totalEfectivo = facturasSimuladas.reduce((acc, f) => acc + (f.efectivo || 0), 0);
  const totalTransferencia = facturasSimuladas.reduce((acc, f) => acc + (f.transferencia || 0), 0);
  const totalGeneral = facturasSimuladas.reduce((acc, f) => acc + f.amount_total, 0);

  const exportarExcel = () => {
    const ws = utils.json_to_sheet(facturasSimuladas);
    const wb = book_new();
    book_append_sheet(wb, ws, "Cierre");
    writeFile(wb, "Cierre_Caja.xlsx");
  };

  return (
    <div className="p-4">
      <h2>Módulo de Estadísticas e Informes</h2>
      
      <div className="card p-3 mb-3 bg-light">
        <h4>Cierre Control de Caja (Diario / Semanal / Mensual)</h4>
        <table className="table table-bordered bg-white text-center">
          <thead className="table-dark">
            <tr>
              <th>Ingresos en Efectivo</th>
              <th>Ingresos Transferencias</th>
              <th>Ganancia / Facturación Bruta</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="text-success">${totalEfectivo}</td>
              <td className="text-primary">${totalTransferencia}</td>
              <td className="font-weight-bold">${totalGeneral}</td>
            </tr>
          </tbody>
        </table>
        <button className="btn btn-outline-success" onClick={exportarExcel}>Exportar a Excel</button>
      </div>
    </div>
  );
};

export default Estadisticas;