import React, { useEffect, useState } from 'react'
import { formatDate } from '@/utils/formatDate'
import { formatCurrency } from '@/utils/format'
import { Link } from 'react-router-dom';
import { FiAlertOctagon, FiArchive, FiClock, FiEdit3, FiEye, FiMoreHorizontal, FiPrinter, FiTrash2 } from 'react-icons/fi'
import Dropdown from '@/components/shared/Dropdown';
import { paymentTableData } from '@/utils/fackData/paymentTableData';
import Table from '@/components/shared/table/Table';


const actions = [
  { label: "Edit", icon: <FiEdit3 /> },
  { label: "Print", icon: <FiPrinter /> },
  { label: "Remind", icon: <FiClock /> },
  { type: "divider" },
  { label: "Archive", icon: <FiArchive /> },
  { label: "Report Spam", icon: <FiAlertOctagon />, },
  { type: "divider" },
  { label: "Delete", icon: <FiTrash2 />, },
];


const PaymentTable = () => {
  const columns = [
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
      accessorKey: 'invoice',
      header: () => 'Invoice',
      cell: (info) => <a href='#' className='fw-bold'>{info.getValue()}</a>
    },
    {
      accessorKey: 'client',
      header: () => 'Client',
      cell: (info) => {
        const roles = info.getValue();
        return (
          <a href="#" className="hstack gap-3">
            {
              roles?.img ?
                <div className="avatar-image avatar-md">
                  <img src={roles?.img} alt="" className="img-fluid" />
                </div>
                :
                <div className="text-white avatar-text user-avatar-text avatar-md">{roles?.name.substring(0, 1)}</div>
            }
            <div>
              <span className="text-truncate-1-line">{roles?.name}</span>
              <small className="fs-12 fw-normal text-muted">{roles?.email}</small>
            </div>
          </a>
        )
      }
    },
    {
      accessorKey: 'amount',
      header: () => 'Amount',
      meta: {
        className: "fw-bold text-dark"
      }
    },
    {
      accessorKey: 'date',
      header: () => 'Date',
    },
    {
      accessorKey: 'transaction',
      header: () => 'Transaction',
      cell: (info) => <a href=''>{info.getValue()}</a>
    },
    {
      accessorKey: 'status',
      header: () => 'Status',
      cell: (info) => <div className={`badge ${info.getValue().color}`}>{info.getValue().content}</div>
    },
    {
      accessorKey: 'actions',
      header: () => "Actions",
      cell: info => (
        <div className="hstack gap-2 justify-content-end">
          <Link to="/payment/view" className="avatar-text avatar-md">
            <FiEye />
          </Link>
          <Dropdown dropdownItems={actions} triggerIcon={<FiMoreHorizontal />} triggerClass='avatar-md' triggerPosition={"0,21"} />
        </div>
      ),
      meta: {
        headerClassName: 'text-end'
      }
    },
  ]
  const [tableData, setTableData] = useState([])
  const [allData, setAllData] = useState([])

  useEffect(() => {
    const loadPayments = async () => {
      try {
        const response = await fetch('/api/get_pagos.php');
        if (response.ok) {
          const payments = await response.json();
          console.log('--- PaymentTable Debug ---')
          console.log('[PaymentTable] loaded payments from API (length):', Array.isArray(payments) ? payments.length : 'invalid')

          const mapped = payments.map(p => {
            const client = {
              name: p.cliente_name || p.clientName || '',
              email: '',
              img: ''
            }

            const amountNumber = Number(p.amount || 0)
            const amountLabel = `$${amountNumber.toLocaleString('es-DO', {minimumFractionDigits: 2})}`
            const dateLabel = p.paymentDate ? new Date(p.paymentDate).toLocaleDateString('es-ES') : ''

            return {
              id: p.id,
              invoice: p.orderCode || `ORD-${p.orden_id}`,
              client,
              transaction: `TX-${p.id}`,
              amount: amountLabel,
              date: dateLabel,
              _rawDate: p.paymentDate,
              status: { content: 'Paid', color: 'bg-soft-success text-success' }
            }
          })

          setAllData(mapped)
          setTableData(mapped)
          console.log('[PaymentTable] mapped payments length:', mapped.length)
        } else {
          console.error('Error fetching payments')
          setAllData([])
          setTableData([])
        }
      } catch (e) {
        console.error('Error loading payments:', e)
        setAllData([])
        setTableData([])
      }
    }

    loadPayments()
  }, [])

  useEffect(() => {
    const handler = (e) => {
      const filter = e?.detail || {}
      const filtered = applyFilter(allData.length ? allData : paymentTableData, filter)
      setTableData(filtered)
    }
    window.addEventListener('paymentsFilterChanged', handler)
    return () => window.removeEventListener('paymentsFilterChanged', handler)
  }, [allData])

  const applyFilter = (data, filter) => {
    if (!filter || (!filter.month && !filter.year)) return data
    return (data || []).filter(r => {
      // try to parse raw date from the 'date' formatted field or from original source if present
      const raw = r._rawDate || r.date || ''
      const d = new Date(raw)
      if (isNaN(d.getTime())) return true // if unparseable, keep it
      if (filter.month !== '' && String(d.getMonth()) !== String(filter.month)) return false
      if (filter.year !== '' && String(d.getFullYear()) !== String(filter.year)) return false
      return true
    })
  }

  return (
    <>
      <Table data={tableData} columns={columns} />
    </>
  )
}

export default PaymentTable