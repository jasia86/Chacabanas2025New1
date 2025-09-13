import React from 'react'
import Input from '@/components/shared/Input'

// measurements: object, setMeasurements: fn, prefix: unique string to avoid duplicated ids
const MeasurementsForm = ({ measurements, setMeasurements, prefix = '' }) => {
    const fields = [
        'Largo de Chacabana',
        'Espalda',
        'Hombro',
        'Manga corta',
        'Manga larga',
        'Ancho de Manga',
        'Cuello',
        'Pecho',
        'Cintura',
        'Cadera'
    ];

    const handleChange = (name, value) => {
        try {
            const current = measurements || {}
            const next = { ...current, [name]: value }
            setMeasurements(next)
        } catch (e) {
            // fallback: attempt functional update if parent supports it
            try {
                setMeasurements(prev => ({ ...prev, [name]: value }))
            } catch (ee) { }
        }
    }

    return (
        <div>
            <h6 className='mb-3'>Medidas</h6>
            {fields.map(f => (
                <Input
                    key={f}
                    label={f}
                    labelId={`${prefix}-${f.replace(/\s+/g, '')}`}
                    placeholder={f}
                    name={f}
                    value={measurements[f] || ''}
                    onChange={(e) => handleChange(f, e.target.value)}
                />
            ))}
        </div>
    )
}

export default MeasurementsForm
