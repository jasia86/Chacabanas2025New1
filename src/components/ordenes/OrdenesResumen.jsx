import React from 'react';

const OrdenesResumen = ({ ordenes }) => (
  <div>
    <h2>Órdenes</h2>
    <p>Activas: {ordenes.filter(o => o.estado !== 'Completada').length}</p>
    <ul>
      {ordenes.map(o => (
        <li key={o.id}>{o.cliente} - {o.estado}</li>
      ))}
    </ul>
  </div>
);

export default OrdenesResumen;
