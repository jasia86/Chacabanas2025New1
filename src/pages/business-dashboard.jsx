import React from 'react'
import PageHeader from '@/components/shared/pageHeader/PageHeader'
import PageHeaderWidgets from '@/components/shared/pageHeader/PageHeaderWidgets'
import Footer from '@/components/shared/Footer'
import BusinessDashboardCharts from '@/components/business/BusinessDashboardCharts'

const BusinessDashboard = () => {
    return (
        <>
            <PageHeader>
                <PageHeaderWidgets />
            </PageHeader>
            <div className='main-content'>
                <div className='row'>
                    <div className='col-12 mb-4'>
                        <div className='card'>
                            <div className='card-header'>
                                <h4 className='card-title mb-0'>📊 Dashboard de Negocio</h4>
                                <p className='text-muted mb-0'>Vista general de órdenes, pagos e inventario</p>
                            </div>
                        </div>
                    </div>
                </div>
                <BusinessDashboardCharts />
            </div>
            <Footer />
        </>
    )
}

export default BusinessDashboard
