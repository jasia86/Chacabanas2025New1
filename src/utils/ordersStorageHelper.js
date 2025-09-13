import ordersService from './ordersService'

export function safeSaveOrders(orders) {
    try {
    return ordersService.saveOrders(orders)
  } catch (e) {
    try {
      // backup before forced write
      const raw = localStorage.getItem('ordenes')
      if (raw && raw.length) {
        const stamp = new Date().toISOString().replace(/[:.]/g,'-')
        try { localStorage.setItem('ordenes_backup_' + stamp, raw) } catch(e){}
      }
    } catch (ee) {}
    // final fallback
    localStorage.setItem('ordenes', JSON.stringify(orders))
    try { window.dispatchEvent(new CustomEvent('ordenes:updated', { detail: { action: 'fallback-write' } })) } catch(e){}
    return orders
  }
}

export default { safeSaveOrders }
