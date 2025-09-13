import { formatDate } from './formatDate'

export const formatCurrency = (value, currency = 'USD') => {
    try {
        const num = Number(value || 0)
        // prefer Dominican locale when currency is DOP or DR pesos; otherwise use USD
        const locale = (String(currency || '').toUpperCase() === 'DOP' || String(currency || '').toUpperCase() === 'RD') ? 'es-DO' : 'en-US'
        return new Intl.NumberFormat(locale, { style: 'currency', currency: currency || 'USD' }).format(num)
    } catch (e) {
        return `${value}`
    }
}

export { formatDate }

export default { formatCurrency, formatDate }
