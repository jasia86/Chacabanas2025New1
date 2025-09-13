import React, { useState } from 'react';

const ClienteForm = ({ onAdd }) => {
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [direccion, setDireccion] = useState('');

  const handleSubmit = e => {
    e.preventDefault();
    onAdd({ nombre, telefono, email, direccion });
    setNombre(''); setTelefono(''); setEmail(''); setDireccion('');
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3>Agregar Cliente</h3>
      <input placeholder="Nombre" value={nombre} onChange={e => setNombre(e.target.value)} required />
      <input placeholder="Teléfono" value={telefono} onChange={e => setTelefono(e.target.value)} required />
      <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
      <input placeholder="Dirección" value={direccion} onChange={e => setDireccion(e.target.value)} />
      <button type="submit">Agregar</button>
    </form>
  );
};

export default ClienteForm;
