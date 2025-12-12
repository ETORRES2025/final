import React from 'react';
import { useDelivery } from '../../contexts/DeliveryContext';
import DriverActiveOrder from '../driver-ui/DriverActiveOrder';
import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

import { useClientAuth } from '../../contexts/ClientAuthContext';

const ClientTracking: React.FC = () => {
  const { getClientActiveOrder } = useDelivery();
  const { client } = useClientAuth();
  
  // Use the actual logged-in client ID, or fallback to 'u1' for demo if no user (though protected route should prevent this)
  const userId = client?.id || 'u1';
  const activeOrder = getClientActiveOrder(userId);

  if (!activeOrder) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-800 mb-2">No tienes pedidos activos</h2>
          <p className="text-slate-500 mb-6">¿Tienes hambre? Pide algo delicioso.</p>
          <Link to="/menu" className="bg-[#f59e0b] text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:shadow-orange-500/20 transition-all">
            Ir al Menú
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full relative">
      <Link to="/" className="absolute top-4 left-4 z-50 bg-white/90 backdrop-blur p-2 rounded-full shadow-lg text-slate-700 hover:bg-white transition-colors">
        <ChevronLeft size={24} />
      </Link>
      
      {/* Reuse the DriverActiveOrder component but in read-only mode (mostly) */}
      {/* We pass dummy setters since the client can't change the step */}
      <DriverActiveOrder 
        activeOrder={activeOrder}
        setActiveOrder={() => {}} 
        deliveryStep={
            activeOrder.status === 'delivered' ? 2 :
            (activeOrder.status === 'picked_up' || activeOrder.status === 'delivering' ? 1 : 0)
        }
        setDeliveryStep={() => {}}
        isClientView={true}
      />
    </div>
  );
};

export default ClientTracking;
