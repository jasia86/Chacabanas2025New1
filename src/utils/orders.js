export const findOrder = (orders = [], { orderId, orderCode, orderNumber } = {}) => {
    if (!Array.isArray(orders)) return null
    const norm = (v) => (v === undefined || v === null) ? '' : String(v).toLowerCase()
    const idS = norm(orderId)
    const codeS = norm(orderCode)
    const numberS = norm(orderNumber)
    return orders.find(o => {
        const oId = norm(o.id)
        const oCode = norm(o.orderCode)
        const oNumber = norm(o.orderNumber)
        return (idS && oId === idS) || (codeS && oCode === codeS) || (numberS && oNumber === numberS)
    }) || null
}

export const findOrderIndex = (orders = [], { orderId, orderCode, orderNumber } = {}) => {
    if (!Array.isArray(orders)) return -1
    const norm = (v) => (v === undefined || v === null) ? '' : String(v).toLowerCase()
    const idS = norm(orderId)
    const codeS = norm(orderCode)
    const numberS = norm(orderNumber)
    return orders.findIndex(o => {
        const oId = norm(o.id)
        const oCode = norm(o.orderCode)
        const oNumber = norm(o.orderNumber)
        return (idS && oId === idS) || (codeS && oCode === codeS) || (numberS && oNumber === numberS)
    })
}

export default { findOrder, findOrderIndex }
