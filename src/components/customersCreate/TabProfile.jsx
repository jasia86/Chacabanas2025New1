import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import topTost from '@/utils/topTost'
import { FiCalendar, FiCamera } from 'react-icons/fi'
import DatePicker from 'react-datepicker'
import TextArea from '@/components/shared/TextArea'
import SelectDropdown from '@/components/shared/SelectDropdown'
import Input from '@/components/shared/Input'
import { timezonesData } from '@/utils/fackData/timeZonesData'
import { currencyOptionsData } from '@/utils/fackData/currencyOptionsData'
import { languagesData } from '@/utils/fackData/languagesData'
import MultiSelectTags from '@/components/shared/MultiSelectTags'
import { customerCreatePrivacyOptions, customerListStatusOptions, customerListTagsOptions } from '@/utils/options'
import useLocationData from '@/hooks/useLocationData'
import useDatePicker from '@/hooks/useDatePicker'
import { authFetch } from '@/utils/authFetch' // agregado

const TabProfile = () => {
    const [selectedOption, setSelectedOption] = useState(null);
    const { startDate, endDate, setStartDate, setEndDate, renderFooter } = useDatePicker();
    const { countries, states, cities, loading, error, fetchStates, fetchCities, } = useLocationData();
    const group = customerListTagsOptions
    const status = customerListStatusOptions

    const [form, setForm] = useState({
        name: '',
        email: '',
        phone: '',
        company: '',
        rnc: '',
        address: '',
        description: ''
    });
    const [loadingClient, setLoadingClient] = useState(false);
    const [clientError, setClientError] = useState('');

    const { search } = useLocation();
    const params = useMemo(() => new URLSearchParams(search), [search]);
    const editingId = params.get('id');

    // Cargar cliente al editar
    useEffect(() => {
        if (!editingId) return;
        let abort = false;
        const fetchClient = async () => {
            setLoadingClient(true); setClientError('');
            try {
                // usar ruta relativa y authFetch para enviar token
                const response = await authFetch(`/api/get_client.php?id=${editingId}`);
                if (!response.ok) {
                    if (response.status === 401) setClientError('No autorizado. Inicie sesión de nuevo.');
                    else if (response.status === 404) setClientError('Cliente no encontrado');
                    else setClientError('Error cargando cliente (HTTP ' + response.status + ')');
                    return;
                }
                const client = await response.json();
                if (abort) return;
                setForm({
                    name: client.name || '',
                    email: client.email || '',
                    phone: client.phone || '',
                    company: client.company || '',
                    rnc: client.rnc || '',
                    address: client.address || '',
                    description: client.description || ''
                });
            } catch (e) {
                if (!abort) setClientError('Fallo de red o servidor');
            } finally {
                if (!abort) setLoadingClient(false);
            }
        };
        fetchClient();
        return () => { abort = true };
    }, [editingId]);

    const handleChange = e => { setForm({ ...form, [e.target.name]: e.target.value }); };
    const navigate = useNavigate();

    const handleCreate = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (!form.name || !form.email) {
            alert('Nombre y email son obligatorios');
            return;
        }
        try {
            const url = editingId 
                ? `/api/update_client.php?id=${editingId}`
                : '/api/create_client.php';
            const method = editingId ? 'PUT' : 'POST';
            const response = await authFetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const result = await response.json().catch(() => ({}));
            if (response.ok && result.success) {
                if (!editingId) setForm({ name: '', email: '', phone: '', company: '', rnc: '', address: '', description: '' });
                topTost({ title: editingId ? 'Cliente actualizado' : 'Cliente creado', icon: 'success' });
                setTimeout(() => navigate('/customers/list'), 700);
            } else if (response.status === 401) {
                alert('Sesión expirada. Inicie sesión.');
            } else {
                alert(result.error || 'Error al guardar el cliente');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Error de conexión');
        }
    };

    // Evento externo
    React.useEffect(() => {
        const handler = (ev) => { handleCreate(); };
        window.addEventListener('createCustomer', handler);
        return () => window.removeEventListener('createCustomer', handler);
    }, [form, navigate, editingId]);

    return (
        <div className="tab-pane fade show active" id="profileTab" role="tabpanel">
            <form className="card-body personal-info" onSubmit={handleCreate}>
                <div className="mb-4 d-flex align-items-center justify-content-between">
                    <h5 className="fw-bold mb-0 me-4">
                        <span className="d-block mb-2">Información Personal:</span>
                        <span className="fs-12 fw-normal text-muted text-truncate-1-line">Esta información se muestra públicamente, ¡ten cuidado!</span>
                    </h5>
                    <button id="tabProfileSubmit" type="submit" className="btn btn-sm btn-light-brand" disabled={loadingClient}>{editingId ? 'Guardar Cambios' : 'Agregar Nuevo'}</button>
                </div>
                {editingId && (
                    <div className="mb-3">
                        {loadingClient && <div className="small text-muted">Cargando cliente...</div>}
                        {clientError && <div className="alert alert-danger py-2 mb-0">{clientError}</div>}
                    </div>
                )}
                <Input icon='feather-user' label={'Nombre'} labelId={'nameInput'} placeholder={'Nombre'} name={'name'} value={form.name} onChange={handleChange} />
                <Input icon='feather-mail' label={'Correo Electrónico'} labelId={'emailInput'} placeholder={'Correo Electrónico'} name={'email'} type={'email'} value={form.email} onChange={handleChange} />
                <Input icon='feather-phone' label={'Teléfono'} labelId={'phoneInput'} placeholder={'Teléfono'} name={'phone'} value={form.phone} onChange={handleChange} />
                <Input icon='feather-compass' label={'Empresa'} labelId={'companyInput'} placeholder={'Empresa'} name={'company'} value={form.company} onChange={handleChange} />
                <Input icon='feather-hash' label={'RNC'} labelId={'rncInput'} placeholder={'RNC (solo empresas)'} name={'rnc'} value={form.rnc} onChange={handleChange} />
                <TextArea icon='feather-map-pin' label={'Dirección'} labelId={'addressInput'} placeholder={'Dirección'} name={'address'} value={form.address} onChange={handleChange} />
                <TextArea icon='feather-type' label={'Descripción'} labelId={'descriptionInput'} placeholder={'Descripción'} row='5' name={'description'} value={form.description} onChange={handleChange} />
            </form>
        </div>
    )
}

export default TabProfile