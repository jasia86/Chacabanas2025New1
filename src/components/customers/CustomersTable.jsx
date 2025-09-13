import React, { memo, useEffect, useState } from 'react'
import { authFetch } from '@/utils/authFetch'
import Table from '@/components/shared/table/Table';
import { FiAlertOctagon, FiArchive, FiClock, FiEdit3, FiEye, FiMoreHorizontal, FiMoreVertical, FiPrinter, FiSend, FiTrash2 } from 'react-icons/fi'
import Dropdown from '@/components/shared/Dropdown';
import SelectDropdown from '@/components/shared/SelectDropdown';
import Select from 'react-select'
import { Link } from 'react-router-dom';
import { customersTableData } from '@/utils/fackData/customersTableData';
import { formatDate } from '@/utils/formatDate'
import { customerListStatusOptions, customerListTagsOptions } from '@/utils/options';
import topTost from '@/utils/topTost'


const actions = [
    { 
        label: "Edit", 
        icon: <FiEdit3 />, 
        action: (row) => {
            window.location.href = `/customers/create?id=${row.id}`;
        }
    },
    { label: "Print", icon: <FiPrinter /> },
    { label: "Remind", icon: <FiClock /> },
    { type: "divider" },
    { label: "Archive", icon: <FiArchive /> },
    { label: "Report Spam", icon: <FiAlertOctagon />, },
    { type: "divider" },
    { label: "Delete", icon: <FiTrash2 />, },
];

const TableCell = memo(({ options, defaultSelect }) => {
    const [selectedOption, setSelectedOption] = useState(null);

    return (
        <SelectDropdown
            options={options}
            defaultSelect={defaultSelect}
            selectedOption={selectedOption}
            onSelectOption={(option) => setSelectedOption(option)}
        />
    );
});



