import React, { useEffect, useRef } from 'react';
import { X, MapPin, Package, CreditCard, DollarSign, Calendar, Star, Store } from 'lucide-react';
import mapboxgl from 'mapbox-gl';
import { MAPBOX_TOKEN, MAPBOX_STYLE } from '../config/mapbox';

interface OrderHistoryDetailModalProps {
    order: any;
    onClose: () => void;
}

const OrderHistoryDetailModal: React.FC<OrderHistoryDetailModalProps> = ({ order, onClose }) => {
    const mapContainerRef = useRef<HTMLDivElement>(null);

    // Initialize Map with Route
    useEffect(() => {
        if (!mapContainerRef.current || !order) return;

        const map = new mapboxgl.Map({
            container: mapContainerRef.current,
            style: MAPBOX_STYLE,
            center: [order.storeLocation?.lng || -77.045363, order.storeLocation?.lat || -12.055248],
            zoom: 13,
            attributionControl: false
        });

        // Add Navigation Control
        map.addControl(new mapboxgl.NavigationControl(), 'top-right');

        map.on('load', async () => {
            const storeLoc = order.storeLocation || { lat: -12.055248, lng: -77.045363 };
            const clientLoc = order.clientLocation || order.location || { lat: -12.062000, lng: -77.035000 };

            // Add Store Marker
            const storeEl = document.createElement('div');
            storeEl.innerHTML = `<div class="w-8 h-8 bg-[#f59e0b] rounded-full flex items-center justify-center border-2 border-white shadow-lg"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg></div>`;
            new mapboxgl.Marker(storeEl)
                .setLngLat([storeLoc.lng, storeLoc.lat])
                .addTo(map);

            // Add Client Marker
            const clientEl = document.createElement('div');
            clientEl.innerHTML = `<div class="w-8 h-8 bg-[#ef4444] rounded-full flex items-center justify-center border-2 border-white shadow-lg"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></div>`;
            new mapboxgl.Marker(clientEl)
                .setLngLat([clientLoc.lng, clientLoc.lat])
                .addTo(map);

            // Fetch and Draw Route
            try {
                const query = await fetch(
                    `https://api.mapbox.com/directions/v5/mapbox/driving/${storeLoc.lng},${storeLoc.lat};${clientLoc.lng},${clientLoc.lat}?steps=true&geometries=geojson&access_token=${MAPBOX_TOKEN}`
                );
                const json = await query.json();
                const data = json.routes[0];
                const route = data.geometry.coordinates;

                const geojson: any = {
                    type: 'Feature',
                    properties: {},
                    geometry: {
                        type: 'LineString',
                        coordinates: route
                    }
                };

                map.addLayer({
                    id: 'route',
                    type: 'line',
                    source: {
                        type: 'geojson',
                        data: geojson
                    },
                    layout: {
                        'line-join': 'round',
                        'line-cap': 'round'
                    },
                    paint: {
                        'line-color': '#3b82f6',
                        'line-width': 5,
                        'line-opacity': 0.75
                    }
                });

                // Fit bounds to route
                const bounds = route.reduce((bounds: any, coord: any) => {
                    return bounds.extend(coord);
                }, new mapboxgl.LngLatBounds(route[0], route[0]));

                map.fitBounds(bounds, { padding: 50 });

            } catch (error) {
                console.error("Error fetching route:", error);
                // Fallback fit bounds if route fails
                const bounds = new mapboxgl.LngLatBounds();
                bounds.extend([storeLoc.lng, storeLoc.lat]);
                bounds.extend([clientLoc.lng, clientLoc.lat]);
                map.fitBounds(bounds, { padding: 50 });
            }
        });

        return () => map.remove();
    }, [order]);

    if (!order) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto relative animate-in zoom-in-95 duration-200">
                
                {/* Header */}
                <div className="p-4 flex justify-between items-start bg-white sticky top-0 z-20 border-b border-slate-100">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">Detalles del Pedido</h2>
                        <p className="text-sm text-slate-400">Orden #{order.id.toString().slice(-6)}</p>
                    </div>
                    <button onClick={onClose} className="p-2 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors">
                        <X size={20} className="text-slate-600" />
                    </button>
                </div>

                {/* Map Preview */}
                <div className="h-48 w-full bg-slate-100 relative">
                    <div ref={mapContainerRef} className="absolute inset-0" />
                </div>

                <div className="p-6 space-y-6">
                    {/* Status & Date */}
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 bg-green-500 rounded-full"></div>
                            <span className="text-sm font-bold text-green-600 uppercase tracking-wide">COMPLETADO</span>
                        </div>
                        <div className="flex items-center gap-1 text-slate-400 text-xs">
                            <Calendar size={12} />
                            <span>{new Date(order.createdAt).toLocaleString()}</span>
                        </div>
                    </div>

                    {/* Timeline */}
                    <div className="relative pl-3 border-l-2 border-slate-200 space-y-8 ml-1">
                        {/* Pickup */}
                        <div className="relative">
                            <div className="absolute -left-[19px] top-0 w-8 h-8 bg-white rounded-full flex items-center justify-center border border-slate-100 shadow-sm">
                                <Store size={14} className="text-orange-500" />
                            </div>
                            <div className="pl-4">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">RECOGIDO EN</p>
                                <h3 className="font-bold text-slate-800 text-base">{order.restaurantName || order.restaurant}</h3>
                                <p className="text-xs text-blue-500 font-medium mt-0.5">Ver en mapa</p>
                            </div>
                        </div>

                        {/* Dropoff */}
                        <div className="relative">
                            <div className="absolute -left-[19px] top-0 w-8 h-8 bg-white rounded-full flex items-center justify-center border border-slate-100 shadow-sm">
                                <MapPin size={14} className="text-red-500" />
                            </div>
                            <div className="pl-4">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">ENTREGADO A</p>
                                <h3 className="font-bold text-slate-800 text-base">{order.clientName || order.client}</h3>
                                <p className="text-xs text-slate-500 mt-0.5">{order.address}</p>
                                {(order.clientPhone || order.clientEmail) && (
                                    <div className="mt-2 pt-2 border-t border-slate-100 space-y-1">
                                        {order.clientPhone && (
                                            <p className="text-xs text-slate-600 flex items-center gap-1">
                                                <span className="font-medium">Tel:</span> {order.clientPhone}
                                            </p>
                                        )}
                                        {order.clientEmail && (
                                            <p className="text-xs text-slate-600 flex items-center gap-1">
                                                <span className="font-medium">Email:</span> {order.clientEmail}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Content Box */}
                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                        <div className="flex items-center gap-2 mb-3">
                            <Package size={16} className="text-slate-400" />
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">CONTENIDO</p>
                        </div>
                        
                        <div className="space-y-3">
                            {(() => {
                                try {
                                    const items = typeof order.items === 'string' && order.items.startsWith('[') 
                                        ? JSON.parse(order.items) 
                                        : order.items;

                                    if (Array.isArray(items)) {
                                        return items.map((item: any, idx: number) => (
                                            <div key={idx} className="flex gap-3 text-sm">
                                                <span className="font-bold text-slate-700 whitespace-nowrap">{item.quantity}x</span>
                                                <div className="flex-1">
                                                    <p className="font-medium text-slate-800 leading-snug">{item.name}</p>
                                                    {/* Options */}
                                                    {(item.options?.fries || (item.options?.creams && item.options.creams.length > 0) || item.options?.doneness || item.options?.spiciness || item.options?.extras) && (
                                                        <div className="mt-1 text-xs text-slate-500 space-y-0.5">
                                                            {item.options.doneness && <span>• {item.options.doneness} </span>}
                                                            {item.options.spiciness && <span>• {item.options.spiciness} </span>}
                                                            {item.options.fries && <span>• {item.options.fries} </span>}
                                                            {item.options.creams && item.options.creams.length > 0 && (
                                                                <span>• {item.options.creams.join(', ')} </span>
                                                            )}
                                                            {item.options.extras && item.options.extras.length > 0 && (
                                                                <span>• {item.options.extras.join(', ')} </span>
                                                            )}
                                                        </div>
                                                    )}
                                                    {/* Note */}
                                                    {item.options?.note && (
                                                        <p className="text-xs text-amber-600 italic mt-0.5">"{item.options.note}"</p>
                                                    )}
                                                </div>
                                                <span className="font-medium text-slate-600">S/ {(item.price * item.quantity).toFixed(2)}</span>
                                            </div>
                                        ));
                                    } else {
                                        return <p className="text-sm font-medium text-slate-700">{String(items)}</p>;
                                    }
                                } catch (e) {
                                    return <p className="text-sm font-medium text-slate-700">{order.items || "1x Pedido Estándar"}</p>;
                                }
                            })()}
                        </div>
                    </div>

                    {/* Payment Info */}
                    <div className="bg-slate-50 rounded-xl p-4 flex justify-between items-center border border-slate-100">
                        <div className="flex items-center gap-3">
                            <CreditCard size={18} className="text-slate-400" />
                            <span className="text-sm text-slate-600 font-medium">Método de Pago</span>
                        </div>
                        <span className="text-sm font-bold text-slate-800">Tarjeta</span>
                    </div>

                    {/* Total Earnings */}
                    <div className="bg-[#e0f2f1] rounded-xl p-4 flex justify-between items-center border border-[#b2dfdb]">
                        <div className="flex items-center gap-3">
                            <DollarSign size={18} className="text-[#4c8479]" />
                            <span className="text-sm text-[#4c8479] font-bold">Ganancia Total</span>
                        </div>
                        <span className="text-xl font-bold text-[#4c8479]">S/ {(order.total || 0).toFixed(2)}</span>
                    </div>

                    {/* Rating */}
                    <div className="text-center pt-2 pb-4">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">CALIFICACIÓN DEL CLIENTE</p>
                        <div className="flex justify-center gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Star 
                                    key={star} 
                                    size={24} 
                                    className={`${order.rating && order.rating >= star ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200 fill-slate-200'}`} 
                                />
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default OrderHistoryDetailModal;
