import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { MAPBOX_TOKEN, MAPBOX_STYLE } from '../config/mapbox';
import { Clock, Receipt, CheckCircle } from 'lucide-react';

mapboxgl.accessToken = MAPBOX_TOKEN;

interface IncomingOrderModalProps {
    incomingOrder: any;
    setIncomingOrder: (order: any) => void;
    acceptOrder: (order: any) => void;
}

const IncomingOrderModal: React.FC<IncomingOrderModalProps> = ({ incomingOrder, setIncomingOrder, acceptOrder }) => {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<mapboxgl.Map | null>(null);
    const [acceptanceStatus, setAcceptanceStatus] = useState<'idle' | 'processing' | 'confirmed'>('idle');
    const [countdown, setCountdown] = useState(5);

    // Parse items safely
    const orderItems = React.useMemo(() => {
        if (!incomingOrder?.items) return [];
        try {
            return typeof incomingOrder.items === 'string' && incomingOrder.items.startsWith('[')
                ? JSON.parse(incomingOrder.items)
                : [{ name: incomingOrder.items, quantity: 1, price: incomingOrder.price }];
        } catch (e) {
            return [{ name: incomingOrder.items, quantity: 1, price: incomingOrder.price }];
        }
    }, [incomingOrder]);

    useEffect(() => {
        if (!incomingOrder || !mapContainerRef.current) return;

        // Initialize Map if not already initialized
        if (!mapInstanceRef.current) {
            const map = new mapboxgl.Map({
                container: mapContainerRef.current,
                style: MAPBOX_STYLE,
                zoom: 13,
                interactive: true, // Enable interactivity
                attributionControl: false
            });
            mapInstanceRef.current = map;

            // Add Navigation Control
            map.addControl(new mapboxgl.NavigationControl(), 'top-right');

            map.on('load', () => {
                // Add Store Marker
                const storeEl = document.createElement('div');
                storeEl.innerHTML = `<div class="w-8 h-8 bg-[#f59e0b] rounded-full flex items-center justify-center border-2 border-white shadow-lg"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg></div>`;
                new mapboxgl.Marker(storeEl)
                    .setLngLat([incomingOrder.storeLocation.lng, incomingOrder.storeLocation.lat])
                    .addTo(map);

                // Add Client Marker
                const clientEl = document.createElement('div');
                clientEl.innerHTML = `<div class="w-8 h-8 bg-[#ef4444] rounded-full flex items-center justify-center border-2 border-white shadow-lg"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></div>`;
                new mapboxgl.Marker(clientEl)
                    .setLngLat([incomingOrder.clientLocation.lng, incomingOrder.clientLocation.lat])
                    .addTo(map);

                const fetchRoute = async () => {
                    try {
                        if (!incomingOrder.storeLocation || !incomingOrder.clientLocation) {
                            console.warn("Missing location data for route");
                            return;
                        }
                        const waypoints = `${incomingOrder.storeLocation.lng},${incomingOrder.storeLocation.lat};${incomingOrder.clientLocation.lng},${incomingOrder.clientLocation.lat}`;
                        const response = await fetch(
                            `https://api.mapbox.com/directions/v5/mapbox/driving/${waypoints}?steps=true&geometries=geojson&access_token=${mapboxgl.accessToken}`
                        );
                        const data = await response.json();

                        if (data.routes && data.routes[0]) {
                            const route = data.routes[0];
                            const geojson: any = {
                                type: 'Feature',
                                properties: {},
                                geometry: route.geometry
                            };

                            if (map.getSource('route')) {
                                (map.getSource('route') as mapboxgl.GeoJSONSource).setData(geojson);
                            } else {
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
                                        'line-width': 6,
                                        'line-opacity': 0.9,
                                        'line-dasharray': [0.2, 2] // Dotted line effect approximation
                                    }
                                });
                            }

                            // Fit bounds to route
                            const coordinates = route.geometry.coordinates;
                            const bounds = coordinates.reduce((bounds: any, coord: any) => {
                                return bounds.extend(coord);
                            }, new mapboxgl.LngLatBounds(coordinates[0], coordinates[0]));

                            map.fitBounds(bounds, {
                                padding: 20,
                                animate: false
                            });
                        }
                    } catch (error) {
                        console.error("Error fetching route:", error);
                    }
                };

                fetchRoute();
            });
        }

        return () => {
             if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };

    }, [incomingOrder]);

    useEffect(() => {
        let timer: any;
        if (acceptanceStatus === 'processing') {
            timer = setInterval(() => {
                setCountdown((prev) => {
                    if (prev <= 1) {
                        clearInterval(timer);
                        setAcceptanceStatus('confirmed');
                        setTimeout(() => {
                            acceptOrder(incomingOrder);
                        }, 1500); // Show success for 1.5s before closing
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [acceptanceStatus, acceptOrder, incomingOrder]);

    const handleAcceptClick = () => {
        setAcceptanceStatus('processing');
    };

    const handleCancelAcceptance = () => {
        setAcceptanceStatus('idle');
        setCountdown(5);
    };

    if (!incomingOrder) return null;

    // Format Date
    const now = new Date();
    const timeStr = now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false });

    // RENDER: Processing State (Countdown)
    if (acceptanceStatus === 'processing') {
        return (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 p-4">
                <div className="bg-white w-[95%] max-w-md rounded-[2rem] overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-300 flex flex-col items-center justify-center py-12 px-6 text-center">
                    
                    <div className="mb-6 relative">
                         <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                            <Clock size={48} className="text-green-600" />
                         </div>
                    </div>

                    <h3 className="text-xl font-bold text-slate-800 mb-2">Aceptando pedido...</h3>
                    <p className="text-5xl font-bold text-green-600 mb-8">{countdown}</p>

                    <button 
                        onClick={handleCancelAcceptance}
                        className="w-full bg-red-100 text-red-600 font-bold py-4 rounded-xl hover:bg-red-200 transition-colors"
                    >
                        CANCELAR
                    </button>
                </div>
            </div>
        );
    }

    // RENDER: Confirmed State (Success)
    if (acceptanceStatus === 'confirmed') {
        return (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 p-4">
                <div className="bg-white w-[95%] max-w-md rounded-[2rem] overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-300 flex flex-col items-center justify-center py-16 px-6 text-center">
                    <div className="mb-6">
                        <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center shadow-lg animate-in zoom-in duration-300">
                            <CheckCircle size={48} className="text-white" />
                        </div>
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800">¡Pedido Aceptado!</h3>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 p-4">
            <div className="bg-slate-50 w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
                
                {/* Header */}
                <div className="bg-white p-6 pb-4 shadow-sm z-10">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full mb-2 inline-block">NUEVO PEDIDO</span>
                            <h2 className="text-2xl font-bold text-slate-900 leading-tight">{incomingOrder.client}</h2>
                            <div className="flex items-center gap-1 text-slate-500 text-sm mt-1">
                                <Clock size={14} />
                                <span>{timeStr}</span>
                                <span className="mx-1">•</span>
                                <span>2.5 km</span>
                            </div>
                        </div>
                        <div className="text-right">
                            <span className="text-2xl font-bold text-green-600 block">S/ {incomingOrder.price.toFixed(2)}</span>
                            <span className="text-xs text-slate-400 font-medium">Ganancia est.</span>
                        </div>
                    </div>

                    {/* Route Timeline */}
                    <div className="flex gap-4 items-start bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <div className="flex flex-col items-center gap-1 mt-1">
                            <div className="w-2 h-2 bg-slate-400 rounded-full"></div>
                            <div className="w-0.5 h-6 bg-slate-300"></div>
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        </div>
                        <div className="flex-1 space-y-3">
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase">RECOGER EN</p>
                                <p className="text-sm font-bold text-slate-800 truncate">{incomingOrder.storeName}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase">ENTREGAR A</p>
                                <p className="text-sm font-bold text-slate-800 truncate">{incomingOrder.address}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto bg-slate-50 relative">
                    {/* Map Preview */}
                    <div className="h-72 w-full relative">
                        <div ref={mapContainerRef} className="absolute inset-0 w-full h-full bg-slate-200"></div>
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-50/90 pointer-events-none"></div>
                    </div>

                    {/* Order Details List */}
                    <div className="px-6 pb-6 -mt-12 relative z-10">
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
                            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-100">
                                <Receipt size={18} className="text-slate-400" />
                                <h3 className="font-bold text-slate-800">Detalle del Pedido</h3>
                            </div>
                            
                            <div className="space-y-4">
                                {orderItems.map((item: any, idx: number) => (
                                    <div key={idx} className="flex gap-3">
                                        <div className="w-6 h-6 bg-slate-100 rounded flex items-center justify-center text-xs font-bold text-slate-600 shrink-0">
                                            {item.quantity}x
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-slate-800 leading-snug">{item.name}</p>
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
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="p-4 bg-white border-t border-slate-100 flex gap-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-20">
                    <button 
                        onClick={() => setIncomingOrder(null)}
                        className="flex-1 bg-slate-100 text-slate-600 font-bold py-4 rounded-xl hover:bg-slate-200 transition-colors"
                    >
                        RECHAZAR
                    </button>
                    <button 
                        onClick={handleAcceptClick}
                        className="flex-[2] bg-slate-900 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center gap-2"
                    >
                        <span>ACEPTAR PEDIDO</span>
                        <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-xs">
                            {countdown}
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default IncomingOrderModal;
