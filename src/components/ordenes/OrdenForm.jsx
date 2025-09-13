import React, { useState } from 'react';

const OrdenForm = ({ clientes, medidas, onAdd }) => {
  const [clienteId, setClienteId] = useState('');
  const [medidaId, setMedidaId] = useState('');
  const [tipo, setTipo] = useState('Chacabana');
  const [cantidad, setCantidad] = useState(1);
  const [fechaEntrega, setFechaEntrega] = useState('');
  const [estado, setEstado] = useState('Pendiente');
  const [notas, setNotas] = useState('');

  const handleSubmit = e => {
    e.preventDefault();
    onAdd({ clienteId, medidaId, tipo, cantidad, fechaEntrega, estado, notas });
    setClienteId(''); setMedidaId(''); setTipo('Chacabana'); setCantidad(1); setFechaEntrega(''); setEstado('Pendiente'); setNotas('');
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3>Agregar Orden</h3>
      <select value={clienteId} onChange={e => setClienteId(e.target.value)} required>
        <option value="">Seleccione Cliente</option>
        {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
      </select>
      <select value={medidaId} onChange={e => setMedidaId(e.target.value)} required>
        <option value="">Seleccione Medidas</option>
        {medidas.filter(m => m.clienteId === clienteId).map((m, idx) => <option key={idx} value={idx}>Medidas {m.tipo}</option>)}
      </select>
      <select value={tipo} onChange={e => setTipo(e.target.value)}>
        <option>Chacabana</option>
        <option>Pantalón</option>
      </select>
      <input type="number" min={1} value={cantidad} onChange={e => setCantidad(e.target.value)} placeholder="Cantidad" />
      <input type="date" value={fechaEntrega} onChange={e => setFechaEntrega(e.target.value)} />
      <select value={estado} onChange={e => setEstado(e.target.value)}>
        <option>Pendiente</option>
        <option>En Proceso</option>
        <option>Completada</option>
      </select>
      <textarea placeholder="Notas" value={notas} onChange={e => setNotas(e.target.value)} />
      <button type="submit">Agregar</button>
    </form>
  );
};

export default OrdenForm;
