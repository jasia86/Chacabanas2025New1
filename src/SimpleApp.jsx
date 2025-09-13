import React from 'react'

const SimpleApp = () => {
  return (
    <div style={{ padding: '20px', textAlign: 'center', fontFamily: 'Arial, sans-serif' }}>
      <h1>🎉 ¡Aplicación React Funcionando!</h1>
      <p>Si puedes ver este mensaje, React está funcionando correctamente.</p>

      <div style={{ margin: '30px 0' }}>
        <h2>🔗 Enlaces Disponibles:</h2>
        <div style={{ margin: '20px 0' }}>
          <a
            href="/payment-analytics"
            style={{
              display: 'inline-block',
              padding: '12px 24px',
              margin: '10px',
              backgroundColor: '#007bff',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '5px',
              fontSize: '16px'
            }}
          >
            📊 Análisis de Pagos
          </a>
        </div>
        <div style={{ margin: '20px 0' }}>
          <a
            href="/test"
            style={{
              display: 'inline-block',
              padding: '12px 24px',
              margin: '10px',
              backgroundColor: '#28a745',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '5px',
              fontSize: '16px'
            }}
          >
            🧪 Página de Test
          </a>
        </div>
      </div>

      <div style={{ margin: '30px 0', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
        <h3>📋 Información del Sistema:</h3>
        <p><strong>Estado:</strong> ✅ Funcionando</p>
        <p><strong>Framework:</strong> React 18</p>
        <p><strong>Servidor:</strong> Vite</p>
        <p><strong>Fecha:</strong> {new Date().toLocaleString()}</p>
      </div>
    </div>
  )
}

export default SimpleApp
