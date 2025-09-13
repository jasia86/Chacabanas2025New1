// Lightweight storage debug helper — only active in development
try {
    if (typeof window !== 'undefined' && window && window.localStorage) {
        const _setItem = window.localStorage.setItem.bind(window.localStorage)
        const _removeItem = window.localStorage.removeItem.bind(window.localStorage)
        window.localStorage.setItem = function(k, v) {
            try {
                if (k === 'ordenes' || k && k.toString().startsWith('ordenes')) {
                    console.log('[storageDebug] setItem key=', k, 'valueLen=', (v && v.length) || 0)
                    try { console.log(new Error().stack.split('\n').slice(2,6).join('\n')) } catch(e){}
                }
            } catch(e){}
            return _setItem(k, v)
        }
        window.localStorage.removeItem = function(k) {
            try {
                if (k === 'ordenes' || k && k.toString().startsWith('ordenes')) {
                    console.log('[storageDebug] removeItem key=', k)
                    try { console.log(new Error().stack.split('\n').slice(2,6).join('\n')) } catch(e){}
                }
            } catch(e){}
            return _removeItem(k)
        }
    }
} catch (e) { }

export default true
