import React, { useState } from 'react';

const FacturaForm = ({ clientes, ordenes, onAdd }) => {
  const [clienteId, setClienteId] = useState('');
  const [ordenId, setOrdenId] = useState('');
  const [detalle, setDetalle] = useState('');
  const [monto, setMonto] = useState('');
  const [fecha, setFecha] = useState('');
  const [estadoPago, setEstadoPago] = useState('Pendiente');

  const handleSubmit = e => {
    e.preventDefault();
    onAdd({ clienteId, ordenId, detalle, monto, fecha, estadoPago });
    setClienteId(''); setOrdenId(''); setDetalle(''); setMonto(''); setFecha(''); setEstadoPago('Pendiente');
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3>Agregar Factura</h3>
      <select value={clienteId} onChange={e => setClienteId(e.target.value)} required>
        <option value="">Seleccione Cliente</option>
        {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
      </select>
      <select value={ordenId} onChange={e => setOrdenId(e.target.value)} required>
        <option value="">Seleccione Orden</option>
        {ordenes.filter(o => o.cliente === clientes.find(c => c.id === clienteId)?.nombre).map(o => <option key={o.id} value={o.id}>Orden #{o.id}</option>)}
      </select>
      <textarea placeholder="Detalle" value={detalle} onChange={e => setDetalle(e.target.value)} />
      <input type="number" min={0} placeholder="Monto" value={monto} onChange={e => setMonto(e.target.value)} />
      <input type="date" value={fecha} onChange={e => setFecha(e.target.value)} />
      <select value={estadoPago} onChange={e => setEstadoPago(e.target.value)}>
        <option>Pendiente</option>
        <option>Pagada</option>
      </select>
      <button type="submit">Agregar</button>
    </form>
  );
};

export default FacturaForm;
