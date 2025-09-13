import React, { useState } from 'react';
import ClientesResumen from '../../components/clientes/ClientesResumen';
import OrdenesResumen from '../../components/ordenes/OrdenesResumen';
import FacturasResumen from '../../components/facturas/FacturasResumen';
import ClienteForm from '../../components/clientes/ClienteForm';
import MedidasForm from '../../components/medidas/MedidasForm';
import OrdenForm from '../../components/ordenes/OrdenForm';
import FacturaForm from '../../components/facturas/FacturaForm';

const Dashboard = () => {
  // Datos simulados
  const [clientes, setClientes] = useState([
    { id: 1, nombre: 'Juan Pérez', telefono: '809-000-0000', email: '', direccion: '' },
    { id: 2, nombre: 'Ana Gómez', telefono: '809-111-1111', email: '', direccion: '' },
  ]);
  const [medidas, setMedidas] = useState([]);
  const [ordenes, setOrdenes] = useState([
    { id: 1, cliente: 'Juan Pérez', estado: 'Pendiente' },
    { id: 2, cliente: 'Ana Gómez', estado: 'Completada' },
  ]);
  const [facturas, setFacturas] = useState([
    { id: 1, cliente: 'Juan Pérez', monto: 1200 },
    { id: 2, cliente: 'Ana Gómez', monto: 800 },
  ]);

  // Handlers para agregar datos
  const handleAddCliente = (cliente) => {
    setClientes([...clientes, { ...cliente, id: Date.now() }]);
  };
  const handleAddMedidas = (medida) => {
    setMedidas([...medidas, { ...medida, id: Date.now() }]);
  };
  const handleAddOrden = (orden) => {
    const cliente = clientes.find(c => c.id === orden.clienteId);
    setOrdenes([...ordenes, { ...orden, id: Date.now(), cliente: cliente?.nombre || '' }]);
  };
  const handleAddFactura = (factura) => {
    const cliente = clientes.find(c => c.id === factura.clienteId);
    setFacturas([...facturas, { ...factura, id: Date.now(), cliente: cliente?.nombre || '', monto: Number(factura.monto) }]);
  };

  return (
    <div className="main-content p-4">
      <h1 className="mb-4">Dashboard Sastre</h1>
      <div className="row mb-4">
        <div className="col-xxl-4 col-lg-6 mb-3">
          <ClientesResumen clientes={clientes} />
        </div>
        <div className="col-xxl-4 col-lg-6 mb-3">
          <OrdenesResumen ordenes={ordenes} />
        </div>
        <div className="col-xxl-4 col-lg-6 mb-3">
          <FacturasResumen facturas={facturas} />
        </div>
      </div>
      <div className="row">
          {/* <div className="col-xxl-3 col-lg-6 mb-4">
            <TabProfile />
          </div> */}
        <div className="col-xxl-3 col-lg-6 mb-4">
          <MedidasForm clientes={clientes} onAdd={handleAddMedidas} />
        </div>
        <div className="col-xxl-3 col-lg-6 mb-4">
          <OrdenForm clientes={clientes} medidas={medidas} onAdd={handleAddOrden} />
        </div>
        <div className="col-xxl-3 col-lg-6 mb-4">
          <FacturaForm clientes={clientes} ordenes={ordenes} onAdd={handleAddFactura} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
