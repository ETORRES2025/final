import React, { useState } from 'react';
import { useDelivery, Order } from '../../contexts/DeliveryContext';
import { MapPin, Clock, DollarSign, Package, Navigation, Store } from 'lucide-react';
import DriverActiveOrder from '../driver-ui/DriverActiveOrder';

const DriverDashboard: React.FC = () => {
  const { orders, assignOrder, drivers } = useDelivery();
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [deliveryStep, setDeliveryStep] = useState(0);

  // Mock current driver ID (in real app, from auth)
  const currentDriverId = 'd1'; 
  const driver = drivers.find(d => d.id === currentDriverId);

  // Filter orders: 
  // 1. Pending orders (available for anyone)
  // 2. Orders assigned to me (but not yet completed)
  const availableOrders = orders.filter(o => o.status === 'pending');
  const myActiveOrders = orders.filter(o => o.driverId === currentDriverId && o.status !== 'delivered' && o.status !== 'cancelled');

  const handleAcceptOrder = (order: Order) => {
    assignOrder(order.id, currentDriverId);
    setActiveOrder(order);
    setDeliveryStep(0);
  };

  const handleResumeOrder = (order: Order) => {
    setActiveOrder(order);
    // Determine step based on status (simplified)
    setDeliveryStep(order.status === 'picked_up' || order.status === 'delivering' ? 1 : 0);
  };

  if (activeOrder) {
    return (
      <DriverActiveOrder 
        activeOrder={activeOrder}
        setActiveOrder={setActiveOrder}
        deliveryStep={deliveryStep}
        setDeliveryStep={(step) => {
            setDeliveryStep(step);
            // Update context status based on step
            if (step === 1) assignOrder(activeOrder.id, currentDriverId); // Ensure assigned
            // In a real app, we'd update status to 'picked_up' etc.
        }}

      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-4 pb-24">
      <header className="flex justify-between items-center mb-6 pt-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Hola, {driver?.name || 'Driver'}</h1>
          <p className="text-slate-500 text-sm">¿Listo para rodar?</p>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-bold ${driver?.status === 'online' ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-600'}`}>
          {driver?.status === 'online' ? 'En Línea' : 'Desconectado'}
        </div>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-4 rounded-2xl shadow-sm">
          <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mb-2">
            <DollarSign className="text-orange-600" size={20} />
          </div>
          <p className="text-2xl font-bold text-slate-800">S/ 124.50</p>
          <p className="text-xs text-slate-500">Ganancias hoy</p>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-2">
            <Package className="text-blue-600" size={20} />
          </div>
          <p className="text-2xl font-bold text-slate-800">8</p>
          <p className="text-xs text-slate-500">Pedidos hoy</p>
        </div>
      </div>

      <h2 className="text-lg font-bold text-slate-800 mb-4">Pedidos Disponibles</h2>

      <div className="space-y-4">
        {/* Active Orders Section */}
        {myActiveOrders.length > 0 && (
            <div className="bg-[#4c8479] rounded-2xl p-4 shadow-lg text-white mb-6">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold">Pedido en Curso</h3>
                    <span className="bg-white/20 px-2 py-0.5 rounded text-xs">Activo</span>
                </div>
                {myActiveOrders.map(order => (
                    <div key={order.id} className="mb-2">
                        <p className="text-sm opacity-90">{order.restaurantName} ➔ {order.clientName}</p>
                        <button 
                            onClick={() => handleResumeOrder(order)}
                            className="mt-3 w-full bg-white text-[#4c8479] font-bold py-2 rounded-xl text-sm"
                        >
                            Continuar Entrega
                        </button>
                    </div>
                ))}
            </div>
        )}

        {/* History Section */}
        <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-slate-800">HISTORIAL</h2>
                <button className="text-xs font-bold text-slate-500 border border-slate-300 px-3 py-1 rounded-full">IR AL MAPA</button>
            </div>
            
            {orders.filter(o => o.driverId === currentDriverId && o.status === 'delivered').length === 0 ? (
                <p className="text-slate-400 text-sm text-center py-4">No tienes pedidos completados aún.</p>
            ) : (
                orders.filter(o => o.driverId === currentDriverId && o.status === 'delivered').map(order => (
                    <div key={order.id} className="bg-[#99d5c9] rounded-2xl p-5 mb-4 shadow-sm relative overflow-hidden">
                        {/* Header */}
                        <div className="flex justify-between items-start mb-4 relative z-10">
                            <div>
                                <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">ORDEN #{order.id.toString().slice(-6)}</p>
                                <p className="text-xs text-slate-600 font-medium">13:51</p>
                            </div>
                            <span className="text-xl font-bold text-slate-800">S/ {order.total.toFixed(2)}</span>
                        </div>

                        {/* Timeline */}
                        <div className="relative z-10 pl-2 border-l-2 border-slate-600/20 ml-1 space-y-4 mb-4">
                            <div className="relative">
                                <span className="absolute -left-[13px] top-1 w-3 h-3 rounded-full border-2 border-slate-500 bg-[#99d5c9]"></span>
                                <p className="text-[10px] font-bold text-slate-600 uppercase">RECOGIDO EN</p>
                                <p className="text-sm text-slate-800 font-medium">{order.restaurantName}</p>
                            </div>
                            <div className="relative">
                                <span className="absolute -left-[13px] top-1 w-3 h-3 rounded-full border-2 border-slate-500 bg-[#99d5c9]"></span>
                                <p className="text-[10px] font-bold text-slate-600 uppercase">ENTREGADO A</p>
                                <p className="text-sm text-slate-800 font-medium">{order.clientName}</p>
                                <p className="text-xs text-slate-600">{order.address}</p>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="flex justify-between items-center pt-3 border-t border-slate-600/10 relative z-10">
                            <span className="bg-white/30 px-3 py-1 rounded-lg text-xs font-bold text-slate-700">Tarjeta</span>
                            <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <svg key={star} width="14" height="14" viewBox="0 0 24 24" fill={order.rating && order.rating >= star ? "#f59e0b" : "#cbd5e1"} stroke="none">
                                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                                    </svg>
                                ))}
                            </div>
                            <span className="text-xs text-slate-600">4/12/2025</span>
                        </div>
                    </div>
                ))
            )}
        </div>

        <h2 className="text-lg font-bold text-slate-800 mb-4">Pedidos Disponibles</h2>

        {availableOrders.length === 0 && myActiveOrders.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Navigation size={48} className="mx-auto mb-4 opacity-20" />
            <p>No hay pedidos disponibles por ahora.</p>
          </div>
        ) : (
          availableOrders.map(order => (
            <div key={order.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
              <div className="flex justify-between items-start mb-3">
                <div className="flex gap-3">
                  <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                    <Store className="text-slate-500" size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">{order.restaurantName}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin size={12} /> {order.address}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-slate-800">S/ {order.total.toFixed(2)}</span>
              </div>
              
              <div className="flex items-center gap-4 text-xs text-slate-500 mb-4 bg-slate-50 p-3 rounded-xl">
                <div className="flex items-center gap-1">
                  <Clock size={14} />
                  <span>5 min al local</span>
                </div>
                <div className="flex items-center gap-1">
                  <Navigation size={14} />
                  <span>2.5 km total</span>
                </div>
              </div>

              <button 
                onClick={() => handleAcceptOrder(order)}
                className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-colors"
              >
                Aceptar Pedido
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DriverDashboard;
