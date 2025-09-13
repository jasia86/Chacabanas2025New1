import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { FiDollarSign, FiDownload, FiEdit, FiFacebook, FiGithub, FiInstagram, FiLinkedin, FiPrinter, FiSend, FiTwitter } from 'react-icons/fi'
import Dropdown from '@/components/shared/Dropdown'
import { findOrder } from '@/utils/orders'
import topTost from '@/utils/topTost'
import { Link } from 'react-router-dom'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'
import ordersService from '@/utils/ordersService'
import ncfService from '@/utils/ncfService'

export const invoiceTempletOptions = [
    { icon: '', label: "Default" },
    { icon: '', label: "Classic" },
    { icon: '', label: "Simple" },
    { icon: '', label: "Modern" },
    { icon: '', label: "Untimate" },
    { icon: '', label: "Essential" },
    { type: "divider" },
    { icon: '', label: "Create Template" },
    { icon: '', label: "Delete Template" },
]

const invoiceServiceData = [
    {
        name: "Adata",
        description: "Modern & Minimal Multipurpose Bootstrap Admin Dashboard",
        price: 50.00,
        quantity: 10,
    },
    {
        name: "Avesta",
        description: "Multipurpose Bootstrap4 Admin Dashboard Template",
        price: 120.00,
        quantity: 10,
    },
    {
        name: "Metrical",
        description: "Multipurpose Bootstrap4 Admin Dashboard Template",
        price: 450.00,
        quantity: 1,
    },
    {
        name: "Avesta",
        description: "Multipurpose Bootstrap4 Admin Dashboard Template",
        price: 120.00,
        quantity: 10,
    },
    {
        name: "Duralux",
        description: "Admin Dashboard & Webapps Template",
        price: 50.00,
        quantity: 10,
    }
]
const useQuery = () => new URLSearchParams(useLocation().search)

