import React, { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { useDelivery } from '../../contexts/DeliveryContext';

import { MAPBOX_TOKEN } from '../../deli-integration/config/mapbox';

// Token provided by user
mapboxgl.accessToken = MAPBOX_TOKEN;

interface MapComponentProps {
  interactive?: boolean;
  showCourier?: boolean;
  height?: string;
  route?: any; // GeoJSON route
  courierPosition?: { lat: number; lng: number };
}

export default function MapComponent({ interactive = true, showCourier = false, height = '400px', route, courierPosition }: MapComponentProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const marker = useRef<mapboxgl.Marker | null>(null);
  const courierMarker = useRef<mapboxgl.Marker | null>(null);
  const { setDeliveryLocation, deliveryLocation } = useDelivery();

  // Restaurant location (Example: Lima, Peru - Miraflores)
  const RESTAURANT_LOCATION = { lat: -12.1211, lng: -77.0293 }; 

  useEffect(() => {
    if (map.current) return; // initialize map only once
    if (!mapContainer.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [RESTAURANT_LOCATION.lng, RESTAURANT_LOCATION.lat],
      zoom: 13,
    });

    map.current.on('load', () => {
      // Add restaurant marker
      const el = document.createElement('div');
      el.className = 'restaurant-marker';
      el.style.backgroundImage = 'url(https://cdn-icons-png.flaticon.com/512/1046/1046784.png)';
      el.style.width = '40px';
      el.style.height = '40px';
      el.style.backgroundSize = '100%';
      
      new mapboxgl.Marker(el)
        .setLngLat([RESTAURANT_LOCATION.lng, RESTAURANT_LOCATION.lat])
        .addTo(map.current!);

      // Add route source and layer if route exists initially
      if (route) {
        addRouteLayer(route);
      }
    });

    if (interactive) {
      map.current.on('click', async (e) => {
        const { lng, lat } = e.lngLat;
        
        if (marker.current) {
          marker.current.setLngLat([lng, lat]);
        } else {
          marker.current = new mapboxgl.Marker({ color: '#f97316' })
            .setLngLat([lng, lat])
            .addTo(map.current!);
        }

        // Reverse geocoding
        let address = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
        try {
            const response = await fetch(
                `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}`
            );
            const data = await response.json();
            if (data.features && data.features.length > 0) {
                address = data.features[0].place_name;
            }
        } catch (error) {
            console.error("Error fetching address:", error);
        }

        setDeliveryLocation({
          lat,
          lng,
          address,
        });
      });
    }
  }, []);

  // Update customer marker (Delivery Location)
  useEffect(() => {
    if (!map.current || !deliveryLocation) return;

    if (marker.current) {
      marker.current.setLngLat([deliveryLocation.lng, deliveryLocation.lat]);
    } else {
      // Create a custom element for the customer home
      const el = document.createElement('div');
      el.className = 'customer-marker';
      el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#ef4444" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-8 h-8 drop-shadow-lg"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
      el.style.width = '32px';
      el.style.height = '32px';

      marker.current = new mapboxgl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat([deliveryLocation.lng, deliveryLocation.lat])
        .addTo(map.current);
    }
  }, [deliveryLocation]);

  const addRouteLayer = (routeData: any) => {
    if (!map.current) return;
    
    const geoJson: GeoJSON.Feature<GeoJSON.Geometry> = {
      type: 'Feature',
      properties: {},
      geometry: routeData.geometry
    };

    if (map.current.getSource('route')) {
      (map.current.getSource('route') as mapboxgl.GeoJSONSource).setData(geoJson);
    } else {
      map.current.addSource('route', {
        type: 'geojson',
        data: geoJson
      });
      
      map.current.addLayer({
        id: 'route',
        type: 'line',
        source: 'route',
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': '#3b82f6', // blue-500 (lighter blue like in the image)
          'line-width': 6,
          'line-opacity': 0.8
        }
      });
    }

    // Fit bounds to route with padding
    const coordinates = routeData.geometry.coordinates;
    const bounds = new mapboxgl.LngLatBounds(coordinates[0], coordinates[0]);
    for (const coord of coordinates) {
      bounds.extend(coord as [number, number]);
    }
    map.current.fitBounds(bounds, { padding: { top: 100, bottom: 100, left: 100, right: 100 } });
  };

  // Update route when prop changes
  useEffect(() => {
    if (map.current && route) {
      if (map.current.isStyleLoaded()) {
        addRouteLayer(route);
      } else {
        map.current.once('load', () => addRouteLayer(route));
      }
    }
  }, [route]);

  // Update courier marker
  useEffect(() => {
    if (!map.current || !showCourier) return;

    if (courierPosition) {
      if (!courierMarker.current) {
        const el = document.createElement('div');
        el.className = 'courier-marker';
        el.style.backgroundImage = 'url(https://cdn-icons-png.flaticon.com/512/709/709790.png)'; // Scooter icon
        el.style.width = '48px'; // Slightly larger
        el.style.height = '48px';
        el.style.backgroundSize = '100%';
        el.style.filter = 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))'; // Add shadow for visibility

        courierMarker.current = new mapboxgl.Marker(el)
          .setLngLat([courierPosition.lng, courierPosition.lat])
          .addTo(map.current);
      } else {
        courierMarker.current.setLngLat([courierPosition.lng, courierPosition.lat]);
      }
    }
  }, [courierPosition, showCourier]);

  return <div ref={mapContainer} style={{ height, width: '100%', borderRadius: '1rem' }} />;
}
