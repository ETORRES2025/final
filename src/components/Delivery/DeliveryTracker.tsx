import React, { useState } from 'react';
import { useDelivery } from '../../contexts/DeliveryContext';
import DriverActiveOrder from '../../deli-integration/driver-ui/DriverActiveOrder';
import { Package, X, Maximize2, CheckCircle } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function DeliveryTracker() {
  const { getClientActiveOrder } = useDelivery();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Mock User ID 'u1' as per our integration plan
  const activeOrder = getClientActiveOrder('u1');

  // Don't show if no active order
  if (!activeOrder) return null;

  // Don't show if we are already on the full tracking page or driver portal
  if (location.pathname === '/tracking' || location.pathname === '/driver') return null;

  return (
    <>
      {/* Floating Action Button (FAB) */}
      <div className="fixed bottom-24 right-4 z-40 flex flex-col items-end gap-2 animate-in slide-in-from-bottom duration-500">
        <div className="bg-white/90 backdrop-blur-md p-3 rounded-2xl shadow-lg border border-amber-100 max-w-[200px] mb-2">
            <p className="text-xs font-bold text-slate-800">
              {activeOrder.status === 'delivered' ? 'Pedido Finalizado' : 'Pedido en curso'}
            </p>
            <p className="text-[10px] text-slate-500 truncate">{activeOrder.restaurantName}</p>
        </div>
        
        <button 
          onClick={() => setIsOpen(true)}
          className={`bg-gradient-to-r ${activeOrder.status === 'delivered' ? 'from-green-500 to-emerald-600' : 'from-[#f59e0b] to-[#ea580c]'} text-white p-4 rounded-full shadow-xl hover:scale-110 transition-transform flex items-center justify-center relative`}
        >
          {activeOrder.status === 'delivered' ? <CheckCircle size={24} /> : <Package size={24} />}
          {activeOrder.status !== 'delivered' && (
            <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
          )}
        </button>
      </div>

      {/* Modal Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md h-[80vh] rounded-3xl overflow-hidden shadow-2xl relative flex flex-col animate-in zoom-in-95 duration-300">
            
            {/* Modal Header Controls */}
            <div className="absolute top-4 right-4 z-20 flex gap-2">
              <button 
                onClick={() => navigate('/tracking')}
                className="p-2 bg-white/90 backdrop-blur rounded-full text-slate-700 hover:bg-white shadow-sm"
                title="Ver en pantalla completa"
              >
                <Maximize2 size={20} />
              </button>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 bg-white/90 backdrop-blur rounded-full text-slate-700 hover:bg-white shadow-sm"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content: Reuse DriverActiveOrder in read-only mode */}
            <div className="flex-1 relative">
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
          </div>
        </div>
      )}
    </>
  );
}
