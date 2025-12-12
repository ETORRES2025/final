import React, { useState, useEffect } from 'react';
import { Store } from 'lucide-react';

interface DriverOpportunitiesViewProps {
    onAcceptOrder: (order: any) => void;
    nearbyPlaces?: any[];
    riderLocation?: { lat: number; lng: number };
    getStreetName?: (lat: number, lng: number) => string | null;
    availableOrders?: any[];
}

const DriverOpportunitiesView: React.FC<DriverOpportunitiesViewProps> = ({ onAcceptOrder, riderLocation, availableOrders = [] }) => {
    const [opportunities, setOpportunities] = useState<any[]>([]);

    // Sync available orders
    useEffect(() => {
        // Map availableOrders to the format we need if they aren't already
        const realOrders = availableOrders.map(o => ({
            ...o,
            // Ensure fields exist
            storeType: o.storeType || 'restaurant',
            distance: o.distance || '1.5 km',
            items: o.items || 'Pedido',
            paymentMethod: o.paymentMethod || 'Tarjeta',
            // If location is missing, mock it near rider
            storeLocation: o.storeLocation || { lat: (riderLocation?.lat || -7.16378) + 0.001, lng: (riderLocation?.lng || -78.50027) + 0.001 },
            clientLocation: o.clientLocation || { lat: (riderLocation?.lat || -7.16378) - 0.001, lng: (riderLocation?.lng || -78.50027) - 0.001 },
            isReal: true // Flag to identify real orders
        }));

        setOpportunities(realOrders);

    }, [availableOrders, riderLocation]);

    return (
        <div className="absolute inset-x-0 bottom-0 h-[60%] z-40 bg-slate-50 rounded-t-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-10 duration-500 pointer-events-auto">
            {/* Header */}
            <div className="bg-white p-4 pb-2 shadow-sm z-10">
                <div className="flex justify-between items-center px-2">
                    <h2 className="text-xl font-medium text-slate-800">Oportunidades ({opportunities.length})</h2>
                    <span className="text-sm font-medium text-[#4c8479] bg-[#4c8479]/10 px-2 py-1 rounded-full animate-pulse">
                        Buscando zona...
                    </span>
                </div>
            </div>

            {/* Scrollable List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-24">
                {opportunities.length === 0 ? (
                    <div className="text-center py-10 text-slate-400">
                        <p>Escaneando área...</p>
                        <p className="text-xs mt-2">Esperando nuevos pedidos...</p>
                    </div>
                ) : (
                    opportunities.map((order) => (
                        <div key={order.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 active:scale-[0.98] transition-transform animate-in slide-in-from-bottom-4 fade-in duration-500">
                            {/* Header: Restaurant & Price */}
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white shadow-md`}
                                         style={{
                                             backgroundColor: 
                                                ['fast-food', 'restaurant', 'burger', 'pizza', 'sushi', 'chifa', 'polleria', 'cafe', 'bakery'].includes(order.storeType) ? '#FF9E67' :
                                                ['pharmacy', 'hospital'].includes(order.storeType) ? '#EA4335' :
                                                ['supermarket', 'shop'].includes(order.storeType) ? '#4285F4' :
                                                '#A142F4' // Default/Service
                                         }}
                                    >
                                        <Store size={18} />
                                    </div>
                                    <div>
                                        <h3 className="font-medium text-slate-900 text-lg">{order.restaurant || order.restaurantName || 'Restaurante'}</h3>
                                        <p className="text-sm text-slate-500">{order.distance} • {order.items}</p>
                                        <span className="text-xs font-medium text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded mt-1 inline-block">
                                            {order.paymentMethod}
                                        </span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="block text-xl font-medium text-[#4c8479]">S/ {(order.price || order.total || 0).toFixed(2)}</span>
                                </div>
                            </div>

                            {/* Route Visual (Simple Line) */}
                            <div className="flex items-center gap-2 mb-4 px-2">
                                <div className="w-2 h-2 bg-slate-300 rounded-full" />
                                <div className="flex-1 h-0.5 bg-slate-200" />
                                <div className="w-2 h-2 bg-slate-300 rounded-full" />
                                <span className="text-sm text-slate-400 ml-2">{order.distance}</span>
                            </div>

                            {/* Action Button */}
                            <button 
                                onClick={() => onAcceptOrder(order)}
                                className="w-full bg-slate-900 text-white font-medium text-lg py-3 rounded-xl shadow-lg hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center gap-2"
                            >
                                <span>Aceptar Pedido</span>
                                <ArrowRightIcon />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

const ArrowRightIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
    </svg>
);

export default DriverOpportunitiesView;
