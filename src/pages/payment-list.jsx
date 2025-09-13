import React from 'react'
import PageHeader from '@/components/shared/pageHeader/PageHeader'
import PaymentTable from '@/components/payment/PaymentTable'
import PaymentHeader from '@/components/payment/PaymentHeader'
import PaymentRecordChart from '@/components/widgetsCharts/PaymentRecordChart'
import Footer from '@/components/shared/Footer'

const PaymentList = () => {
    return (
        <>
            <PageHeader>
                <PaymentHeader />
            </PageHeader>
            <div className='main-content'>
                <div className='row mb-4'>
                    <PaymentRecordChart />
                </div>
                <div className='row'>
                    <PaymentTable />
                </div>
            </div>
            <Footer/>
        </>
    )
}

export default PaymentList