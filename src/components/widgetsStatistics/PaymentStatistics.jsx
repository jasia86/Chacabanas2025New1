import React from 'react'
import getIcon from '@/utils/getIcon';

const computeStatsFromPayments = (payments) => {
    if (!Array.isArray(payments) || payments.length === 0) return null
    const total = payments.length
    const paid = payments.filter(p => String(p.status || '').toLowerCase().includes('paid') || Number(p.amount || 0) > 0).length
    const unpaid = payments.filter(p => !String(p.status || '').toLowerCase().includes('paid') && Number(p.amount || 0) === 0).length
    const overdue = payments.filter(p => String(p.status || '').toLowerCase().includes('over') || false).length
    const draft = payments.filter(p => String(p.status || '').toLowerCase().includes('draft') || false).length

    return [
        { status: 'Paid', total, completed: paid, percentage: Math.round((paid / total) * 10000) / 100, icon: 'feather-arrow-up', color: 'success' },
        { status: 'Unpaid', total, completed: unpaid, percentage: Math.round((unpaid / total) * 10000) / 100, icon: 'feather-arrow-down', color: 'danger' },
        { status: 'Overdue', total, completed: overdue, percentage: Math.round((overdue / total) * 10000) / 100, icon: 'feather-arrow-up', color: 'success' },
        { status: 'Draft', total, completed: draft, percentage: Math.round((draft / total) * 10000) / 100, icon: 'feather-arrow-down', color: 'danger' }
    ]
}

const fallbackData = [
    { status: "Paid", total: 100, completed: 78, percentage: 36.85, icon: "feather-arrow-up", color: "success" },
    { status: "Unpaid", total: 50, completed: 38, percentage: 23.45, icon: "feather-arrow-down", color: "danger" },
    { status: "Overdue", total: 30, completed: 15, percentage: 25.44, icon: "feather-arrow-up", color: "success" },
    { status: "Draft", total: 10, completed: 3, percentage: 12.68, icon: "feather-arrow-down", color: "danger" }
];

const PaymentStatistics = ({ payments }) => {
    const paymentData = computeStatsFromPayments(payments) || fallbackData
    return (
        <>
            {paymentData.map(({ status, total, completed, percentage, icon, color }, index) => (
                <div key={index} className="col-xxl-3 col-md-6">
                    <div className="card stretch stretch-full">
                        <div className="card-body">
                            <div className="d-flex align-items-center justify-content-between">
                                <a href="#" className="fw-bold d-block">
                                    <span className="d-block">{status}</span>
                                    <span className="fs-20 fw-bold d-block">{completed}/{total}</span>
                                </a>
                                <div className={`badge bg-soft-${color} text-${color}`}>
                                    {React.cloneElement(getIcon(icon), { size: 10, className: "me-1" })}
                                    <span>{percentage}%</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </>
    )
}

export default PaymentStatistics