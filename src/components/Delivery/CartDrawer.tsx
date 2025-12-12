import { useDelivery } from '../../contexts/DeliveryContext';
import { ShoppingBag, Trash2, Plus, Minus, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { menuItems } from '../../config/menuData';

export default function CartDrawer() {
  const { cart, removeFromCart, updateQuantity, isCartOpen, setIsCartOpen, addToCart } = useDelivery();
  
  const upsellItems = menuItems.filter(item => item.category === 'postres' || item.category === 'bebidas').slice(0, 5);

  if (!isCartOpen) return null;

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
      ></div>

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-in-right">
        
        {/* Header */}
        <div className="p-4 flex items-center justify-between bg-white border-b border-neutral-100">
            <button 
                onClick={() => setIsCartOpen(false)}
                className="p-2 hover:bg-neutral-100 rounded-full transition-colors"
            >
                <ChevronRight className="w-6 h-6 text-neutral-900" />
            </button>
            <h2 className="text-lg font-bold text-neutral-900">Tu carrito</h2>
            <div className="w-10"></div> {/* Spacer for centering */}
        </div>



        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-neutral-50">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-neutral-400 space-y-4">
              <ShoppingBag className="w-16 h-16 opacity-20" />
              <p>Tu carrito está vacío</p>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="text-amber-600 font-medium hover:underline"
              >
                Volver al menú
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="flex gap-4 bg-white p-4 rounded-2xl shadow-sm border border-neutral-100">
                {/* Image */}
                <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-neutral-100">
                    <img 
                        src={item.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=80"} 
                        alt={item.name} 
                        className="w-full h-full object-cover"
                    />
                </div>

                {/* Details */}
                <div className="flex-1 flex flex-col justify-between">
                    <div>
                        <div className="flex justify-between items-start">
                            <h3 className="font-bold text-neutral-900 leading-tight">{item.name}</h3>
                            <button 
                                onClick={() => removeFromCart(item.id)}
                                className="text-neutral-400 hover:text-red-500 transition-colors"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                        <p className="text-amber-600 font-bold text-sm mt-1">S/ {item.price.toFixed(2)}</p>
                        
                        {/* Options Display */}
                        {(item.options?.fries || (item.options?.creams && item.options.creams.length > 0)) && (
                            <div className="mt-2 text-xs text-neutral-500 space-y-0.5">
                                {item.options.fries && <p>• {item.options.fries}</p>}
                                {item.options.creams && item.options.creams.length > 0 && (
                                    <p>• {item.options.creams.join(', ')}</p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-3 mt-3 self-end">
                         <div className="flex items-center bg-neutral-100 rounded-lg h-8">
                            <button 
                                onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                                className="w-8 h-full flex items-center justify-center text-neutral-600 hover:bg-neutral-200 rounded-l-lg transition-colors"
                            >
                                <Minus size={14} />
                            </button>
                            <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                            <button 
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="w-8 h-full flex items-center justify-center text-neutral-600 hover:bg-neutral-200 rounded-r-lg transition-colors"
                            >
                                <Plus size={14} />
                            </button>
                         </div>
                    </div>
                </div>
              </div>
            ))
          )}

          {/* Upsell Section */}
          {cart.length > 0 && upsellItems.length > 0 && (
              <div className="mt-8">
                  <h3 className="font-bold text-lg text-neutral-900 mb-4">¿Te tienta algo más?</h3>
                  <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                      {upsellItems.map((item) => (
                          <div key={item.id} className="min-w-[140px] w-[140px] bg-white rounded-xl p-3 shadow-sm border border-neutral-100 flex flex-col">
                              <div className="h-24 bg-neutral-100 rounded-lg mb-2 overflow-hidden shrink-0">
                                  <img src={item.image} className="w-full h-full object-cover" alt={item.name} />
                              </div>
                              <p className="font-medium text-sm text-neutral-900 truncate">{item.name}</p>
                              <div className="flex justify-between items-center mt-auto pt-2">
                                  <span className="text-xs font-bold text-amber-600">S/ {item.price.toFixed(2)}</span>
                                  <button 
                                    onClick={() => addToCart({
                                        id: String(item.id),
                                        name: item.name,
                                        price: item.price,
                                        quantity: 1,
                                        image: item.image
                                    })}
                                    className="w-6 h-6 bg-neutral-900 text-white rounded-full flex items-center justify-center hover:bg-amber-600 transition-colors"
                                  >
                                      <Plus size={14} />
                                  </button>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-6 bg-white border-t border-neutral-100 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            <div className="flex justify-between items-center mb-4">
              <span className="text-xl font-bold text-neutral-900">Subtotal</span>
              <span className="text-xl font-bold text-neutral-900">S/ {total.toFixed(2)}</span>
            </div>
            <Link
              to="/checkout"
              onClick={() => setIsCartOpen(false)}
              className="block w-full py-4 bg-[#e11d48] text-white text-center font-bold rounded-xl shadow-lg hover:bg-[#be123c] transition-colors"
            >
              Ir a pagar
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
