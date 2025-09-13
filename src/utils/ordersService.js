// New centralized orders service (replaces old ordersStorage)
const KEY = 'ordenes'
const LAST_UPDATE = 'ordenes_last_update'

const INSTANCE = Math.random().toString(36).slice(2,9)
try { console.log('[ordersService] init id=', INSTANCE) } catch(e){}

function _safeParse(raw) {
  try {
    const p = JSON.parse(raw)
    return Array.isArray(p) ? p : []
  } catch(e) { return [] }
}

export function getOrders() {
  try {
    return _safeParse(localStorage.getItem(KEY) || '[]')
  } catch (e) { return [] }
}

export function saveOrders(orders) {
  try {
    const list = Array.isArray(orders) ? orders : []
    try { console.log('[ordersService] saveOrders called, instance=', INSTANCE, 'len=', list.length) } catch(e){}

    // merge by id/orderCode to avoid accidental full overwrites
    const existing = getOrders()
    const map = new Map()
    existing.forEach(o => {
      const key = o && (o.id != null ? String(o.id) : (o.orderCode || ''))
      if (key) map.set(key, o)
    })
    list.forEach(o => {
      const key = o && (o.id != null ? String(o.id) : (o.orderCode || ''))
      if (key) map.set(key, o)
    })
    const merged = Array.from(map.values())

    // backup guard
    try {
      const raw = localStorage.getItem(KEY)
      if (raw && raw.length > 0 && raw.length < 10) {
        try { localStorage.setItem(KEY + '_backup_' + Date.now(), raw) } catch(e){}
      }
    } catch(e){}

    localStorage.setItem(KEY, JSON.stringify(merged))
    try { localStorage.setItem(LAST_UPDATE, String(Date.now())) } catch(e){}
    try { window.dispatchEvent(new CustomEvent('ordenes:updated', { detail: { action: 'save' } })) } catch(e){}
    return merged
  } catch (e) {
    console.error('[ordersService] save failed', e)
    return orders
  }
}

export function addOrder(order) {
  try { console.log('[ordersService] addOrder instance=', INSTANCE, 'id=', order && order.id) } catch(e){}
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
  } catch (e) { console.error('[ordersService] update error', e); return null }
}

export function replaceOrders(newOrders) {
  try { return saveOrders(Array.isArray(newOrders) ? newOrders : []) } catch(e) { return [] }
}

const ordersService = { getOrders, saveOrders, addOrder, updateOrderAtIndex, replaceOrders }
try { if (typeof window !== 'undefined' && !window.ordersService) window.ordersService = ordersService } catch(e){}
export default ordersService