const InvoiceView = () => {
    const query = useQuery()
    const navigate = useNavigate()
    const [factura, setFactura] = useState(null)
    const [linkedOrder, setLinkedOrder] = useState(null)
    const [logoDataUrl, setLogoDataUrl] = useState(null)

    const formatDateOnly = (d) => {
        try {
            const date = d ? new Date(d) : null
            if (!date || isNaN(date.getTime())) return ''
            const dd = String(date.getDate()).padStart(2, '0')
            const mm = String(date.getMonth() + 1).padStart(2, '0')
            const yyyy = date.getFullYear()
            return `${dd}/${mm}/${yyyy}`
        } catch (e) { return '' }
    }

    const handleSend = (e) => {
        e.preventDefault()
        if (!factura) return alert('No hay factura seleccionada para enviar')
        const to = factura.clientEmail || ''
        const subject = encodeURIComponent(`Factura ${factura.invoiceNumber || ''}`)
        const body = encodeURIComponent(`Adjunto la factura ${factura.invoiceNumber || ''}.\n\nVer online: ${window.location.origin}/invoices/view?id=${encodeURIComponent(factura.invoiceNumber || factura.id || '')}`)
        window.location.href = `mailto:${to}?subject=${subject}&body=${body}`
    }

    const handlePrint = (e) => {
    e.preventDefault()
    try { document.body.classList.add('noprint-ui') } catch (e) { }
    const cleanup = () => { try { document.body.classList.remove('noprint-ui') } catch (e) { } }
    window.addEventListener('afterprint', cleanup, { once: true })
    window.print()
    }

    const handleAddPayment = (e) => {
        e.preventDefault()
        if (!factura) return alert('No hay factura para asociar el pago')
        const inv = factura.invoiceNumber || factura.id || ''
        const q = []
        if (inv) q.push(`invoiceNumber=${encodeURIComponent(inv)}`)
        if (factura.orderNumber) q.push(`orderNumber=${encodeURIComponent(factura.orderNumber)}`)
        else if (factura.orderCode) q.push(`orderCode=${encodeURIComponent(factura.orderCode)}`)
        navigate(`/payment/create${q.length ? `?${q.join('&')}` : ''}`)
    }

    const handleTogglePaid = (e) => {
        e && e.preventDefault && e.preventDefault()
        if (!factura) return alert('No hay factura seleccionada')
        const isPaid = String(factura.status || '').toLowerCase().includes('pag')
        const newStatus = isPaid ? 'Pendiente' : 'Pagada'

        try {
            const invoices = JSON.parse(localStorage.getItem('facturas') || '[]')
            const idx = invoices.findIndex(x => String(x.id) === String(factura.id) || String(x.invoiceNumber) === String(factura.invoiceNumber))
            if (idx > -1) {
                // If marking as paid and there are remaining payments, add a payment for the outstanding amount
                if (!isPaid && remaining > 0) {
                    const paymentObj = {
                        id: Date.now(),
                        date: new Date().toISOString(),
                        amount: remaining,
                        method: factura.paymentMethod || 'efectivo',
                        note: `Pago registrado al marcar factura como pagada - ${factura.invoiceNumber}`,
                        invoiceNumber: factura.invoiceNumber
                    }

                    if (!invoices[idx].payments) {
                        invoices[idx].payments = []
                    }
                    invoices[idx].payments.push(paymentObj)
                }

                invoices[idx].status = newStatus
                localStorage.setItem('facturas', JSON.stringify(invoices))
                setFactura(invoices[idx])
            }
        } catch (err) {
            console.error(err)
        }

        // update linked order if present
        try {
            if (factura.orderNumber || factura.orderCode || factura.orderId) {
                const orders = JSON.parse(localStorage.getItem('ordenes') || '[]')
                const oidx = orders.findIndex(o => String(o.orderNumber) === String(factura.orderNumber) || String(o.orderCode) === String(factura.orderCode) || String(o.id) === String(factura.orderId))
                if (oidx > -1) {
                    const ord = { ...orders[oidx] }
                    ord.payments = Array.isArray(ord.payments) ? ord.payments.slice() : []
                    const paymentsSum = ord.payments.reduce((a, p) => a + Number(p.amount || 0), 0)
                    const ordTotal = Number(ord.total || factura.total || 0)
                    if (!isPaid) {
                        // marking as paid: add a payment for outstanding amount if any
                        const outstanding = Math.max(0, ordTotal - paymentsSum)
                        if (outstanding > 0) {
                            ord.payments.push({ id: Date.now(), date: new Date().toISOString(), amount: outstanding, method: factura.paymentMethod || 'efectivo', note: `Pago registrado al marcar factura ${factura.invoiceNumber}`, invoiceNumber: factura.invoiceNumber })
                        }
                        ord.balance = 0
                        ord.status = 'Pagada'
                    } else {
                        // marking as pending: recompute balance from existing payments
                        ord.balance = Number((ordTotal - paymentsSum).toFixed(2))
                        ord.status = ord.balance <= 0 ? 'Pagada' : 'Pendiente'
                    }
                    orders[oidx] = ord
                    try { ordersService.saveOrders(orders) } catch (e) { try { const helper = require('@/utils/ordersStorageHelper').default || require('@/utils/ordersStorageHelper'); helper.safeSaveOrders(orders) } catch(err){ localStorage.setItem('ordenes', JSON.stringify(orders)) } }
                }
            }
        } catch (err) { console.error(err) }

        topTost({ title: `Estado actualizado: ${newStatus}`, icon: 'success' })
    }

    // build query to create invoice from this order: prefer orderCode param when available
    const createQuery = factura?.orderCode ? `orderCode=${encodeURIComponent(factura.orderCode)}` : (factura?.orderNumber ? `orderNumber=${encodeURIComponent(factura.orderNumber)}` : '')

    useEffect(() => {
        const id = query.get('id')
        console.log('InvoiceView: Buscando factura con ID:', id)

        // First try to load from API (database)
        const loadFromAPI = async () => {
            try {
                const response = await fetch(`/api/get_factura.php?id=${encodeURIComponent(id)}`)
                if (response.ok) {
                    const apiFactura = await response.json()
                    console.log('InvoiceView: Factura cargada desde API:', apiFactura)
                    setFactura(apiFactura)
                    return
                }
            } catch (error) {
                console.warn('Error loading from API, falling back to localStorage:', error)
            }

            // Fallback to localStorage
            const invoices = JSON.parse(localStorage.getItem('facturas') || '[]')
            console.log('InvoiceView: Facturas en localStorage:', invoices.length)
            let f = invoices.find(x => String(x.id) === String(id) || String(x.invoiceNumber) === String(id))
            console.log('InvoiceView: Factura encontrada en localStorage:', f)
            try {
                if (f && !f.logo) {
                    const logos = JSON.parse(localStorage.getItem('logos') || '{}')
                    const key = f.invoiceNumber || String(f.id)
                    if (logos[key]) {
                        f = { ...f, logo: logos[key] }
                    }
                }
            } catch (e) { /* ignore */ }
            setFactura(f || null)
        }

        loadFromAPI()
    }, [query])

    // when factura is loaded or changes, try to load linked order so invoice reflects latest order payments
    useEffect(() => {
        try {
            if (!factura) { setLinkedOrder(null); return }
            const orders = JSON.parse(localStorage.getItem('ordenes') || '[]')
            const ord = findOrder(orders, { orderId: factura.orderId, orderCode: factura.orderCode, orderNumber: factura.orderNumber })
            setLinkedOrder(ord || null)
        } catch (e) { setLinkedOrder(null) }
    }, [factura])

    // try to load a public fallback logo and convert to dataURL to avoid CORS issues with html2canvas
    useEffect(() => {
        let mounted = true
        const tryLoad = async () => {
            // if factura or linkedOrder already provide a logo, skip
            if (factura?.logo || linkedOrder?.logo) return
            try {
                const resp = await fetch('/images/logo-abbr.png')
                if (!mounted || !resp.ok) return
                const blob = await resp.blob()
                const reader = new FileReader()
                reader.onload = (ev) => {
                    if (!mounted) return
                    setLogoDataUrl(ev.target.result)
                }
                reader.readAsDataURL(blob)
            } catch (e) {
                // ignore; logoDataUrl stays null
            }
        }
        tryLoad()
        return () => { mounted = false }
    }, [factura, linkedOrder])
    
    // derive items and totals from the loaded factura (fallback to empty array, not sample data)
    const items = Array.isArray(factura?.items) && factura.items.length > 0 ? factura.items : []
    const subTotalPrice = items.reduce((acc, it) => acc + ((Number(it.price || it.unitPrice || 0) * Number(it.qty || it.quantity || 0)) || 0), 0)
    const discountPercent = factura?.discountPercent !== undefined ? Number(factura.discountPercent || 0) : 0

    const discountAmount = factura?.discountAmount !== undefined ? Number(factura.discountAmount) : Number(((subTotalPrice * (Number(discountPercent || 0) / 100)) || 0).toFixed(2))
    const taxableBase = Number((subTotalPrice - (discountAmount || 0)).toFixed(2))
    const TAX_RATE = 0.18
    const taxAmount = factura?.tax !== undefined ? Number(factura.tax) : (taxableBase * TAX_RATE)
    const grandTotal = factura?.total !== undefined ? Number(factura.total) : (taxableBase + taxAmount)

    // payments sum from factura payments (database) or linked order payments - prioritize database payments
    const paymentsSum = (() => {
        // If API already calculated paidAmount use it (ensures consistency para NCF)
        if (factura?.paidAmount !== undefined) return Number(factura.paidAmount)
        if (factura?.paid_amount !== undefined) return Number(factura.paid_amount)
        if (factura?.pagos && Array.isArray(factura.pagos) && factura.pagos.length > 0) {
            return factura.pagos.reduce((a,p) => a + Number(p.amount || 0), 0)
        }
        if (linkedOrder?.payments && Array.isArray(linkedOrder.payments) && linkedOrder.payments.length > 0) {
            return linkedOrder.payments.reduce((a,p) => a + Number(p.amount || 0), 0)
        }
        return 0
    })()

    // Get payments array for display - prioritize database payments
    const paymentsArray = (() => {
        if (factura?.pagos && Array.isArray(factura.pagos) && factura.pagos.length > 0) {
            return factura.pagos
        }
        if (linkedOrder?.payments && Array.isArray(linkedOrder.payments) && linkedOrder.payments.length > 0) {
            return linkedOrder.payments
        }
        return []
    })()

    // determine order/ invoice total base - prefer factura total, then linked order, then computed
    const ordTotal = Number(factura?.total !== undefined ? factura.total : (linkedOrder?.total !== undefined ? linkedOrder.total : grandTotal || 0))

    // Calculate remaining balance correctly
    const remaining = (() => {
        if (factura?.pendingAmount !== undefined) return Number(factura.pendingAmount)
        if (factura?.pending_amount !== undefined) return Number(factura.pending_amount)
        return Number(Math.max(0, ordTotal - paymentsSum).toFixed(2))
    })()

    console.log('InvoiceView Debug:', {
        facturaTotal: factura?.total,
        linkedOrderTotal: linkedOrder?.total,
        grandTotal,
        ordTotal,
        paymentsSum,
        remaining,
        itemsCount: items.length,
        subTotalPrice,
        facturaPayments: factura?.pagos || [],
        linkedOrderPayments: linkedOrder?.payments || [],
        paymentsArray: paymentsArray
    })

    // client display values: prefer factura fields, then linkedOrder fallbacks
    const clientDisplay = {
        name: factura?.clientName || linkedOrder?.clientName || '',
        email: factura?.clientEmail || linkedOrder?.clientEmail || '',
        phone: factura?.clientPhone || factura?.clientPhoneNumber || linkedOrder?.clientPhone || linkedOrder?.clientPhoneNumber || '',
        address: factura?.clientAddress || linkedOrder?.clientAddress || '',
        address2: factura?.clientAddress2 || linkedOrder?.clientAddress2 || '',
        rnc: factura?.clientRnc || linkedOrder?.clientRnc || '',
        country: factura?.clientCountry || linkedOrder?.clientCountry || ''
    }

    const handleDownloadPdf = async () => {
        try {
            // hide app chrome during capture to avoid flags/profile/bell showing in PDF
            try { document.body.classList.add('noprint-ui') } catch (e) { }
            const el = document.querySelector('.card.invoice-container')
            if (!el) return

            // increase scale for better text clarity (use devicePixelRatio for sharper results)
            const scale = Math.max(4, (window.devicePixelRatio || 1) * 4)
            const canvas = await html2canvas(el, {
                scale,
                backgroundColor: '#ffffff',
                useCORS: true,
                allowTaint: false,
                scrollY: -window.scrollY,
                windowWidth: document.documentElement.scrollWidth,
                windowHeight: document.documentElement.scrollHeight,
            })

            const pdf = new jsPDF('p', 'mm', 'a4')
            const pdfWidth = pdf.internal.pageSize.getWidth()
            const pdfHeight = pdf.internal.pageSize.getHeight()

            // fixed margins (mm) for readable A4 — reduced to increase usable area
            const margins = { top: 5, right: 5, bottom: 5, left: 5 }
            const contentWidthMm = Math.max(1, pdfWidth - margins.left - margins.right)
            const contentHeightMm = Math.max(1, pdfHeight - margins.top - margins.bottom)

            const imgWidthPx = canvas.width
            const imgHeightPx = canvas.height

            // px per mm for the desired content width
            const pxPerMm = imgWidthPx / contentWidthMm
            const pageHeightPx = Math.floor(contentHeightMm * pxPerMm)

            let position = 0
            let pageCount = 0
            const MIN_CHUNK_MM = 1 // do not render slices smaller than 1mm
            const MIN_CHUNK_PX = Math.ceil(pxPerMm * MIN_CHUNK_MM)
            while (position < imgHeightPx) {
                const remainingPx = imgHeightPx - position
                const chunkHeight = Math.min(pageHeightPx, remainingPx)

                // if the remaining slice is tiny (likely whitespace), skip it to avoid an extra blank page
                if (chunkHeight <= MIN_CHUNK_PX) {
                    break
                }

                const pageCanvas = document.createElement('canvas')
                pageCanvas.width = imgWidthPx
                pageCanvas.height = chunkHeight
                const ctx = pageCanvas.getContext('2d')
                // draw the current slice of the full canvas onto the page canvas
                ctx.drawImage(canvas, 0, position, imgWidthPx, chunkHeight, 0, 0, imgWidthPx, chunkHeight)

                const pageData = pageCanvas.toDataURL('image/png')
                const pageHeightMm = (chunkHeight / pxPerMm)

                if (pageCount > 0) pdf.addPage()
                // place image at left/top margins
                pdf.addImage(pageData, 'PNG', margins.left, margins.top, contentWidthMm, pageHeightMm)

                position += chunkHeight
                pageCount += 1
            }

            const client = factura?.clientName ? String(factura.clientName).replace(/\s+/g, '_') : 'CLIENTE'
            const inv = factura?.invoiceNumber || 'INV-00000'
            const filename = `Factura_${client}_${inv}.pdf`
            pdf.save(filename)
        } catch (err) {
            console.error('PDF generation failed', err)
            alert('Error generando PDF, se abrirá el diálogo de impresión como alternativa.')
            window.print()
        }
        finally {
            try { document.body.classList.remove('noprint-ui') } catch (e) { }
        }
    }

    return (
        <div className="col-lg-12">
            <div className="card invoice-container">
                <div className="card-header">
                    <div className="d-flex align-items-center">
                                {
                                    (() => {
                                        const logoSrc = factura?.logo || linkedOrder?.logo || logoDataUrl || '/images/logo-abbr.png'
                                        return (
                                            <img src={logoSrc} alt="logo" style={{ height: 48, width: 160, objectFit: 'contain', marginRight: 12 }} />
                                        )
                                    })()
                                }
                                <h2 className="fs-16 fw-700 text-truncate-1-line mb-0 mb-sm-1">ChacabanasRD</h2>
                        <Dropdown
                            dropdownItems={invoiceTempletOptions}
                            dropdownParentStyle={"d-none d-sm-block"}
                            triggerClass='dropdown-toggle d-flex align-items-center fs-11 fw-400 text-muted me-2'
                            triggerPosition={"0, 25"}
                            triggerText={"Invoice Templates"}
                            triggerIcon={" "}
                            isAvatar={false}
                            dropdownPosition='dropdown-menu-start'
                        />
                    </div>
                    <div className="d-flex align-items-center justify-content-center">
                            {/* PDF settings removed - using fixed margins for readable A4 output */}
                        <a href="#" className="d-flex me-1" data-alert-target="invoicSendMessage" onClick={handleSend}>
                                <div className="avatar-text avatar-md" data-bs-toggle="tooltip" data-bs-trigger="hover" title="Enviar factura">
                                <FiSend strokeWidth={1.6} size={12} />
                            </div>
                        </a>
                        <a href="#" className="d-flex me-1 printBTN" onClick={handlePrint}>
                                <div className="avatar-text avatar-md" data-bs-toggle="tooltip" data-bs-trigger="hover" title="Imprimir factura">
                                <FiPrinter strokeWidth={1.6} size={12} />
                            </div>
                        </a>
                        <a href="#" className="d-flex me-1" onClick={handleAddPayment}>
                                <div className="avatar-text avatar-md" data-bs-toggle="tooltip" data-bs-trigger="hover" title="Agregar pago">
                                <FiDollarSign strokeWidth={1.6} size={12} />
                            </div>
                        </a>
                        {/* Download button removed per request */}
                        <Link to={`/invoices/create${createQuery ? `?${createQuery}` : ''}`} className="d-flex me-1">
                                <div className="avatar-text avatar-md" data-bs-toggle="tooltip" data-bs-trigger="hover" title="Editar factura">
                                <FiEdit strokeWidth={1.6} size={12} />
                            </div>
                        </Link>
                    </div>
                </div>
                <div className="card-body p-0">
                    <div className="px-4 pt-4">
                        <div className="d-sm-flex align-items-center justify-content-between">
                            <div>
                                <div className="fs-24 fw-bolder font-montserrat-alt text-uppercase">{factura?.clientName || linkedOrder?.clientName || ''}</div>
                                <address className="text-muted">
                                    {clientDisplay.address ? <>{clientDisplay.address}<br/></> : null}
                                    {clientDisplay.address2 ? <>{clientDisplay.address2}<br/></> : null}
                                    {clientDisplay.rnc ? <>RNC: {clientDisplay.rnc}</> : null}
                                </address>
                                <div className="d-flex gap-2">
                                    <a href="#" className="avatar-text avatar-sm">
                                        <FiFacebook strokeWidth={1.6} />
                                    </a>
                                    <a href="#" className="avatar-text avatar-sm">
                                        <FiTwitter />
                                    </a>
                                    <a href="#" className="avatar-text avatar-sm">
                                        <FiInstagram />
                                    </a>
                                    <a href="#" className="avatar-text avatar-sm">
                                        <FiLinkedin />
                                    </a>
                                    <a href="#" className="avatar-text avatar-sm">
                                        <FiGithub />
                                    </a>
                                </div>
                            </div>
                            <div className="lh-lg pt-3 pt-sm-0">
                                <h2 className="fs-4 fw-bold text-primary">Orden de Producción</h2>
                                <div>
                                    <span className="fw-bold text-dark">Factura: </span>
                                    <span className="fw-bold text-primary">{factura?.invoiceNumber || 'INV-00004'}</span>
                                </div>
                                {factura?.ncf && (
                                    <div>
                                        <span className="fw-bold text-dark">NCF: </span>
                                        <span className="fw-bold text-success">{factura.ncf}</span>
                                    </div>
                                )}
                                <div>
                                    <span className="fw-bold text-dark">Fecha de vencimiento: </span>
                                    <span className="text-muted">{factura?.dueDate ? formatDateOnly(factura.dueDate) : ''}</span>
                                </div>
                                <div>
                                    <span className="fw-bold text-dark">Fecha de emisión: </span>
                                    <span className="text-muted">{factura?.issueDate ? formatDateOnly(factura.issueDate) : ''}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <hr className="border-dashed" />
                    <div className="px-4 py-sm-5">
                        <div className="d-sm-flex gap-4 justify-content-center">
                                <div className="text-sm-end">
                                <h2 className="fs-16 fw-bold text-dark mb-3">Facturado a:</h2>
                                <address className="text-muted lh-lg">
                                    {clientDisplay.name ? <>{clientDisplay.name}<br/></> : null}
                                    {clientDisplay.email ? <>Email: {clientDisplay.email}<br/></> : null}
                                    {clientDisplay.phone ? <>Tel: {clientDisplay.phone}<br/></> : null}
                                    {clientDisplay.address ? <>{clientDisplay.address}<br/></> : null}
                                    {clientDisplay.address2 ? <>{clientDisplay.address2}<br/></> : null}
                                    {clientDisplay.rnc ? <>RNC: {clientDisplay.rnc}<br/></> : null}
                                    {clientDisplay.country ? <>{clientDisplay.country}</> : null}
                                </address>
                            </div>
                            <div className="border-end border-end-dashed border-gray-500 d-none d-sm-block"></div>
                            <div className="mt-4 mt-sm-0">
                                <h2 className="fs-16 fw-bold text-dark mb-3">Detalles de pago:</h2>
                                <div className="text-muted lh-lg">
                                    {
                                        (() => {
                                            const currency = factura?.currency || 'USD'
                                            const status = factura?.status || (remaining <= 0 ? 'Pagada' : 'Pendiente')
                                            const cardHolder = factura?.cardHolder || factura?.clientName || ''
                                            const pm = factura?.paymentMethod || ''
                                            const pmMap = {
                                                efectivo: 'Efectivo',
                                                transferencia: 'Transferencia Bancaria',
                                                tarjeta: 'Tarjeta de Crédito'
                                            }
                                            const pmLabel = pmMap[pm] || (pm ? String(pm).charAt(0).toUpperCase() + String(pm).slice(1) : '')
                                            return (
                                                <>
                                                    {/* linked order payment summary: show advance (payments sum) and remaining balance */}
                                                    <div>
                                                        <span className="text-muted">Avance (pagos registrados):</span>
                                                        <span className="fw-bold text-dark"> ${paymentsSum.toFixed(2)} {currency}</span>
                                                    </div>
                                                    <div>
                                                        <span className="text-muted">Restante:</span>
                                                        <span className={`fw-bold ${remaining <= 0 ? 'text-success' : 'text-warning'}`}>
                                                            ${remaining.toFixed(2)} {currency}
                                                        </span>
                                                    </div>

                                                    <div>
                                                        <span className="text-muted">Total pendiente:</span>
                                                        <span className="fw-bold text-dark"> ${remaining.toFixed(2)} {currency}</span>
                                                    </div>
                                                    <div>
                                                        <span className="text-muted">Estado del pago:</span>
                                                            <span className={`fw-bold ${status.toLowerCase().includes('pend') ? 'text-warning' : 'text-success'}`}> {status}</span>
                                                            <button className="btn btn-sm btn-outline-secondary ms-2" onClick={handleTogglePaid}>{status.toLowerCase().includes('pag') ? 'Marcar como pendiente' : 'Marcar como pagada'}</button>
                                                    </div>
                                                    <div>
                                                        <span className="text-muted">Titular:</span>
                                                        <span className="fw-bold text-dark"> {cardHolder}</span>
                                                    </div>
                                                    <div>
                                                        <span className="text-muted">Método de pago:</span>
                                                        <span className="fw-bold text-dark"> {pmLabel || '—'}</span>
                                                    </div>
                                                </>
                                            )
                                        })()
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                    <hr className="border-dashed mb-0" />
                    <div className="table-responsive">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Service</th>
                                    <th>Rate</th>
                                    <th>QTY</th>
                                    <th>Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {
                                    items.length > 0 ? items.map((it, index) => (
                                        <tr key={index}>
                                            <td>
                                                <a href="#">{it.product || it.name} </a>
                                                {it.description ? <div className="text-muted fs-12">{it.description}</div> : null}
                                            </td>
                                            <td>${(it.price || 0).toFixed ? (it.price||0).toFixed(2) : it.price}</td>
                                            <td>{it.qty || it.quantity}</td>
                                            <td className="text-dark fw-semibold">${(((it.qty || it.quantity || 0) * (it.price || 0))).toFixed ? (((it.qty || it.quantity || 0) * (it.price || 0))).toFixed(2) : (it.qty || it.quantity) * (it.price || 0)}</td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="4" className="text-center text-muted py-4">
                                                No hay productos en esta factura
                                            </td>
                                        </tr>
                                    )
                                }

                                <tr>
                                    <td colSpan="3"></td>
                                    <td className="fw-semibold text-dark bg-gray-100 text-lg-end">Subtotal</td>
                                    <td className="fw-bold text-dark bg-gray-100">+ ${subTotalPrice.toFixed(2)}</td>
                                </tr>
                                {/* removed duplicate Pagado row: final Total row will show pagado */}
                                {
                                    (discountAmount && Number(discountAmount) > 0) && (
                                        <tr>
                                            <td colSpan="3"></td>
                                            <td className="fw-semibold text-dark bg-gray-100 text-lg-end">Descuento</td>
                                            <td className="fw-bold text-success bg-gray-100">- ${Number(discountAmount).toFixed(2)}</td>
                                        </tr>
                                    )
                                }
                                <tr>
                                    <td colSpan="3"></td>
                                    <td className="fw-semibold text-dark bg-gray-100 text-lg-end">ITBS estimado (18%)</td>
                                    <td className="fw-bold text-dark bg-gray-100">+ ${taxAmount.toFixed(2)}</td>
                                </tr>
                                <tr>
                                    <td colSpan="3"></td>
                                    <td className="fw-semibold text-dark bg-gray-100 text-lg-end">TOTAL</td>
                                    <td className="fw-bolder text-dark bg-gray-100">= ${grandTotal.toFixed(2)}</td>
                                </tr>
                                <tr>
                                    <td colSpan="3"></td>
                                    <td className="fw-semibold text-dark bg-gray-100 text-lg-end">Pagado</td>
                                    <td className="fw-bold text-success bg-gray-100">- ${paymentsSum.toFixed(2)}</td>
                                </tr>
                                <tr>
                                    <td colSpan="3"></td>
                                    <td className="fw-semibold text-dark bg-gray-100 text-lg-end">Total pendiente</td>
                                    <td className="fw-bolder text-dark bg-gray-100">= ${remaining.toFixed(2)}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <hr className="border-dashed mt-0" />
                    <div className="px-4 pt-4 d-sm-flex align-items-start justify-content-between">
                        <div className="mb-5 mb-sm-0" style={{maxWidth: '65%'}}>
                            <h6 className="fs-13 fw-bold mb-3">Información de Pago</h6>
                            <p className="mb-2">Pagos, cheques o transferencias a nombre de <strong>HMLS Chacabanas Rd</strong>, Cuenta Ahorro <strong>Banco de Reservas No. 9601999461</strong>.</p>

                                <div className="mt-3">
                                <h6 className="fs-13 fw-bold mb-2">Detalles Bancarios</h6>
                                <div className="d-flex gap-4 flex-column fs-13">
                                    <div>
                                        <div className="fw-bold">Banco de Reservas</div>
                                        <div>Cuenta Ahorros RD $</div>
                                        <div>No. 9601999461</div>
                                    </div>
                                    <div>
                                        <div className="fw-bold">Banco Santa Cruz</div>
                                        <div>Cuenta Ahorros RD $</div>
                                        <div>No. 11082000026639</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="text-center">
                            {/* keep account info in DOM but hidden so it doesn't render/print */}
                            <img
                                src="/images/general/signature.png"
                                className="img-fluid wd-100 d-none"
                                alt="signature"
                                aria-hidden="true"
                                data-account-manager="Account Manager"
                                data-account-date="26 MAY 2024, 10:35PM"
                                style={{ display: 'none' }}
                            />
                        </div>
                    </div>
                    {/* Footer visible on printed/downloaded PDF */}
                    <div className="px-4 pt-4">
                        <div className="text-end text-muted">
                            Chacabanas | Camisas | Uniformes<br/>
                            Tel. 809-726-3081 | 809-726-3082 | L-V 8am - 5pm S-9am - 2pm<br/>
                            Dirección 📍Av. México
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default InvoiceView