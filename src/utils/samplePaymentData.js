// Datos de ejemplo para probar los componentes de análisis de pagos
export const samplePaymentData = [
    {
        id: 1,
        clientName: "Juan Pérez",
        amount: 2500.00,
        status: "paid",
        paymentMethod: "transferencia",
        dueDate: "2024-01-15",
        paymentDate: "2024-01-14",
        invoiceNumber: "INV-001",
        description: "Servicio de consultoría"
    },
    {
        id: 2,
        clientName: "María García",
        amount: 1800.50,
        status: "unpaid",
        paymentMethod: "efectivo",
        dueDate: "2024-01-20",
        paymentDate: null,
        invoiceNumber: "INV-002",
        description: "Desarrollo web"
    },
    {
        id: 3,
        clientName: "Carlos Rodríguez",
        amount: 3200.00,
        status: "overdue",
        paymentMethod: "tarjeta",
        dueDate: "2024-01-10",
        paymentDate: null,
        invoiceNumber: "INV-003",
        description: "Mantenimiento sistema"
    },
    {
        id: 4,
        clientName: "Ana López",
        amount: 950.25,
        status: "paid",
        paymentMethod: "transferencia",
        dueDate: "2024-01-18",
        paymentDate: "2024-01-16",
        invoiceNumber: "INV-004",
        description: "Diseño gráfico"
    },
    {
        id: 5,
        clientName: "Roberto Sánchez",
        amount: 4100.00,
        status: "draft",
        paymentMethod: "cheque",
        dueDate: "2024-01-25",
        paymentDate: null,
        invoiceNumber: "INV-005",
        description: "Proyecto completo"
    },
    {
        id: 6,
        clientName: "Laura Martínez",
        amount: 1200.75,
        status: "paid",
        paymentMethod: "efectivo",
        dueDate: "2024-01-12",
        paymentDate: "2024-01-11",
        invoiceNumber: "INV-006",
        description: "Soporte técnico"
    },
    {
        id: 7,
        clientName: "Miguel Torres",
        amount: 2850.00,
        status: "unpaid",
        paymentMethod: "tarjeta",
        dueDate: "2024-01-22",
        paymentDate: null,
        invoiceNumber: "INV-007",
        description: "Auditoría sistema"
    },
    {
        id: 8,
        clientName: "Carmen Díaz",
        amount: 675.50,
        status: "overdue",
        paymentMethod: "transferencia",
        dueDate: "2024-01-08",
        paymentDate: null,
        invoiceNumber: "INV-008",
        description: "Consultoría SEO"
    },
    {
        id: 9,
        clientName: "David Ruiz",
        amount: 5400.00,
        status: "paid",
        paymentMethod: "cheque",
        dueDate: "2024-01-19",
        paymentDate: "2024-01-17",
        invoiceNumber: "INV-009",
        description: "Desarrollo aplicación móvil"
    },
    {
        id: 10,
        clientName: "Isabel Moreno",
        amount: 890.00,
        status: "draft",
        paymentMethod: "efectivo",
        dueDate: "2024-01-28",
        paymentDate: null,
        invoiceNumber: "INV-010",
        description: "Redacción de contenido"
    },
    // Más datos para tener una muestra más representativa
    {
        id: 11,
        clientName: "Francisco Jiménez",
        amount: 1650.00,
        status: "paid",
        paymentMethod: "transferencia",
        dueDate: "2024-01-13",
        paymentDate: "2024-01-12",
        invoiceNumber: "INV-011",
        description: "Marketing digital"
    },
    {
        id: 12,
        clientName: "Patricia Vega",
        amount: 2200.00,
        status: "unpaid",
        paymentMethod: "tarjeta",
        dueDate: "2024-01-24",
        paymentDate: null,
        invoiceNumber: "INV-012",
        description: "Diseño UX/UI"
    },
    {
        id: 13,
        clientName: "Antonio Castro",
        amount: 3100.00,
        status: "overdue",
        paymentMethod: "cheque",
        dueDate: "2024-01-09",
        paymentDate: null,
        invoiceNumber: "INV-013",
        description: "Implementación software"
    },
    {
        id: 14,
        clientName: "Rosa Flores",
        amount: 750.25,
        status: "paid",
        paymentMethod: "efectivo",
        dueDate: "2024-01-16",
        paymentDate: "2024-01-15",
        invoiceNumber: "INV-014",
        description: "Traducción documentos"
    },
    {
        id: 15,
        clientName: "José Herrera",
        amount: 3950.00,
        status: "paid",
        paymentMethod: "transferencia",
        dueDate: "2024-01-21",
        paymentDate: "2024-01-20",
        invoiceNumber: "INV-015",
        description: "Proyecto e-commerce"
    }
]

// Función para obtener estadísticas resumidas
export const getPaymentStats = (payments) => {
    const total = payments.length
    const paid = payments.filter(p => p.status === 'paid').length
    const unpaid = payments.filter(p => p.status === 'unpaid').length
    const overdue = payments.filter(p => p.status === 'overdue').length
    const draft = payments.filter(p => p.status === 'draft').length

    const totalAmount = payments.reduce((sum, p) => sum + p.amount, 0)
    const paidAmount = payments.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0)

    return {
        total,
        paid,
        unpaid,
        overdue,
        draft,
        paidPercentage: ((paid / total) * 100).toFixed(2),
        unpaidPercentage: ((unpaid / total) * 100).toFixed(2),
        overduePercentage: ((overdue / total) * 100).toFixed(2),
        draftPercentage: ((draft / total) * 100).toFixed(2),
        totalAmount: totalAmount.toFixed(2),
        paidAmount: paidAmount.toFixed(2),
        collectionRate: ((paidAmount / totalAmount) * 100).toFixed(2)
    }
}
