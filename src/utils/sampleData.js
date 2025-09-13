// Datos de ejemplo para el Business Dashboard
const sampleOrders = [
    {
        id: 1,
        orderCode: "ORD-001",
        clientName: "Juan Pérez",
        clientRnc: "123456789",
        total: 2500.00,
        status: "completed",
        date: "2024-09-01",
        deliveryDate: "2024-09-05",
        progress: 100,
        payments: [
            { id: 1, amount: 2500.00, date: "2024-09-05", status: "paid" }
        ]
    },
    {
        id: 2,
        orderCode: "ORD-002",
        clientName: "María García",
        clientRnc: "987654321",
        total: 1800.00,
        status: "in_progress",
        date: "2024-09-03",
        deliveryDate: "2024-09-10",
        progress: 60,
        payments: [
            { id: 2, amount: 900.00, date: "2024-09-03", status: "paid" }
        ]
    },
    {
        id: 3,
        orderCode: "ORD-003",
        clientName: "Carlos Rodríguez",
        clientRnc: "456789123",
        total: 3200.00,
        status: "pending",
        date: "2024-09-04",
        deliveryDate: "2024-09-12",
        progress: 20,
        payments: []
    },
    {
        id: 4,
        orderCode: "ORD-004",
        clientName: "Ana López",
        clientRnc: "789123456",
        total: 950.00,
        status: "completed",
        date: "2024-08-28",
        deliveryDate: "2024-09-02",
        progress: 100,
        payments: [
            { id: 3, amount: 950.00, date: "2024-09-02", status: "paid" }
        ]
    },
    {
        id: 5,
        orderCode: "ORD-005",
        clientName: "Pedro Martínez",
        clientRnc: "321654987",
        total: 4100.00,
        status: "cancelled",
        date: "2024-08-30",
        deliveryDate: "2024-09-08",
        progress: 0,
        payments: []
    }
];

const sampleInventory = [
    {
        id: 1,
        name: "Producto A",
        sku: "PROD-A-001",
        stock: 25
    },
    {
        id: 2,
        name: "Producto B",
        sku: "PROD-B-002",
        stock: 8
    },
    {
        id: 3,
        name: "Producto C",
        sku: "PROD-C-003",
        stock: 0
    },
    {
        id: 4,
        name: "Producto D",
        sku: "PROD-D-004",
        stock: 45
    },
    {
        id: 5,
        name: "Producto E",
        sku: "PROD-E-005",
        stock: 3
    },
    {
        id: 6,
        name: "Producto F",
        sku: "PROD-F-006",
        stock: 12
    }
];

// Función para inicializar datos de ejemplo si no existen
export const initializeSampleData = () => {
    // Verificar si ya hay datos
    const existingOrders = localStorage.getItem('ordenes');
    const existingInventory = localStorage.getItem('inventario');

    if (!existingOrders || JSON.parse(existingOrders).length === 0) {
        localStorage.setItem('ordenes', JSON.stringify(sampleOrders));
        console.log('📦 Datos de órdenes de ejemplo inicializados');
    }

    if (!existingInventory || JSON.parse(existingInventory).length === 0) {
        localStorage.setItem('inventario', JSON.stringify(sampleInventory));
        console.log('📦 Datos de inventario de ejemplo inicializados');
    }
};

// Función para limpiar datos de ejemplo
export const clearSampleData = () => {
    localStorage.removeItem('ordenes');
    localStorage.removeItem('inventario');
    console.log('🗑️ Datos de ejemplo eliminados');
};

export { sampleOrders, sampleInventory };
