import React, { useState, useEffect } from 'react'
import Input from '@/components/shared/Input'
import { useNavigate, useParams } from 'react-router-dom'
import topTost from '@/utils/topTost'

const InventoryCreateContent = () => {
    const [form, setForm] = useState({ name: '', sku: '', stock: 0 })
    const navigate = useNavigate()
    const params = useParams()
    const editingId = params?.id

    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem('inventario') || '[]')
            if (editingId) {
                const p = saved.find(x => String(x.id) === String(editingId))
                if (p) setForm(p)
            }
        } catch (e) { }
    }, [editingId])

    const handleSave = (e) => {
        e && e.preventDefault && e.preventDefault()
        try {
            const saved = JSON.parse(localStorage.getItem('inventario') || '[]')
            if (editingId) {
                const next = saved.map(s => {
                    if (String(s.id) === String(editingId)) {
                        const updated = { ...s, ...form }
                        // ensure price is removed when saving
                        if (updated.hasOwnProperty('price')) delete updated.price
                        return updated
                    }
                    return s
                })
                localStorage.setItem('inventario', JSON.stringify(next))
                topTost({ title: 'Producto actualizado', icon: 'success' })
            } else {
                const id = Date.now()
                const item = { id, ...form }
                // avoid storing price
                if (item.hasOwnProperty('price')) delete item.price
                saved.push(item)
                localStorage.setItem('inventario', JSON.stringify(saved))
                topTost({ title: 'Producto creado', icon: 'success' })
            }
            setTimeout(() => navigate('/inventory/list'), 600)
        } catch (e) {
            console.error(e)
            topTost({ title: 'Error', icon: 'error' })
        }
    }

    return (
        <div className='card'>
            <div className='card-body'>
                <form onSubmit={handleSave}>
                    <div className='row'>
                        <div className='col-lg-6'>
                            <Input label={'Nombre'} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                            <Input label={'SKU'} value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
                            <Input label={'Existencia'} type={'number'} value={form.stock} onChange={(e) => setForm({ ...form, stock: parseInt(e.target.value || 0) })} />
                        </div>
                    </div>
                    <div className='mt-3'>
                        <button className='btn btn-primary' type='submit'>Guardar</button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default InventoryCreateContent
