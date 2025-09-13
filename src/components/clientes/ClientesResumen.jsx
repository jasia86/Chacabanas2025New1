import React from 'react';

const ClientesResumen = ({ clientes }) => (
  <div>
    <h2>Clientes</h2>
    <p>Total: {clientes.length}</p>
    <ul>
      {clientes.map(c => (
        <li key={c.id}>{c.nombre}</li>
      ))}
    </ul>
  </div>
);

export default ClientesResumen;
