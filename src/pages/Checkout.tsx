import React, { useState } from 'react';
import { useDelivery } from '../contexts/DeliveryContext';
import { useClientAuth } from '../contexts/ClientAuthContext';
import MapComponent from '../components/Map/MapComponent';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, MapPin, Truck, LogIn, UserPlus } from 'lucide-react';

export default function Checkout() {
  const { cart, deliveryLocation, createOrder } = useDelivery();
  const { client } = useClientAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = 5.00;
  const grandTotal = total + deliveryFee;

  const handlePlaceOrder = async () => {
    if (!deliveryLocation) {
      alert('Por favor selecciona una ubicación de entrega en el mapa.');
      return;
    }

    if (!client) {
      alert('Debes iniciar sesión para realizar un pedido.');
      navigate('/login');
      return;
    }

    setLoading(true);
    
    // Create the order in the new system
    createOrder({
      userId: client.id,
      clientName: client.name,
      clientPhone: client.phone,
      clientEmail: client.email,
      restaurantName: 'Bella Vista',
      items: JSON.stringify(cart),
      total: grandTotal,
      address: deliveryLocation.address,
      location: { lat: deliveryLocation.lat, lng: deliveryLocation.lng }
    });

    setTimeout(() => {
      setLoading(false);
      navigate('/tracking'); // Redirect to the new tracking page
    }, 1500);
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold text-neutral-900 mb-4">Tu carrito está vacío</h2>
        <button 
          onClick={() => navigate('/menu')}
          className="text-amber-600 font-medium hover:underline"
        >
          Volver al menú
        </button>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="min-h-screen pt-24 pb-12 bg-neutral-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-neutral-100 text-center">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <LogIn className="w-8 h-8 text-amber-600" />
          </div>
          <h2 className="text-2xl font-bold text-neutral-900 mb-2">Inicia Sesión</h2>
          <p className="text-neutral-600 mb-8">
            Para completar tu pedido, necesitas iniciar sesión o crear una cuenta.
          </p>
          
          <div className="space-y-4">
            <Link 
              to="/login"
              className="w-full py-3.5 rounded-xl bg-amber-500 text-white font-bold shadow-lg shadow-amber-500/30 hover:bg-amber-600 transition-all flex items-center justify-center gap-2"
            >
              <LogIn className="w-5 h-5" />
              Iniciar Sesión
            </Link>
            <Link 
              to="/register"
              className="w-full py-3.5 rounded-xl bg-white text-neutral-900 font-bold border-2 border-neutral-200 hover:border-amber-500 hover:text-amber-600 transition-all flex items-center justify-center gap-2"
            >
              <UserPlus className="w-5 h-5" />
              Crear Cuenta
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 pt-24 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-neutral-900 mb-8">Finalizar Pedido</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Details */}
          <div className="space-y-6">
            {/* Order Summary */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-100">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Truck className="text-amber-600" />
                Resumen del Pedido
              </h2>
              <div className="space-y-3 mb-4">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span>{item.quantity}x {item.name}</span>
                    <span className="font-medium">S/ {(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-neutral-100 pt-4 space-y-2">
                <div className="flex justify-between text-neutral-600">
                  <span>Subtotal</span>
                  <span>S/ {total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Delivery</span>
                  <span>S/ {deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-neutral-900 pt-2">
                  <span>Total</span>
                  <span>S/ {grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Payment Method (Mock) */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-100">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <CreditCard className="text-amber-600" />
                Método de Pago
              </h2>
              <div className="p-4 border border-amber-200 bg-amber-50 rounded-xl flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-amber-600 border-2 border-white shadow-sm"></div>
                <span className="font-medium text-neutral-900">Pago contra entrega (Efectivo o Yape)</span>
              </div>
            </div>
          </div>

          {/* Right Column: Map */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-100 h-full flex flex-col">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <MapPin className="text-amber-600" />
                Ubicación de Entrega
              </h2>
              <p className="text-sm text-neutral-600 mb-4">
                Haz clic en el mapa para seleccionar tu ubicación exacta.
              </p>
              <div className="flex-1 min-h-[300px] rounded-xl overflow-hidden border border-neutral-200 relative">
                <MapComponent interactive={true} height="100%" />
                {deliveryLocation && (
                  <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur p-3 rounded-lg shadow-lg text-sm">
                    <p className="font-bold text-neutral-900">Ubicación seleccionada:</p>
                    <p className="text-neutral-600 truncate">{deliveryLocation.address}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-8 flex justify-end">
          <button
            onClick={handlePlaceOrder}
            disabled={loading || !deliveryLocation}
            className={`px-8 py-4 rounded-xl font-bold text-lg shadow-lg transition-all transform hover:scale-105 ${
              loading || !deliveryLocation
                ? 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:shadow-xl'
            }`}
          >
            {loading ? 'Procesando...' : `Confirmar Pedido - S/ ${grandTotal.toFixed(2)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
