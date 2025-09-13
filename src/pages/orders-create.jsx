import React from 'react'
import PageHeader from '@/components/shared/pageHeader/PageHeader'
import OrdersCreateHeader from '@/components/ordersCreate/OrdersCreateHeader'
import OrdersCreateContent from '@/components/ordersCreate/OrdersCreateContent'

const OrdersCreate = () => {
    return (
        <>
            <PageHeader>
                <OrdersCreateHeader />
            </PageHeader>
            <div className='main-content'>
                <div className='row'>
                    <OrdersCreateContent />
                </div>
            </div>

        </>
    )
}

export default OrdersCreate
