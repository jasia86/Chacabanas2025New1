import React, { Fragment } from 'react'
import CircleProgress from '@/components/shared/CircleProgress';
import { projectsData } from '@/utils/fackData/projectsData';
import { formatDate } from '@/utils/formatDate'

// helper: determine if an order is considered completed
const isOrderCompleted = (o) => {
    if (!o) return false
    // if order has numeric total and payments, treat as completed when payments cover total
    try {
        const total = Number(o.total || 0)
        const paymentsSum = (Array.isArray(o.payments) ? o.payments : []).reduce((a, p) => a + Number(p.amount || 0), 0)
        if (total > 0 && paymentsSum >= (total - 0.001)) return true
    } catch (e) { /* ignore numeric errors */ }
    const s = String(o.status || o.statusName || '').toLowerCase()
    return s.includes('complete') || s.includes('completed') || s.includes('pagad') || s.includes('complet') || s.includes('entreg')
}

const buildDataFromOrders = (orders) => {
    if (!orders || orders.length === 0) return null
    const total = orders.length
    const completed = orders.filter(isOrderCompleted).length
    const progress = Math.round((completed / Math.max(1, total)) * 100)
    // counts for current month and year
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()
    let monthCount = 0
    let yearCount = 0

    // group by client for list items (top 5)
    const byClient = {}
    orders.forEach(o => {
        const name = o.clientName || o.client || (o.clientId ? `ID:${o.clientId}` : 'Cliente desconocido')
        if (!byClient[name]) byClient[name] = { name, count: 0, latest: null }
        byClient[name].count += 1
        const d = new Date(o.orderDate || o.issueDate || o.createdAt || Date.now())
        if (!byClient[name].latest || new Date(byClient[name].latest) < d) byClient[name].latest = d.toISOString()
        // increment month/year counters
        try {
            if (d.getFullYear && d.getFullYear() === currentYear) yearCount += 1
            if (d.getFullYear && d.getFullYear() === currentYear && d.getMonth() === currentMonth) monthCount += 1
        } catch (e) { /* ignore invalid dates */ }
    })

    const projectsList = Object.values(byClient).sort((a,b) => b.count - a.count).slice(0,5).map(p => ({
        taskName: p.name,
        completedTasks: p.count,
        totalTasks: p.count,
        bgColor: 'bg-primary',
        borderColor: 'border-primary',
        time: formatDate(p.latest)
    }))

    const footerLabelLeft = { title: String(total), description: 'Órdenes totales' }
    const footerLabelMiddle = { title: String(monthCount), description: 'Órdenes este mes' }
    const footerLabelRight = { title: String(yearCount), description: 'Órdenes este año' }

    return [{ progress, projectsList, progressColor: 'var(--bs-primary)', footerLabelLeft, footerLabelMiddle, footerLabelRight }]
}

const ProjectTimeMiscellaneous = () => {
    // try read ordenes from localStorage; fallback to projectsData
    let data = null
    try {
        const orders = JSON.parse(localStorage.getItem('ordenes') || '[]')
        data = buildDataFromOrders(orders)
    } catch (e) {
        data = null
    }
    if (!data) data = projectsData.timeSheetsProjects

    return (
        <>
            {
                data.map(({ progress, projectsList, progressColor, footerLabelLeft, footerLabelRight }, index) => (
                    <TaskCard
                        key={index}
                        progress={progress}
                        projectsList={projectsList}
                        progressColor={progressColor}
                        footerLabelLeft={footerLabelLeft}
                        footerLabelRight={footerLabelRight}
                    />
                ))
            }

        </>
    )
}

export default ProjectTimeMiscellaneous


const TaskCard = ({ progress, projectsList, footerLabelRight, progressColor, footerLabelLeft, footerLabelMiddle }) => {
    return (
        <div className="col-xxl-4">
            <div className="card stretch stretch-full">
                <div className="card-header justify-content-center">
                    <div className="times-progress-chart">
                        <CircleProgress value={progress} text_sym={"%"} path_color={progressColor} path_width='6' />
                    </div>
                </div>
                <div className="card-body">
                    {
                        projectsList.map(({ taskName, completedTasks, totalTasks, bgColor, borderColor, time }, index) =>
                            <Fragment key={taskName}>
                                <div className="hstack gap-3 justify-content-between">
                                    <div className="hstack gap-3">
                                        <div className={`wd-7 ht-7 ${bgColor} rounded-circle`}></div>
                                        <div className={`ps-3 border-start border-3 ${borderColor} rounded`}>
                                            <a href="#" className="fw-bold text-truncate-1-line">{taskName}</a>
                                            <a href="#" className="fs-12 fw-medium text-muted">{completedTasks}/{totalTasks} Tasks</a>
                                        </div>
                                    </div>
                                    <a href="#" className="fw-bold">{time}</a>
                                </div>
                                {index !== projectsList.length - 1 && <hr className="border-dashed my-3" />}
                            </Fragment>
                        )
                    }
                </div>

                <div className="card-footer hstack justify-content-around">
                    <div className="text-center">
                        <a href="#" className="fs-16 fw-bold">{footerLabelLeft.title}</a>
                        <div className="fs-11 text-muted">{footerLabelLeft.description}</div>
                    </div>
                    <span className="vr"></span>
                    <div className="text-center">
                        <a href="#" className="fs-16 fw-bold">{footerLabelMiddle?.title}</a>
                        <div className="fs-11 text-muted">{footerLabelMiddle?.description}</div>
                    </div>
                    <span className="vr d-none d-sm-block"></span>
                    <div className="text-center">
                        <a href="#" className="fs-16 fw-bold">{footerLabelRight.title}</a>
                        <div className="fs-11 text-muted">{footerLabelRight.description}</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

