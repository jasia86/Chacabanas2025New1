import React from 'react';

const SimpleTest = () => {
    return (
        <div style={{ 
            padding: '50px', 
            backgroundColor: '#f0f0f0', 
            minHeight: '100vh',
            fontFamily: 'Arial, sans-serif'
        }}>
            <h1 style={{ color: '#333', textAlign: 'center' }}>
                🎉 ¡APLICACIÓN FUNCIONANDO!
            </h1>
            <div style={{ 
                backgroundColor: 'white', 
                padding: '20px', 
                borderRadius: '8px', 
                margin: '20px 0',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
                <p style={{ fontSize: '18px', color: '#666' }}>
                    Si puedes ver este mensaje, la aplicación React está funcionando correctamente.
                </p>
                <div style={{ 
                    backgroundColor: '#d4edda', 
                    color: '#155724', 
                    padding: '10px', 
                    borderRadius: '4px',
                    border: '1px solid #c3e6cb'
                }}>
                    ✅ Componente cargado exitosamente sin autenticación
                </div>
                <div style={{ marginTop: '20px' }}>
                    <h3>Próximos pasos:</h3>
                    <ul>
                        <li>✅ React está funcionando</li>
                        <li>✅ Router está funcionando</li>
                        <li>✅ Sin autenticación requerida</li>
                        <li>🔄 Listo para cargar Dashboard</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default SimpleTest;
