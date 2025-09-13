import React from 'react'
import getIcon from '@/utils/getIcon'

const TextArea = ({ label, icon, placeholder, labelId, row = "3", name, value, onChange }) => {
    return (
        <div className="row mb-4 align-items-center">
            <div className="col-lg-4">
                <label htmlFor={labelId} className="fw-semibold">{label}: </label>
            </div>
            <div className="col-lg-8">
                <textarea name={name || labelId} id={labelId} cols="30" rows={row} className="form-control" placeholder={placeholder} value={value} onChange={onChange}></textarea>
            </div>
        </div>
    )
}

export default TextArea