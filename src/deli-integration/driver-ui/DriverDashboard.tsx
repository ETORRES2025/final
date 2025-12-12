import React, { useState, useEffect, useRef } from 'react';
import { Truck, CheckCircle2, Map as MapIcon, History, DollarSign } from 'lucide-react';
import mapboxgl from 'mapbox-gl';
import DriverOpportunitiesView from './DriverOpportunitiesView';
import { useDelivery } from '../../contexts/DeliveryContext';
import OrderHistoryDetailModal from './OrderHistoryDetailModal';

import { MAPBOX_TOKEN, MAPBOX_STYLE } from '../config/mapbox';

// Set Mapbox Token
mapboxgl.accessToken = MAPBOX_TOKEN;

interface DriverDashboardProps {
    handleMotivateDriver?: () => void;
    isAILoading?: boolean;
    driverMotivation?: string;
    setIncomingOrder?: (order: any) => void;
    acceptOrder: (order: any) => void;
    onOnlineStatusChange?: (isOnline: boolean) => void;
    AVAILABLE_ORDERS?: any[];
}

const DriverDashboard: React.FC<DriverDashboardProps> = ({ acceptOrder, AVAILABLE_ORDERS = [] }) => {
  const [activeTab, setActiveTab] = useState<'panel' | 'orders'>('panel');
  const [riderLocation, setRiderLocation] = useState<{lat: number, lng: number} | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<mapboxgl.Map | null>(null);
  const riderMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const placesMarkersRef = useRef<mapboxgl.Marker[]>([]);
  const [nearbyPlaces, setNearbyPlaces] = useState<any[]>([]);
  const [selectedHistoryOrder, setSelectedHistoryOrder] = useState<any>(null);

  // Acceptance Animation State
  const [acceptanceStatus, setAcceptanceStatus] = useState<'idle' | 'accepting' | 'confirmed'>('idle');
  const [selectedOpportunity, setSelectedOpportunity] = useState<any>(null);
  const [countdown, setCountdown] = useState(5);

  const mapMapboxTypeToAppType = (maki: string, category: string) => {
      if (maki === 'park' || category?.includes('park')) return 'park';
      if (maki === 'lodging' || category?.includes('hotel')) return 'hotel';
      if (maki === 'hospital' || category?.includes('hospital') || category?.includes('clinic') || category?.includes('doctor')) return 'hospital';
      if (maki === 'pharmacy' || category?.includes('pharmacy')) return 'pharmacy';
      if (maki === 'fast-food' || category?.includes('burger') || category?.includes('pizza')) return 'fast-food';
      if (maki === 'restaurant' || maki === 'cafe' || category?.includes('food')) return 'restaurant';
      if (maki === 'grocery' || maki === 'shop' || category?.includes('shop')) return 'supermarket';
      return 'restaurant'; // Default fallback
  };

  // Handle Initial Location (Run on Mount)
  useEffect(() => {
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition((position) => {
            const { latitude, longitude } = position.coords;
            setRiderLocation({ lat: latitude, lng: longitude });
        }, (error) => {
            console.error("Error getting location", error);
            setRiderLocation({ lat: -7.16378, lng: -78.50027 }); // Default Cajamarca
        });
    } else {
        setRiderLocation({ lat: -7.16378, lng: -78.50027 });
    }
  }, []);

  // Initialize Map & Real-time POI Extraction
  useEffect(() => {
      if (!mapContainerRef.current || activeTab !== 'panel') return;
      if (mapInstanceRef.current) return;

      const map = new mapboxgl.Map({
          container: mapContainerRef.current,
          style: MAPBOX_STYLE,
          center: [-78.50027, -7.16378], // Default Cajamarca (lng, lat)
          zoom: 16, // Higher zoom to see POIs
          attributionControl: false
      });

      mapInstanceRef.current = map;

      // Function to fetch city-wide places via API
      const fetchCityWidePlaces = async (lat: number, lng: number) => {
          try {
              const categories = ['restaurant', 'cafe', 'bakery', 'shopping_mall', 'pharmacy', 'market'];
              const promises = categories.map(cat => 
                  fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${cat}.json?proximity=${lng},${lat}&limit=25&types=poi&access_token=${MAPBOX_TOKEN}`)
                      .then(res => res.json())
              );

              const results = await Promise.all(promises);
              const apiPlaces = results.flatMap(data => data.features || []).map(f => {
                  const maki = f.properties.maki || (f.properties.category || '').split(',')[0].trim();
                  const category = f.properties.category || '';
                  
                  return {
                      id: f.id,
                      name: f.text,
                      lat: f.center[1],
                      lng: f.center[0],
                      type: mapMapboxTypeToAppType(maki, category),
                  };
              });
              return apiPlaces;
          } catch (e) {
              console.error("Error fetching city-wide places:", e);
              return [];
          }
      };

      // Function to extract POIs directly from the map tiles
      const updateMarkers = async () => {
          const map = mapInstanceRef.current;
          if (!map || !map.getStyle()) return;

          // 1. Viewport POIs (High Precision, Local)
          const features = map.queryRenderedFeatures({ layers: ['poi-label'] });
          
          const viewportPlaces = features.map(f => {
              const maki = f.properties?.maki || '';
              const category = f.properties?.type || '';
              const relevantTypes = ['restaurant', 'fast-food', 'cafe', 'grocery', 'shop', 'pharmacy', 'hospital', 'park', 'lodging'];
              
              if (!relevantTypes.some(t => maki.includes(t) || category.includes(t))) return null;
              if (!f.properties?.name) return null;

              return {
                  id: f.properties.name + (f.geometry as any).coordinates.join(','),
                  name: f.properties.name,
                  lat: (f.geometry as any).coordinates[1],
                  lng: (f.geometry as any).coordinates[0],
                  type: mapMapboxTypeToAppType(maki, category),
              };
          }).filter(Boolean);

          // 2. City-Wide POIs (Background Fetch - ALWAYS fetch to ensure variety)
          let allPlaces: any[] = [...viewportPlaces];
          
          if (riderLocation) {
             const apiPlaces = await fetchCityWidePlaces(riderLocation.lat, riderLocation.lng);
             allPlaces = [...allPlaces, ...apiPlaces];
          }

          // Deduplicate by Name
          const uniquePlacesMap = new Map();
          allPlaces.forEach(p => {
              if (!uniquePlacesMap.has(p.name)) {
                  uniquePlacesMap.set(p.name, p);
              }
          });
          
          const uniquePlaces = Array.from(uniquePlacesMap.values());
          setNearbyPlaces(uniquePlaces.slice(0, 60));
      };

      map.on('load', () => {
          updateMarkers();
          map.on('moveend', updateMarkers);
      });

      return () => {
          map.remove();
          mapInstanceRef.current = null;
          riderMarkerRef.current = null;
      };
  }, [riderLocation, activeTab]); 

  // Update Map Markers
  useEffect(() => {
    if (!mapInstanceRef.current || !riderLocation) return;
    const map = mapInstanceRef.current;

    // Render Rider Marker
    if (!riderMarkerRef.current) {
        const el = document.createElement('div');
        el.className = 'rider-marker';
        el.innerHTML = `<div class="w-12 h-12 bg-[#4c8479] rounded-full flex items-center justify-center border-4 border-white shadow-xl pulse-ring"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg></div>`;
        
        riderMarkerRef.current = new mapboxgl.Marker(el)
            .setLngLat([riderLocation.lng, riderLocation.lat])
            .addTo(map);
            
        map.flyTo({
            center: [riderLocation.lng, riderLocation.lat],
            zoom: 17,
            speed: 1.5
        });
    } else {
        riderMarkerRef.current.setLngLat([riderLocation.lng, riderLocation.lat]);
    }

    // Render Places (POIs)
    placesMarkersRef.current.forEach(marker => marker.remove());
    placesMarkersRef.current = [];

    if (nearbyPlaces.length > 0) {
        nearbyPlaces.forEach(place => {
            let iconHtml = '';
            let bgColor = 'bg-slate-500';

            if (place.type === 'restaurant') {
                iconHtml = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`;
                bgColor = 'bg-[#FF9E67]';
            } else {
                // Generic fallback
                 iconHtml = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
            }

            const el = document.createElement('div');
            el.className = 'place-marker group';
            el.innerHTML = `
                <div class="flex flex-col items-center transform transition-transform hover:scale-110 hover:z-50 cursor-pointer">
                    <div class="w-7 h-7 ${bgColor} rounded-full flex items-center justify-center border-[1.5px] border-white shadow-md z-10">
                        ${iconHtml}
                    </div>
                    <div class="mt-1 bg-white px-2 py-0.5 rounded shadow-[0_1px_3px_rgba(0,0,0,0.2)] border border-black/5 text-[10px] font-semibold text-slate-700 whitespace-nowrap z-0 max-w-[120px] truncate leading-tight">
                        ${place.name}
                    </div>
                </div>
            `;

            const marker = new mapboxgl.Marker(el)
                .setLngLat([place.lng, place.lat])
                .addTo(map);
            
            placesMarkersRef.current.push(marker);
        });
    }
  }, [riderLocation, nearbyPlaces, activeTab]);

  // Countdown Logic
  useEffect(() => {
    let timer: any;
    if (acceptanceStatus === 'accepting' && countdown > 0) {
        timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    } else if (acceptanceStatus === 'accepting' && countdown === 0) {
        setAcceptanceStatus('confirmed');
        setTimeout(() => {
            acceptOrder(selectedOpportunity);
            setAcceptanceStatus('idle');
            setSelectedOpportunity(null);
        }, 1500);
    }
    return () => clearTimeout(timer);
  }, [acceptanceStatus, countdown, selectedOpportunity, acceptOrder]);

  const handleOrderSelect = (order: any) => {
    setSelectedOpportunity(order);
    setCountdown(5);
    setAcceptanceStatus('accepting');
  };

  const handleCancelAcceptance = () => {
    setAcceptanceStatus('idle');
    setSelectedOpportunity(null);
  };

  const getNearestStreetName = (lat: number, lng: number) => {
      if (!mapInstanceRef.current) return null;
      const map = mapInstanceRef.current;
      try {
          const point = map.project([lng, lat]);
          const features = map.queryRenderedFeatures(
              [[point.x - 20, point.y - 20], [point.x + 20, point.y + 20]]
          );
          const road = features.find(f => 
              (f.layer?.id?.includes('road') || f.layer?.id?.includes('street') || f.layer?.id?.includes('way')) && 
              f.properties && f.properties.name
          );
          return road?.properties?.name || null;
      } catch (e) {
          return null;
      }
  };

  // Calculate Earnings
  const { getDriverOrders, drivers } = useDelivery();
  const currentDriverId = drivers[0]?.id || 'd1'; // Mock ID for demo
  const allDriverOrders = getDriverOrders(currentDriverId);
  const myOrders = allDriverOrders.filter(o => o.status === 'delivered');
  const totalEarnings = myOrders.reduce((sum, o) => sum + (o.total || 0), 0);

  return (
    <div className="h-full flex flex-col relative bg-slate-100 overflow-hidden">
        {/* Detail Modal */}
        {selectedHistoryOrder && (
            <OrderHistoryDetailModal 
                order={selectedHistoryOrder} 
                onClose={() => setSelectedHistoryOrder(null)} 
            />
        )}

        {/* ACCEPTANCE OVERLAYS */}
        {acceptanceStatus === 'accepting' && (
            <div className="absolute inset-0 z-[60] bg-[#e0f2f1] flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
                <div className="w-full max-w-xs bg-[#80cbc4] rounded-2xl p-4 mb-12 shadow-lg">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="font-medium text-slate-900 text-xl">{selectedOpportunity?.client}</h3>
                            <p className="text-sm text-slate-700 mt-1">{selectedOpportunity?.address}</p>
                        </div>
                        <div className="text-right">
                            <span className="block font-medium text-slate-900 text-2xl">S/ {selectedOpportunity?.price.toFixed(2)}</span>
                            <span className="text-sm text-slate-700">{selectedOpportunity?.distance}</span>
                        </div>
                    </div>
                </div>
                <div className="relative mb-8">
                    <Truck size={80} className="text-slate-800 animate-bounce" />
                    <div className="absolute -right-2 -top-2 w-6 h-6 bg-yellow-400 rounded-full animate-ping" />
                </div>
                <h2 className="text-2xl font-medium text-slate-800 mb-2">Aceptando carrera...!</h2>
                <p className="text-6xl font-medium text-slate-900 mb-16">{countdown} s</p>
                <button 
                    onClick={handleCancelAcceptance}
                    className="w-full max-w-xs bg-[#ef5350] text-white font-medium py-4 rounded-xl shadow-lg active:scale-95 transition-transform"
                >
                    CANCELAR
                </button>
            </div>
        )}

        {acceptanceStatus === 'confirmed' && (
            <div className="absolute inset-0 z-[60] bg-[#e0f2f1] flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
                <div className="w-40 h-40 bg-[#66bb6a] rounded-full flex items-center justify-center shadow-2xl animate-in zoom-in duration-300 mb-8">
                    <CheckCircle2 size={80} className="text-white" />
                </div>
                <h2 className="text-3xl font-medium text-slate-800">Pedido confirmado...!</h2>
            </div>
        )}

        {/* MAIN CONTENT AREA */}
        <div className="flex-1 relative overflow-hidden pb-20">
            {activeTab === 'panel' ? (
                <>
                    {/* Map Background */}
                    <div ref={mapContainerRef} className="absolute inset-0 z-0 grayscale-[20%]"></div>

                    {/* Opportunities Feed */}
                    <div className="absolute bottom-0 left-0 right-0 z-20 pointer-events-none flex flex-col justify-end">
                        <DriverOpportunitiesView 
                            onAcceptOrder={handleOrderSelect} 
                            nearbyPlaces={nearbyPlaces} 
                            riderLocation={riderLocation || undefined}
                            getStreetName={getNearestStreetName}
                            availableOrders={AVAILABLE_ORDERS}
                        />
                    </div>
                </>
            ) : (
                /* HISTORY / ORDERS TAB */
                <div className="h-full overflow-y-auto bg-slate-50 p-6 animate-in slide-in-from-right duration-300">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-slate-800">Mis Ganancias</h2>
                        <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">
                            Total: S/ {totalEarnings.toFixed(2)}
                        </div>
                    </div>
                    
                    {/* Earnings Card */}
                    <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 mb-8">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-slate-500 font-medium">Ganancias de hoy</span>
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                <DollarSign className="text-green-600" size={20} />
                            </div>
                        </div>
                        <h3 className="text-4xl font-bold text-slate-900">S/ {totalEarnings.toFixed(2)}</h3>
                        <p className="text-sm text-slate-400 mt-2">{myOrders.length} pedidos completados</p>
                    </div>

                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-slate-800">HISTORIAL</h3>
                        <button className="text-xs font-bold text-slate-500 border border-slate-300 px-3 py-1 rounded-full" onClick={() => setActiveTab('panel')}>IR AL MAPA</button>
                    </div>

                    <div className="space-y-4">
                        {myOrders.length === 0 ? (
                            <div className="text-center py-10 text-slate-400">
                                <History size={48} className="mx-auto mb-4 opacity-50" />
                                <p>No hay pedidos completados hoy</p>
                            </div>
                        ) : (
                            myOrders.map((order: any) => (
                                <div 
                                    key={order.id} 
                                    onClick={() => setSelectedHistoryOrder(order)} // Click Handler
                                    className="bg-[#99d5c9] rounded-2xl p-5 mb-4 shadow-sm relative overflow-hidden cursor-pointer active:scale-95 transition-transform hover:shadow-md"
                                >
                                    {/* Header */}
                                    <div className="flex justify-between items-start mb-4 relative z-10">
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">ORDEN #{order.id.toString().slice(-6)}</p>
                                            <p className="text-xs text-slate-600 font-medium">
                                                {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                        <span className="text-xl font-bold text-slate-800">S/ {(order.total || 0).toFixed(2)}</span>
                                    </div>

                                    {/* Timeline */}
                                    <div className="relative z-10 pl-2 border-l-2 border-slate-600/20 ml-1 space-y-4 mb-4">
                                        <div className="relative">
                                            <span className="absolute -left-[13px] top-1 w-3 h-3 rounded-full border-2 border-slate-500 bg-[#99d5c9]"></span>
                                            <p className="text-[10px] font-bold text-slate-600 uppercase">RECOGIDO EN</p>
                                            <p className="text-sm text-slate-800 font-medium">{order.restaurantName || order.restaurant}</p>
                                        </div>
                                        <div className="relative">
                                            <span className="absolute -left-[13px] top-1 w-3 h-3 rounded-full border-2 border-slate-500 bg-[#99d5c9]"></span>
                                            <p className="text-[10px] font-bold text-slate-600 uppercase">ENTREGADO A</p>
                                            <p className="text-sm text-slate-800 font-medium">{order.clientName || order.client}</p>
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
                                        <span className="text-xs text-slate-600">
                                            {new Date(order.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>

        {/* BOTTOM NAVBAR */}
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-white border-t border-slate-200 flex items-center justify-around z-50 shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
            <button 
                onClick={() => setActiveTab('panel')}
                className={`flex flex-col items-center justify-center gap-1 w-full h-full transition-colors ${activeTab === 'panel' ? 'text-[#4c8479]' : 'text-slate-400 hover:text-slate-600'}`}
            >
                <MapIcon size={24} strokeWidth={activeTab === 'panel' ? 2.5 : 2} />
                <span className="text-xs font-medium">Panel del Rider</span>
            </button>
            
            <div className="w-[1px] h-8 bg-slate-200"></div>

            <button 
                onClick={() => setActiveTab('orders')}
                className={`flex flex-col items-center justify-center gap-1 w-full h-full transition-colors ${activeTab === 'orders' ? 'text-[#4c8479]' : 'text-slate-400 hover:text-slate-600'}`}
            >
                <History size={24} strokeWidth={activeTab === 'orders' ? 2.5 : 2} />
                <span className="text-xs font-medium">Pedidos</span>
            </button>
        </div>
    </div>
  );
};

export default DriverDashboard;