const CustomersTable = () => {
    const [tableData, setTableData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const handleDelete = async (id) => {
        if (!id) return;
        const ok = window.confirm('¿Eliminar cliente? Esta acción no se puede deshacer.');
        if (!ok) return;
        
        try {
            const response = await fetch(`/api/delete_client.php?id=${id}`, {
                method: 'DELETE',
            });
            const result = await response.json();
            
            if (response.ok && result.success) {
                setTableData(prev => prev.filter(r => String(r.id) !== String(id)));
                topTost({ title: 'Cliente eliminado', icon: 'success' });
            } else {
                alert(result.error || 'Error eliminando cliente');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Error de conexión');
        }
    }

    useEffect(() => {
        const fetchClients = async () => {
            try {
                setLoading(true);
                setError(null);
                console.log('Intentando cargar clientes desde API...');

                const response = await authFetch('/api/get_clients.php');
                console.log('Respuesta de API:', response);

                if (response.ok) {
                    const clients = await response.json();
                    console.log('Clientes recibidos:', clients.length);

                    const tags = customerListTagsOptions;
                    const status = customerListStatusOptions;
                    const mapped = clients.map((c, idx) => ({
                        id: c.id,
                        customer: { name: c.name, img: '' },
                        email: c.email,
                        group: { tags, defaultSelect: [] },
                        phone: c.phone,
                        rnc: c.rnc,
                        search: `${c.name} ${c.email} ${c.phone} ${c.rnc}`.trim(),
                        date: formatDate(c.created_at),
                        status: { status, defaultSelect: c.status || 'active' }
                    }));
                    setTableData(mapped);
                } else {
                    const errorText = await response.text();
                    console.error('Error en respuesta:', response.status, errorText);
                    setError(`Error ${response.status}: ${errorText}`);
                }
            } catch (e) {
                console.error('Error cargando clientes:', e);
                setError(`Error de conexión: ${e.message}`);
            } finally {
                setLoading(false);
            }
        };
        fetchClients();
    }, []);

    const columns = [
        // hidden search column so globalFilter can match name/email/phone/rnc
        {
            accessorKey: 'search',
            header: () => null,
            cell: () => null,
            meta: { className: 'd-none', headerClassName: 'd-none' }
        },
        {
            accessorKey: 'id',
            header: ({ table }) => {
                const checkboxRef = React.useRef(null);
                useEffect(() => {
                    if (checkboxRef.current) {
                        checkboxRef.current.indeterminate = table.getIsSomeRowsSelected();
                    }
                }, [table.getIsSomeRowsSelected()]);
                return (
                    <input
                        type="checkbox"
                        className="custom-table-checkbox"
                        ref={checkboxRef}
                        checked={table.getIsAllRowsSelected()}
                        onChange={table.getToggleAllRowsSelectedHandler()}
                    />
                );
            },
            cell: ({ row }) => (
                <input
                    type="checkbox"
                    className="custom-table-checkbox"
                    checked={row.getIsSelected()}
                    disabled={!row.getCanSelect()}
                    onChange={row.getToggleSelectedHandler()}
                />
            ),
            meta: {
                headerClassName: 'width-30',
            },
        },
        {
            accessorKey: 'customer',
            header: () => 'Cliente',
            cell: (info) => {
                const roles = info.getValue();
                // try to surface more data (email, rnc, phone) if name is missing or generic
                const row = info.row.original || {};
                const email = row.email || '';
                const phone = row.phone || '';
                const rnc = row.rnc || '';
                let displayName = roles?.name || '';
                if (!displayName || displayName.toLowerCase() === 'cliente') {
                    if (email) displayName = email.split('@')[0];
                    else if (row.company) displayName = row.company;
                    else if (phone) displayName = phone;
                    else if (rnc) displayName = rnc;
                    else displayName = 'Cliente';
                }
                const initial = (displayName && displayName.substring(0, 1)) || (email && email.substring(0, 1)) || 'C';
                const secondary = email || rnc || phone || '';
                return (
                    <a href="#" className="hstack gap-3">
                        {
                            roles?.img ?
                                <div className="avatar-image avatar-md">
                                    <img src={roles?.img} alt="" className="img-fluid" />
                                </div>
                                :
                                <div className="text-white avatar-text user-avatar-text avatar-md">{initial}</div>
                        }
                        <div>
                            <span className="text-truncate-1-line">{displayName}</span>
                            {secondary ? <div className="fs-12 text-muted">{secondary}</div> : null}
                        </div>
                    </a>
                )
            }
        },
        {
            accessorKey: 'email',
            header: () => 'Correo Electrónico',
            cell: (info) => <a href="apps-email.html">{info.getValue()}</a>
        },
        {
            accessorKey: 'rnc',
            header: () => 'RNC',
            cell: (info) => <span>{info.getValue()}</span>
        },
        
        {
            accessorKey: 'phone',
            header: () => 'Teléfono',
            cell: (info) => <a href="tel:">{info.getValue()}</a>
        },
        {
            accessorKey: 'date',
            header: () => 'Fecha',
        },
        {
            accessorKey: 'status',
            header: () => 'Estado',
            cell: (info) => <TableCell options={info?.getValue().status} defaultSelect={info?.getValue().defaultSelect} />
        },
        {
            accessorKey: 'actions',
            header: () => "Acciones",
            cell: info => (
                <div className="hstack gap-2 justify-content-end">
                    <Link to={`/customers/create?id=${info.row.original.id}`} className="avatar-text avatar-md">
                        <FiEdit3 />
                    </Link>
                    <Dropdown 
                        dropdownItems={actions} 
                        triggerClass='avatar-md' 
                        triggerPosition={"0,21"} 
                        triggerIcon={<FiMoreHorizontal />} 
                        onClick={(label, id) => {
                            const action = actions.find(a => a.label === label);
                            if (action && action.action) {
                                action.action(info.row.original);
                            }
                        }}
                    />
                    <button type="button" onClick={() => handleDelete(info.row.original.id)} className="avatar-text avatar-md btn btn-link text-danger p-0" title="Eliminar">
                        <FiTrash2 />
                    </button>
                </div>
            ),
            meta: {
                headerClassName: 'text-end'
            }
        },
    ]

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Cargando...</span>
                </div>
                <div className="mt-2">Cargando clientes...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-5">
                <div className="text-danger mb-3">
                    <FiAlertOctagon size={48} />
                </div>
                <h5>Error al cargar clientes</h5>
                <p className="text-muted">{error}</p>
                <button
                    className="btn btn-primary"
                    onClick={() => window.location.reload()}
                >
                    Reintentar
                </button>
            </div>
        );
    }

    return (
        <div>
            <Table data={tableData} columns={columns} />
        </div>
    )
}

export default CustomersTable