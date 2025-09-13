import React from 'react';

const FacturasResumen = ({ facturas }) => (
  <div>
    <h2>Facturación</h2>
    <p>Total: ${facturas.reduce((acc, f) => acc + f.monto, 0)}</p>
    <ul>
      {facturas.map(f => (
        <li key={f.id}>{f.cliente}: ${f.monto}</li>
      ))}
    </ul>
  </div>
);

export default FacturasResumen;
