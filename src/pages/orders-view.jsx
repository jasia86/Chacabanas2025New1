import React from 'react'
import PageHeader from '@/components/shared/pageHeader/PageHeader'
import OrdersViewHeader from '@/components/ordersView/OrdersViewHeader'
import OrdersViewContent from '@/components/ordersView/OrdersViewContent'

const OrdersView = () => {
    return (
        <>
            <PageHeader>
                <OrdersViewHeader />
            </PageHeader>
            <div className='main-content'>
                <div className='row'>
                    <OrdersViewContent />
                </div>
            </div>

        </>
    )
}

export default OrdersView
