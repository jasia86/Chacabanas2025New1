export const formatDate = (d) => {
    try {
        const date = d ? new Date(d) : null
        if (!date || isNaN(date.getTime())) return ''
        const dd = String(date.getDate()).padStart(2, '0')
        const mm = String(date.getMonth() + 1).padStart(2, '0')
        const yyyy = date.getFullYear()
        return `${dd}/${mm}/${yyyy}`
    } catch (e) { return '' }
}

export default formatDate
