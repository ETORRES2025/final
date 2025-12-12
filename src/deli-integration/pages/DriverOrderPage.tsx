import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDelivery, Order } from '../../contexts/DeliveryContext';
import DriverActiveOrder from '../driver-ui/DriverActiveOrder';
import { Loader2 } from 'lucide-react';

const DriverOrderPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { orders, getClientActiveOrder } = useDelivery();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  // In a real app, we would fetch the order by ID from the backend.
  // Here we'll try to find it in the context or mock it if it matches our demo ID.
  useEffect(() => {
    if (orderId) {
        // Try to find in active orders
        const found = orders.find(o => o.id === orderId);
        if (found) {
            setOrder(found);
        } else {
            // Fallback for demo: if ID is 'demo-123', show the mock order from context
            // Or just use getClientActiveOrder for 'u1' as a fallback for testing
            const demoOrder = getClientActiveOrder('u1');
            if (demoOrder) {
                // Clone and set ID to match url for illusion
                setOrder({ ...demoOrder, id: orderId });
            }
        }
    }
    setLoading(false);
  }, [orderId, orders, getClientActiveOrder]);

  if (loading) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100">
            <Loader2 className="animate-spin text-amber-500" size={48} />
        </div>
    );
  }

  if (!order) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
            <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md">
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Pedido no encontrado</h2>
                <p className="text-slate-500">No se pudo encontrar la orden #{orderId}. Verifique el enlace.</p>
            </div>
        </div>
    );
  }

  return (
    <div className="h-[calc(100vh-64px)] w-full relative">
        <DriverActiveOrder 
            activeOrder={order}
            setActiveOrder={() => {}} // Read only in this view? Or allow interaction? User said "vista del repartidor", so maybe interaction.
            // Let's allow interaction for the demo
            deliveryStep={order.status === 'picked_up' || order.status === 'delivering' ? 1 : 0}
            setDeliveryStep={(step) => {
                // Mock update
                console.log("Step updated to", step);
            }}
            isClientView={false} // Driver view
        />
    </div>
  );
};

export default DriverOrderPage;
