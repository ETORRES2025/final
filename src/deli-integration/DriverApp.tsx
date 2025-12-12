import React, { useState, useEffect } from 'react';
import DriverDashboard from './driver-ui/DriverDashboard';
import DriverActiveOrder from './driver-ui/DriverActiveOrder';
import IncomingOrderModal from './driver-ui/IncomingOrderModal';
import { useDelivery } from '../contexts/DeliveryContext';

const DriverApp: React.FC = () => {
    const { orders, drivers, assignOrder, updateOrderStatus } = useDelivery();
    
    // State
    const [driverTab, setDriverTab] = useState<'dashboard' | 'active'>('dashboard');
    const [activeOrder, setActiveOrder] = useState<any>(null);
    const [incomingOrder, setIncomingOrder] = useState<any>(null);
    const [deliveryStep, setDeliveryStep] = useState(0);



    // Simulate Driver Login (Auto-login as the first driver or create one)
    const currentDriverId = drivers[0]?.id || 'd1';

    // Restore active order state on load/refresh
    useEffect(() => {
        if (activeOrder) return; // Already have an active order

        const myActiveOrder = orders.find(o => 
            o.driverId === currentDriverId && 
            ['preparing', 'picked_up', 'delivering'].includes(o.status)
        );

        if (myActiveOrder) {
            console.log("Restoring active order:", myActiveOrder);
            setActiveOrder(myActiveOrder);
            setDriverTab('active');
            setDeliveryStep(myActiveOrder.status === 'preparing' ? 0 : 1);
        }
    }, [orders, currentDriverId, activeOrder]);

    // Combine Context Orders
    const availableOrders = React.useMemo(() => orders
        .filter(o => o.status === 'pending' || o.status === 'preparing')
        .map(o => ({
            ...o,
            price: o.total,
            client: o.clientName,
            restaurant: o.restaurantName,
            storeType: 'restaurant',
            distance: '1.2 km', // Mock
            paymentMethod: 'Tarjeta',
            items: o.items,
            storeLocation: o.storeLocation || { lat: -12.055248, lng: -77.045363 },
            clientLocation: o.location || { lat: -12.062000, lng: -77.035000 } // Use real location or mock
        })), [orders]);

    // Handle Incoming Order (Simulation)
    useEffect(() => {
        if (activeOrder || incomingOrder) return;

        // Check for real pending orders first
        if (availableOrders.length > 0) {
             // If we have real orders, pick one immediately if we're not busy
             // But let's add a small delay so it's not instant chaos
             const timer = setTimeout(() => {
                 const randomOrder = availableOrders[Math.floor(Math.random() * availableOrders.length)];
                 setIncomingOrder(randomOrder);
             }, 1000);
             return () => clearTimeout(timer);
        }
    }, [activeOrder, incomingOrder, availableOrders]);

    const handleAcceptOrder = (order: any) => {
        // Update status in Context
        assignOrder(order.id, currentDriverId);
        updateOrderStatus(order.id, 'delivering');

        setActiveOrder(order);
        setIncomingOrder(null);
        setDriverTab('active');
        setDeliveryStep(0);
    };

    return (
        <div className="w-full h-screen bg-slate-100 overflow-hidden font-['Quicksand']">
            {driverTab === 'dashboard' && (
                <DriverDashboard 
                    acceptOrder={handleAcceptOrder}
                    AVAILABLE_ORDERS={availableOrders}
                />
            )}

            {driverTab === 'active' && (
                <DriverActiveOrder 
                    activeOrder={activeOrder}
                    setActiveOrder={setActiveOrder}
                    deliveryStep={deliveryStep}
                    setDeliveryStep={setDeliveryStep}
                    setDriverTab={setDriverTab}
                />
            )}

            {incomingOrder && (
                <IncomingOrderModal 
                    incomingOrder={incomingOrder}
                    setIncomingOrder={setIncomingOrder}
                    acceptOrder={handleAcceptOrder}
                />
            )}
        </div>
    );
};

export default DriverApp;
