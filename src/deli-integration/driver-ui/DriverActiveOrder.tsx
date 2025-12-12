import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Navigation, Store, MapPin, MessageSquare, Phone, ShieldAlert, CheckCircle, MessageCircle } from 'lucide-react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import SwipeButton from '../common/SwipeButton';
import DriverChatModal from './DriverChatModal';
import { MAPBOX_TOKEN, MAPBOX_STYLE } from '../config/mapbox';
import { useDelivery } from '../../contexts/DeliveryContext';

// Set Token
mapboxgl.accessToken = MAPBOX_TOKEN;

interface DriverActiveOrderProps {
  activeOrder: any;
  setActiveOrder: (order: any) => void;
  deliveryStep: number;
  setDeliveryStep: (step: number) => void;
  setDriverTab?: (tab: 'dashboard' | 'active') => void;
  isClientView?: boolean;
}

const DriverActiveOrder: React.FC<DriverActiveOrderProps> = ({ 
  activeOrder, 
  setActiveOrder, 
  deliveryStep, 
  setDeliveryStep,
  setDriverTab,
  isClientView = false
}) => {
   const { updateDriverLocation, updateOrderStatus, rateOrder } = useDelivery();
   const mapContainerRef = useRef<HTMLDivElement>(null);
   const mapInstanceRef = useRef<mapboxgl.Map | null>(null);
   const riderMarkerRef = useRef<mapboxgl.Marker | null>(null);
   const storeMarkerRef = useRef<mapboxgl.Marker | null>(null);
   const clientMarkerRef = useRef<mapboxgl.Marker | null>(null);
   const routesRef = useRef<{ leg1: any[]; leg2: any[] }>({ leg1: [], leg2: [] });
   const panTimeoutRef = useRef<any>(null);
   
   const [isChatOpen, setIsChatOpen] = useState(false);
   const [isMoving, setIsMoving] = useState(false);
   const [deliveryStatus, setDeliveryStatus] = useState<'idle' | 'confirmed'>('idle');
   const [rating, setRating] = useState(0);

   // Use coordinates from activeOrder or fallback to defaults
   const STORE_POS = activeOrder?.storeLocation || { lat: -12.055248, lng: -77.045363 };
   const CLIENT_POS = activeOrder?.clientLocation || activeOrder?.location || { lat: -12.062000, lng: -77.035000 };
   
   // Initial Rider Position: Use synced location if available, otherwise default
   const INITIAL_RIDER_POS = activeOrder?.driverStartLocation || activeOrder?.driverLocation || activeOrder?.riderLocation || { lat: STORE_POS.lat - 0.001, lng: STORE_POS.lng - 0.001 };
   
   // Initialize Map ONLY ONCE
    useEffect(() => {
        if (!mapContainerRef.current) return;

        // Initialize Map
        const map = new mapboxgl.Map({
            container: mapContainerRef.current,
            style: MAPBOX_STYLE,
            center: [INITIAL_RIDER_POS.lng, INITIAL_RIDER_POS.lat],
            zoom: 15,
            attributionControl: false,
            pitch: 45, // Add pitch for better 3D feel
        });

        mapInstanceRef.current = map;

        // Add Markers on Load
        map.on('load', () => {
            // Store Marker
            const storeEl = document.createElement('div');
            storeEl.className = 'store-marker';
            storeEl.innerHTML = `
            <div class="flex flex-col items-center transform hover:scale-110 transition-transform z-20">
                <div class="w-10 h-10 bg-[#f59e0b] rounded-full flex items-center justify-center border-[3px] border-white shadow-lg z-10">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>
                </div>
            </div>
            `;
            storeMarkerRef.current = new mapboxgl.Marker(storeEl)
                .setLngLat([STORE_POS.lng, STORE_POS.lat])
                .addTo(map);

            // Client Marker
            const clientEl = document.createElement('div');
            clientEl.className = 'client-marker';
            clientEl.innerHTML = `
            <div class="flex flex-col items-center transform hover:scale-110 transition-transform z-20">
                <div class="w-10 h-10 bg-[#ef4444] rounded-full flex items-center justify-center border-[3px] border-white shadow-lg z-10">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                </div>
            </div>
            `;
            clientMarkerRef.current = new mapboxgl.Marker(clientEl)
                .setLngLat([CLIENT_POS.lng, CLIENT_POS.lat])
                .addTo(map);

            // Rider Marker
            const riderEl = document.createElement('div');
            riderEl.className = 'rider-marker';
            riderEl.innerHTML = `<div class="w-14 h-14 bg-[#4c8479] rounded-full flex items-center justify-center border-4 border-white shadow-2xl pulse-ring"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg></div>`;
            
            riderMarkerRef.current = new mapboxgl.Marker(riderEl)
                .setLngLat([INITIAL_RIDER_POS.lng, INITIAL_RIDER_POS.lat])
                .addTo(map);
        });

        return () => {
             if (mapInstanceRef.current) {
                 mapInstanceRef.current.remove();
                 mapInstanceRef.current = null;
             }
        };

    }, []); // Empty dependency array = run once

    // Update Routes and Markers when activeOrder changes
    useEffect(() => {
        const map = mapInstanceRef.current;
        if (!map || !activeOrder) return;

        // Update Marker Positions if needed (omitted for simplicity as they are static for this demo)
        // But we should fetch the route
        const fetchRoute = async () => {
            try {
                // Leg 1: Rider -> Store
                const leg1Url = `https://api.mapbox.com/directions/v5/mapbox/driving/${INITIAL_RIDER_POS.lng},${INITIAL_RIDER_POS.lat};${STORE_POS.lng},${STORE_POS.lat}?steps=true&geometries=geojson&access_token=${MAPBOX_TOKEN}`;
                const leg1Res = await fetch(leg1Url);
                const leg1Data = await leg1Res.json();

                // Leg 2: Store -> Client
                const leg2Url = `https://api.mapbox.com/directions/v5/mapbox/driving/${STORE_POS.lng},${STORE_POS.lat};${CLIENT_POS.lng},${CLIENT_POS.lat}?steps=true&geometries=geojson&access_token=${MAPBOX_TOKEN}`;
                const leg2Res = await fetch(leg2Url);
                const leg2Data = await leg2Res.json();

                if (leg1Data.routes[0] && leg2Data.routes[0]) {
                    const leg1Coords = leg1Data.routes[0].geometry.coordinates;
                    leg1Coords.unshift([INITIAL_RIDER_POS.lng, INITIAL_RIDER_POS.lat]);
                    leg1Coords.push([STORE_POS.lng, STORE_POS.lat]);

                    const leg2Coords = leg2Data.routes[0].geometry.coordinates;
                    leg2Coords.unshift([STORE_POS.lng, STORE_POS.lat]);
                    leg2Coords.push([CLIENT_POS.lng, CLIENT_POS.lat]);

                    routesRef.current = {
                        leg1: leg1Coords,
                        leg2: leg2Coords
                    };

                    const fullCoordinates = [...routesRef.current.leg1, ...routesRef.current.leg2];
                    
                    const geojson: any = {
                        type: 'Feature',
                        properties: {},
                        geometry: {
                            type: 'LineString',
                            coordinates: fullCoordinates
                        }
                    };

                    if (map.getSource('route')) {
                        (map.getSource('route') as mapboxgl.GeoJSONSource).setData(geojson);
                    } else {
                        if (map.getLayer('route')) map.removeLayer('route');
                        if (map.getSource('route')) map.removeSource('route');
                        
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
                                'line-opacity': 0.8
                            }
                        });
                    }
                    
                    const bounds = fullCoordinates.reduce((bounds, coord) => {
                        return bounds.extend(coord as [number, number]);
                    }, new mapboxgl.LngLatBounds(fullCoordinates[0] as [number, number], fullCoordinates[0] as [number, number]));

                    map.fitBounds(bounds, { padding: { top: 100, bottom: 250, left: 50, right: 50 } });
                }

            } catch (error) {
                console.error("Error fetching routes:", error);
            }
        };

        if (map.loaded()) {
            fetchRoute();
        } else {
            map.on('load', fetchRoute);
        }

    }, [activeOrder?.id]); // Only re-run route fetching if order ID changes

    // CLIENT VIEW: Listen for driver location updates with SMOOTH ANIMATION
    const clientAnimationRef = useRef<number>();
    const clientStartPosRef = useRef<{lat: number, lng: number} | null>(null);
    const clientStartTimeRef = useRef<number>(0);

    useEffect(() => {
        if (!isClientView || !activeOrder?.driverLocation || !riderMarkerRef.current || !mapInstanceRef.current) return;
        
        const targetLat = activeOrder.driverLocation.lat;
        const targetLng = activeOrder.driverLocation.lng;
        
        // Initialize start position if null
        if (!clientStartPosRef.current) {
            clientStartPosRef.current = { lat: targetLat, lng: targetLng };
            riderMarkerRef.current.setLngLat([targetLng, targetLat]);
            mapInstanceRef.current.jumpTo({ center: [targetLng, targetLat] });
            return;
        }

        // If target hasn't changed significantly, skip
        if (Math.abs(clientStartPosRef.current.lat - targetLat) < 0.000001 && 
            Math.abs(clientStartPosRef.current.lng - targetLng) < 0.000001) {
            return;
        }

        // Start Animation
        const startLat = clientStartPosRef.current.lat;
        const startLng = clientStartPosRef.current.lng;
        const duration = 2000; // Match the update interval (2s)
        clientStartTimeRef.current = performance.now();

        const animateClientMarker = () => {
            const now = performance.now();
            const elapsed = now - clientStartTimeRef.current;
            const progress = Math.min(elapsed / duration, 1);
            
            // Ease-out for more natural feel (or linear for constant speed)
            // Using linear here to match the continuous movement of the driver
            const currentLat = startLat + (targetLat - startLat) * progress;
            const currentLng = startLng + (targetLng - startLng) * progress;

            // Update refs
            clientStartPosRef.current = { lat: currentLat, lng: currentLng };

            // Update Visuals
            if (riderMarkerRef.current) {
                riderMarkerRef.current.setLngLat([currentLng, currentLat]);
            }
            if (mapInstanceRef.current && document.visibilityState === 'visible') {
                 // Smooth pan
                 mapInstanceRef.current.panTo([currentLng, currentLat], { duration: 0, animate: false });
            }

            if (progress < 1) {
                clientAnimationRef.current = requestAnimationFrame(animateClientMarker);
            } else {
                // Ensure we hit exactly the target at the end
                clientStartPosRef.current = { lat: targetLat, lng: targetLng };
            }
        };

        if (clientAnimationRef.current) {
            cancelAnimationFrame(clientAnimationRef.current);
        }
        clientAnimationRef.current = requestAnimationFrame(animateClientMarker);

        return () => {
            if (clientAnimationRef.current) cancelAnimationFrame(clientAnimationRef.current);
        };

    }, [activeOrder?.driverLocation?.lat, activeOrder?.driverLocation?.lng, isClientView]);

    // Handle Tab Visibility Changes (Fix for "Crazy" Map behavior)
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible' && mapInstanceRef.current && activeOrder?.driverLocation) {
                console.log("👁️ [ClientMap] Tab visible - Snapping to latest location");
                const { lat, lng } = activeOrder.driverLocation;
                
                // Force resize to ensure map renders correctly
                mapInstanceRef.current.resize();
                
                // Snap to latest location instantly (no animation)
                mapInstanceRef.current.jumpTo({ center: [lng, lat] });
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, [activeOrder?.driverLocation]);

    const animateMovement = useCallback((pathCoordinates: any[], onComplete: () => void) => {
       if (!pathCoordinates || pathCoordinates.length < 2 || !pathCoordinates[0]) {
           onComplete();
           return;
       }

       setIsMoving(true);
       const duration = 3000; // 3 seconds as requested
       const startTime = performance.now(); // or Date.now() for absolute time
       const map = mapInstanceRef.current;
       const marker = riderMarkerRef.current;
       
       // Use setInterval for logic updates (immune to tab throttling to some extent)
       // 100ms interval for smoother updates (approx 10fps)
       const intervalId = setInterval(() => {
           const currentTime = performance.now();
           const elapsed = currentTime - startTime;
           const progress = Math.min(elapsed / duration, 1);
           
           const totalSegments = pathCoordinates.length - 1;
           const currentSegmentFloat = progress * totalSegments;
           const currentSegmentIndex = Math.floor(currentSegmentFloat);
           const segmentProgress = currentSegmentFloat - currentSegmentIndex;

           if (currentSegmentIndex < totalSegments) {
               const start = pathCoordinates[currentSegmentIndex];
               const end = pathCoordinates[currentSegmentIndex + 1];
               
               if (start && end) {
                   const currentLng = start[0] + (end[0] - start[0]) * segmentProgress;
                   const currentLat = start[1] + (end[1] - start[1]) * segmentProgress;

                   // Visual update (local)
                   if (marker) marker.setLngLat([currentLng, currentLat]);
                   if (map) map.panTo([currentLng, currentLat], { animate: false });

                   // SYNC TO CONTEXT (Throttled to ~2s)
                   // Only update context every 20 ticks (2000ms) to prevent overwhelming storage/network
                   if (!isClientView && updateDriverLocation && Math.floor(elapsed / 100) % 20 === 0) {
                       updateDriverLocation(activeOrder.id, currentLat, currentLng);
                   }
               }
           } else {
               // Finished
               const lastPoint = pathCoordinates[pathCoordinates.length - 1];
               if (marker) marker.setLngLat(lastPoint);
               if (map) map.panTo(lastPoint);
               
               // Final sync
               if (!isClientView && updateDriverLocation) {
                    updateDriverLocation(activeOrder.id, lastPoint[1], lastPoint[0]);
               }

               clearInterval(intervalId);
               setIsMoving(false);
               onComplete();
           }
       }, 100); // 100ms updates

       return () => clearInterval(intervalId);
   }, [activeOrder?.id, isClientView, updateDriverLocation]);

    const handleSwipe = () => {
        if (isClientView) return; // Client cannot swipe

        if (deliveryStep === 0) {
            const path = routesRef.current.leg1.length > 0 ? routesRef.current.leg1 : [[INITIAL_RIDER_POS.lng, INITIAL_RIDER_POS.lat], [STORE_POS.lng, STORE_POS.lat]];
            animateMovement(path, () => {
                setDeliveryStep(1);
                // Update Global Status
                if (!isClientView && updateOrderStatus) {
                    updateOrderStatus(activeOrder.id, 'delivering');
                }
            });
        } else if (deliveryStep === 1) {
            const path = routesRef.current.leg2.length > 0 ? routesRef.current.leg2 : [[STORE_POS.lng, STORE_POS.lat], [CLIENT_POS.lng, CLIENT_POS.lat]];
            animateMovement(path, () => {
                setDeliveryStatus('confirmed');
                // Update Global Status
                if (!isClientView && updateOrderStatus) {
                    updateOrderStatus(activeOrder.id, 'delivered');
                }
                setTimeout(() => {
                    setDeliveryStatus('idle');
                    setDeliveryStep(2);
                }, 2000);
            });
        }
    };

   if(!activeOrder) return null; 

   const [displayAddress, setDisplayAddress] = useState<string>("");

   useEffect(() => {
       const fetchAddress = async () => {
           if (deliveryStep === 1 && CLIENT_POS) {
               try {
                   const response = await fetch(
                       `https://api.mapbox.com/geocoding/v5/mapbox.places/${CLIENT_POS.lng},${CLIENT_POS.lat}.json?access_token=${MAPBOX_TOKEN}`
                   );
                   const data = await response.json();
                   if (data.features && data.features.length > 0) {
                       setDisplayAddress(data.features[0].place_name);
                   } else {
                       setDisplayAddress("Dirección desconocida");
                   }
               } catch (error) {
                   console.error("Error fetching address:", error);
                   setDisplayAddress("Error al obtener dirección");
               }
           } else {
               setDisplayAddress(activeOrder.address || "Ver ubicación en mapa");
           }
       };

       fetchAddress();
   }, [deliveryStep, CLIENT_POS, activeOrder.address]);

   const getStepInfo = () => {
       switch(deliveryStep) {
           case 0: return {
               title: "Recoger pedido",
               subtitle: activeOrder.storeName || activeOrder.restaurantName || "Restaurante",
               address: "Ver ubicación en mapa",
               icon: Store,
               color: "text-slate-800",
               action: "Deslizar para confirmar recogida"
           };
           case 1: return {
               title: "Entregar pedido",
               subtitle: activeOrder.client || activeOrder.clientName,
               address: displayAddress || activeOrder.address || "Dirección Cliente",
               icon: MapPin,
               color: "text-[#F08080]",
               action: "Deslizar para finalizar entrega"
           };
           default: return null;
       }
   };

   const stepInfo = getStepInfo();
   const arrivalTime = new Date(Date.now() + 15 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

   return (
       <div className="h-full flex flex-col relative bg-slate-100 overflow-hidden">
            {/* DELIVERY ANIMATION OVERLAY */}
            {deliveryStatus === 'confirmed' && (
                <div className="absolute inset-0 z-[60] flex items-center justify-center bg-[#e0f2f1] animate-in fade-in duration-300">
                    <div className="text-center">
                        <div className="w-32 h-32 bg-[#5cdb5c] rounded-full flex items-center justify-center shadow-2xl animate-in zoom-in duration-500 mx-auto mb-8">
                            <CheckCircle size={64} className="text-white" />
                        </div>
                        <h2 className="text-3xl font-bold text-slate-800 animate-in slide-in-from-bottom-4 duration-500 delay-150">Pedido Finalizado...!</h2>
                    </div>
                </div>
            )}

           {/* Map Layer */}
           <div ref={mapContainerRef} className="absolute inset-0 w-full h-full z-0" />

           {/* Top Floating Header - Reduced Blur */}
           <div className="absolute top-0 left-0 right-0 z-10 p-4 pt-12 flex justify-between items-start pointer-events-none">
                <div className="bg-white/95 px-4 py-2 rounded-full shadow-lg pointer-events-auto flex items-center gap-2 border border-slate-100">
                    <span className={`w-2 h-2 rounded-full animate-pulse ${deliveryStep < 2 ? 'bg-green-500' : 'bg-slate-400'}`}></span>
                    <span className="text-xs font-bold text-slate-700">
                        {isMoving ? 'En movimiento...' : deliveryStep < 2 ? 'En curso' : 'Finalizado'}
                    </span>
                </div>
                {!isClientView && (
                    <button className="bg-white/95 p-3 rounded-full shadow-lg pointer-events-auto text-slate-700 border border-slate-100">
                        <ShieldAlert size={20} />
                    </button>
                )}
           </div>

           {/* Bottom Sheet - Redesigned */}
           <div className="absolute bottom-0 left-0 right-0 z-20 p-4">
               {deliveryStep < 2 && stepInfo ? (
                   <div className={`bg-white/95 rounded-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] p-4 transition-all duration-300 flex flex-col max-h-[55vh] ${isMoving ? 'translate-y-full opacity-50' : 'translate-y-0 opacity-100'}`}>
                       {/* Handle */}
                       <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4 flex-none"></div>

                       {/* Task Header - Fixed */}
                       <div className="flex items-start justify-between mb-4 flex-none">
                           <div className="flex items-center gap-3">
                               <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                                   <stepInfo.icon size={24} className={stepInfo.color} />
                               </div>
                               <div>
                                   <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">ORDEN #{activeOrder.id.toString().slice(-6)}</p>
                                   <h2 className="text-xl font-bold text-slate-900 leading-tight">{stepInfo.title}</h2>
                                   <p className="text-xs text-slate-500">{stepInfo.subtitle}</p>
                               </div>
                           </div>
                           {!isClientView && (
                               <div className="flex gap-2">
                                   <button 
                                       onClick={() => setIsChatOpen(true)}
                                       className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors"
                                   >
                                       <MessageSquare size={20} />
                                   </button>
                                   <button 
                                       onClick={() => window.open(`tel:${activeOrder.clientPhone || '999999999'}`)}
                                       className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors"
                                   >
                                       <Phone size={20} />
                                   </button>
                               </div>
                           )}
                       </div>

                       {/* Scrollable Content */}
                       <div className="overflow-y-auto flex-1 min-h-0 pr-1 space-y-4">
                           {/* Address Card */}
                           <div className="bg-slate-50 rounded-xl p-3 flex justify-between items-center border border-slate-100">
                               <div>
                                   <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">DIRECCIÓN</p>
                                   <p className="text-sm font-medium text-slate-800 leading-tight">{stepInfo.address}</p>
                               </div>
                               <button className="bg-[#4c8479]/10 text-[#4c8479] p-2 rounded-lg hover:bg-[#4c8479] hover:text-white transition-colors flex-none ml-2">
                                   <Navigation size={18} />
                               </button>
                           </div>

                           {/* Client & Arrival Time */}
                           <div className="flex justify-between items-start border-t border-slate-100 pt-3">
                               <div>
                                   <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">CLIENTE</p>
                                   <p className="text-sm font-medium text-slate-900">{activeOrder.client || activeOrder.clientName}</p>
                                   <p className="text-xs text-slate-500">{activeOrder.clientPhone || '999 999 999'}</p>
                               </div>
                               <div className="text-right">
                                   <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">LLEGADA APROX.</p>
                                   <p className="text-sm font-bold text-slate-900">{arrivalTime}</p>
                               </div>
                           </div>

                           {/* Order Details */}
                           <div>
                               <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">PEDIDO</p>
                               <div className="space-y-3">
                                   {(() => {
                                       try {
                                           // Try to parse if it's a JSON string, otherwise fallback to simple display
                                           const items = typeof activeOrder.items === 'string' && activeOrder.items.startsWith('[') 
                                               ? JSON.parse(activeOrder.items) 
                                               : activeOrder.items;

                                           if (Array.isArray(items)) {
                                               return items.map((item: any, idx: number) => (
                                                   <div key={idx} className="bg-white rounded-lg p-2 border border-slate-100 shadow-sm">
                                                       <div className="flex justify-between items-start">
                                                           <span className="font-bold text-slate-800 text-sm">{item.quantity}x {item.name}</span>
                                                           <span className="text-xs font-bold text-slate-500">S/ {(item.price * item.quantity).toFixed(2)}</span>
                                                       </div>
                                                       {/* Options */}
                                                       {(item.options?.fries || (item.options?.creams && item.options.creams.length > 0) || item.options?.doneness || item.options?.spiciness || item.options?.extras) && (
                                                           <div className="mt-1 text-xs text-slate-500 space-y-0.5 pl-2 border-l-2 border-slate-100">
                                                               {item.options.doneness && <p>• {item.options.doneness}</p>}
                                                               {item.options.spiciness && <p>• {item.options.spiciness}</p>}
                                                               {item.options.fries && <p>• {item.options.fries}</p>}
                                                               {item.options.creams && item.options.creams.length > 0 && (
                                                                   <p>• {item.options.creams.join(', ')}</p>
                                                               )}
                                                               {item.options.extras && item.options.extras.length > 0 && (
                                                                   <p>• {item.options.extras.join(', ')}</p>
                                                               )}
                                                           </div>
                                                       )}
                                                       {/* Note */}
                                                       {item.options?.note && (
                                                           <div className="mt-1.5 text-xs bg-yellow-50 text-yellow-800 p-1.5 rounded border border-yellow-100 italic">
                                                               "{item.options.note}"
                                                           </div>
                                                       )}
                                                   </div>
                                               ));
                                           } else {
                                               return <p className="text-sm text-slate-800 mb-1 leading-snug">{String(items)}</p>;
                                           }
                                       } catch (e) {
                                           return <p className="text-sm text-slate-800 mb-1 leading-snug">{activeOrder.items || "Detalles no disponibles"}</p>;
                                       }
                                   })()}
                               </div>
                               <p className="text-xs text-slate-500 mt-2">Pago: Plin</p>
                           </div>

                           {/* Note */}
                           <div className="bg-yellow-50 rounded-xl p-3 flex gap-2 items-start border border-yellow-100">
                               <MessageCircle size={16} className="text-yellow-600 mt-0.5 flex-none" />
                               <p className="text-xs text-yellow-800 font-medium">"Dejar en recepción"</p>
                           </div>
                       </div>

                       {/* Footer - Swipe Button */}
                       <div className="flex-none mt-4">
                           {!isClientView && (
                               <SwipeButton  
                                    key={deliveryStep}
                                    onConfirm={handleSwipe} 
                                    label={stepInfo.action}
                               />
                           )}
                           {isClientView && (
                               <div className="w-full bg-slate-100 text-slate-500 font-medium py-3 rounded-xl text-center text-sm">
                                   {deliveryStep === 0 ? "El rider está recogiendo tu pedido..." : "El rider está en camino..."}
                               </div>
                           )}
                       </div>
                   </div>
               ) : (
                   // Summary Step
                   <div className="bg-white rounded-3xl shadow-2xl p-6 animate-in slide-in-from-right">
                        <div className="text-center mb-6">
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CheckCircle size={40} className="text-green-500" />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-900 mb-1">¡Pedido Completado!</h2>
                            <p className="text-sm text-slate-400">Orden #{activeOrder.id.toString().slice(-6)} • {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>

                        {/* Timeline Card */}
                        <div className="bg-slate-50 rounded-2xl p-5 mb-6 border border-slate-100">
                            <div className="relative pl-4 border-l-2 border-slate-200 space-y-6 ml-1">
                                {/* Pickup */}
                                <div className="relative">
                                    <div className="absolute -left-[21px] top-1 w-3 h-3 bg-white border-[3px] border-slate-300 rounded-full"></div>
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">RECOGIDO EN</p>
                                        <h3 className="font-bold text-slate-800">{activeOrder.storeName || activeOrder.restaurantName || "Restaurante"}</h3>
                                    </div>
                                </div>

                                {/* Dropoff */}
                                <div className="relative">
                                    <div className="absolute -left-[21px] top-1 w-3 h-3 bg-white border-[3px] border-[#4c8479] rounded-full"></div>
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">ENTREGADO A</p>
                                        <h3 className="font-bold text-slate-800">{activeOrder.client || activeOrder.clientName}</h3>
                                        <p className="text-xs text-slate-500 mt-0.5">{activeOrder.address}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Payment Details */}
                        <div className="bg-slate-50 rounded-2xl p-5 mb-6 border border-slate-100 space-y-3">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-500">Método de Pago</span>
                                <span className="font-medium text-slate-900">Plin</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-500">Tarifa Base</span>
                                <span className="font-medium text-slate-900">S/ {(activeOrder.total * 0.8).toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-500">Propina</span>
                                <span className="font-medium text-slate-900">S/ {(activeOrder.total * 0.2).toFixed(2)}</span>
                            </div>
                            <div className="pt-3 mt-3 border-t border-slate-200 flex justify-between items-center">
                                <span className="font-bold text-slate-900">Total Ganado</span>
                                <span className="text-xl font-bold text-[#4c8479]">S/ {activeOrder.total.toFixed(2)}</span>
                            </div>
                        </div>

                        {isClientView ? (
                            <div className="space-y-4">
                                <p className="text-slate-600 text-center">¿Cómo estuvo tu experiencia?</p>
                                <div className="flex justify-center gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button 
                                            key={star} 
                                            onClick={() => setRating(star)}
                                            className={`${rating >= star ? 'text-yellow-400' : 'text-slate-300'} hover:scale-110 transition-transform`}
                                        >
                                            <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                                                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                                            </svg>
                                        </button>
                                    ))}
                                </div>
                                <button 
                                    onClick={() => {
                                        if (rateOrder && activeOrder) {
                                            rateOrder(activeOrder.id, rating);
                                        }
                                        window.location.href = '/'; 
                                    }}
                                    disabled={rating === 0}
                                    className={`w-full ${rating > 0 ? 'bg-[#4c8479]' : 'bg-slate-300'} text-white font-medium py-4 rounded-xl shadow-lg mt-4 transition-colors`}
                                >
                                    Enviar Calificación
                                </button>
                            </div>
                        ) : (
                            <button 
                                onClick={() => {
                                    setActiveOrder(null);
                                    if (setDriverTab) setDriverTab('dashboard');
                                    setDeliveryStep(0);
                                }}
                                className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl shadow-lg active:scale-95 transition-transform"
                            >
                                Volver al Mapa
                            </button>
                        )}
                   </div>
               )}
           </div>

           {/* Chat Modal */}
           <DriverChatModal 
                isOpen={isChatOpen} 
                onClose={() => setIsChatOpen(false)} 
                clientName={activeOrder.client || activeOrder.clientName}
           />
       </div>
   );
};

export default DriverActiveOrder;
