import React from 'react'
import { FiAlertTriangle } from 'react-icons/fi'

const TabOverviewContent = ({ client }) => {
    const get = (obj, paths, fallback = '') => {
        if (!obj) return fallback;
        for (let p of paths) {
            if (obj && Object.prototype.hasOwnProperty.call(obj, p) && obj[p] !== undefined && obj[p] !== null && obj[p] !== '') return obj[p];
        }
        return fallback;
    }

    const informationData = [
        { label: 'Nombre Completo', value: get(client, ['name', 'nombre', 'nombreCompleto'], '—') },
        { label: 'Apellido', value: get(client, ['lastName', 'apellido'], '—') },
        { label: 'Empresa', value: get(client, ['company', 'empresa'], '—') },
        { label: 'RNC', value: get(client, ['rnc', 'nit'], '—') },
        { label: 'Fecha de Nacimiento', value: get(client, ['dob', 'fechaNacimiento'], '—') },
        { label: 'Teléfono', value: get(client, ['phone', 'telefono'], '—') },
        { label: 'Correo Electrónico', value: get(client, ['email', 'correo'], '—') },
        { label: 'Dirección', value: get(client, ['address', 'direccion'], '—') },
        { label: 'Fecha de Ingreso', value: get(client, ['createdAt', 'fechaIngreso'], '—') },
        { label: 'País', value: get(client, ['country', 'pais'], '—') },
        { label: 'Comunicación', value: get(client, ['communication', 'comunicacion'], '—') },
        { label: 'Permitir Cambios', value: get(client, ['allowChanges'], '—') },
        { label: 'Sitio Web', value: get(client, ['website', 'sitio'], '—') },
    ];

    const displayName = get(client, ['name', 'nombre'], 'Cliente');

    return (
        <div
            className="tab-pane fade show active p-4"
            id="overviewTab"
            role="tabpanel"
        >
            <div className="about-section mb-5">
                <div className="mb-4 d-flex align-items-center justify-content-between">
                    <h5 className="fw-bold mb-0">Acerca del Perfil:</h5>
                    <a href="#" className="btn btn-sm btn-light-brand">Actualizaciones</a>
                </div>
                <p>
                    {displayName} es cliente. Aquí puedes ver y editar su información personal y de contacto.
                </p>
            </div>
            <div className="profile-details mb-5">
                <div className="mb-4 d-flex align-items-center justify-content-between">
                    <h5 className="fw-bold mb-0">Detalles del Perfil:</h5>
                    <a href="#" className="btn btn-sm btn-light-brand">Editar Perfil</a>
                </div>
                {informationData.map((item, index) => (
                    <div key={index} className={`row g-0 ${index === informationData.length - 1 ? 'mb-0' : 'mb-4'}`}>
                        <div className="col-sm-6 text-muted">{item.label}:</div>
                        <div className="col-sm-6 fw-semibold">{item.value}</div>
                    </div>
                ))}
            </div>
            <div className="alert alert-dismissible mb-4 p-4 d-flex alert-soft-warning-message profile-overview-alert" role="alert">
                <div className="me-4 d-none d-md-block">
                    <FiAlertTriangle className='fs-1' />
                </div>
                <div>
                    <p className="fw-bold mb-1 text-truncate-1-line">¡El perfil no ha sido actualizado!</p>
                    <p className="fs-10 fw-medium text-uppercase text-truncate-1-line">Última actualización: <strong>—</strong></p>
                    <a href="#" className="btn btn-sm bg-soft-warning text-warning d-inline-block">Actualizar Ahora</a>
                    <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Cerrar" />
                </div>
            </div>
        </div>
    )
}

export default TabOverviewContent