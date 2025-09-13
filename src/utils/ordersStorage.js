// Centralized localStorage wrapper for 'ordenes'
const KEY = 'ordenes'
const LAST_UPDATE = 'ordenes_last_update'

// instance id to detect duplicate module loads (HMR or accidental double-bundles)
const INSTANCE_ID = (Math.random().toString(36).slice(2, 9))
try { console.log('[ordersStorage] init id=', INSTANCE_ID) } catch (e) { }

export function getOrders() {
    try {
        const raw = localStorage.getItem(KEY)
        if (!raw) return []
        const parsed = JSON.parse(raw)
        if (!Array.isArray(parsed)) return []
        return parsed
    } catch (e) {
        console.warn('[ordersStorage] failed to parse ordenes, returning empty array', e)
        return []
    }
}

export function saveOrders(orders) {
    try {
    const toSave = Array.isArray(orders) ? orders : []
        // debug trace
    try { console.log('[ordersStorage] saveOrders called, instance=', INSTANCE_ID, 'toSave.length=', Array.isArray(toSave) ? toSave.length : 'invalid'); console.log(new Error('ordersStorage.saveOrders stack').stack.split('\n').slice(1,6).join('\n')) } catch(e) {}

        // load existing to avoid accidental full overwrites — perform a merge by id/orderCode
        let existing = []
        try { existing = getOrders() } catch (e) { existing = [] }

        // if incoming is not an array, refuse to overwrite and return existing
        if (!Array.isArray(orders)) {
            console.warn('[ordersStorage] saveOrders refused: incoming orders is not array')
            return existing
        }

        // Merge strategy: build map from existing, overwrite entries present in toSave, append new ones
        const map = new Map()
        existing.forEach(o => {
            const key = o && (o.id != null ? String(o.id) : (o.orderCode || ''))
            if (key) map.set(key, o)
        })
        // apply incoming
        toSave.forEach(o => {
            const key = o && (o.id != null ? String(o.id) : (o.orderCode || ''))
            if (key) map.set(key, o)
        })
        const merged = Array.from(map.values())

        // simple backup if raw storage looks suspiciously short
        try {
            const raw = localStorage.getItem(KEY)
            if (raw && raw.length > 0 && raw.length < 10) {
                try { localStorage.setItem(KEY + '_backup_' + Date.now(), raw) } catch(e){}
            }
        } catch (e) { }

        // persist merged
        localStorage.setItem(KEY, JSON.stringify(merged))
        try { localStorage.setItem(LAST_UPDATE, String(Date.now())) } catch (e) { }
        try { window.dispatchEvent(new CustomEvent('ordenes:updated', { detail: { action: 'save' } })) } catch (e) { }
        return merged
    } catch (e) {
        console.error('[ordersStorage] save failed', e)
        return orders
    }
}

export function addOrder(order) {
    try { console.log('[ordersStorage] addOrder called, instance=', INSTANCE_ID, 'order.id=', order && order.id); console.log(new Error('ordersStorage.addOrder stack').stack.split('\n').slice(1,6).join('\n')) } catch(e){}
    const orders = getOrders()
    orders.push(order)
    return saveOrders(orders)
}

export function updateOrderAtIndex(idx, updater) {
    const orders = getOrders()
    if (idx < 0 || idx >= orders.length) return null
    try {
        const updated = updater({ ...orders[idx] })
        orders[idx] = updated
        saveOrders(orders)
        return updated
    } catch (e) {
        console.error('[ordersStorage] updateOrderAtIndex error', e)
        return null
    }
}

export function replaceOrders(newOrders) {
    return saveOrders(Array.isArray(newOrders) ? newOrders : [])
}

const ordersStorage = { getOrders, saveOrders, addOrder, updateOrderAtIndex, replaceOrders }

// Expose on window in dev/test environments so headless scripts can use it
try {
    if (typeof window !== 'undefined' && !window.ordersStorage) {
        window.ordersStorage = ordersStorage
    }
} catch (e) { /* ignore when not available */ }

export default ordersStorage
