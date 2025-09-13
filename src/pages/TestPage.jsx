import React from 'react'

const TestPage = () => {
    return (
        <div style={{ padding: '20px', textAlign: 'center' }}>
            <h1>🚀 Aplicación Funcionando</h1>
            <p>Si puedes ver este mensaje, la aplicación está funcionando correctamente.</p>
            <div style={{ margin: '20px 0' }}>
                <a
                    href="/payment-analytics"
                    style={{
                        padding: '10px 20px',
                        backgroundColor: '#007bff',
                        color: 'white',
                        textDecoration: 'none',
                        borderRadius: '5px',
                        display: 'inline-block'
                    }}
                >
                    Ir al Análisis de Pagos
                </a>
            </div>
            <div style={{ margin: '20px 0' }}>
                <a
                    href="/"
                    style={{
                        padding: '10px 20px',
                        backgroundColor: '#28a745',
                        color: 'white',
                        textDecoration: 'none',
                        borderRadius: '5px',
                        display: 'inline-block'
                    }}
                >
                    Ir a la Página Principal
                </a>
            </div>
        </div>
    )
}

export default TestPage
