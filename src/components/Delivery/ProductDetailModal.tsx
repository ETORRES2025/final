import React, { useState, useEffect } from 'react';
import { X, Minus, Plus, Heart } from 'lucide-react';
import { useDelivery } from '../../contexts/DeliveryContext';
import { PRODUCT_OPTIONS, OptionSection } from '../../data/productOptions';

interface ProductDetailModalProps {
  product: any;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProductDetailModal({ product, isOpen, onClose }: ProductDetailModalProps) {
  const { addToCart } = useDelivery();
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  
  // Dynamic state for options: { [sectionId]: value }
  // value is string for radio, string[] for checkbox
  const [selectedOptions, setSelectedOptions] = useState<Record<string, any>>({});

  // Reset state when product changes
  useEffect(() => {
    if (isOpen && product) {
      setQuantity(1);
      setNote('');
      
      // Initialize default options
      const categoryOptions = PRODUCT_OPTIONS[product.key]?.sections || PRODUCT_OPTIONS[product.category]?.sections || [];
      const initialOptions: Record<string, any> = {};
      
      categoryOptions.forEach(section => {
        if (section.type === 'radio' && section.required && section.options.length > 0) {
            initialOptions[section.id] = section.options[0];
        } else if (section.type === 'checkbox') {
            initialOptions[section.id] = [];
        }
      });
      
      setSelectedOptions(initialOptions);
    }
  }, [isOpen, product]);

  if (!isOpen || !product) return null;

  // Look up options by key first, then by category
  const categoryOptions = PRODUCT_OPTIONS[product.key]?.sections || PRODUCT_OPTIONS[product.category]?.sections || [];

  const handleOptionChange = (sectionId: string, value: string, type: 'radio' | 'checkbox', max?: number) => {
    setSelectedOptions(prev => {
        if (type === 'radio') {
            return { ...prev, [sectionId]: value };
        } else {
            const current = prev[sectionId] || [];
            if (current.includes(value)) {
                return { ...prev, [sectionId]: current.filter((v: string) => v !== value) };
            } else {
                if (max && current.length >= max) return prev;
                return { ...prev, [sectionId]: [...current, value] };
            }
        }
    });
  };

  const handleAddToCart = () => {
    addToCart({
      id: String(product.id),
      name: product.name,
      price: product.price,
      quantity,
      image: product.image,
      options: {
        ...selectedOptions,
        note
      }
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-in slide-in-from-bottom duration-300">
        
        {/* Header Image */}
        <div className="relative h-64 shrink-0">
          <img 
            src={product.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80"} 
            alt={product.name} 
            className="w-full h-full object-cover"
          />
          <button 
            onClick={onClose}
            className="absolute top-4 left-4 bg-white/90 p-2 rounded-full shadow-lg hover:bg-white transition-colors"
          >
            <X size={20} className="text-neutral-900" />
          </button>
          <button className="absolute top-4 right-4 bg-white/90 p-2 rounded-full shadow-lg hover:bg-white transition-colors">
            <Heart size={20} className="text-neutral-900" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-white">
          
          {/* Title & Price */}
          <div>
            <h2 className="text-2xl font-bold text-neutral-900 mb-2">{product.name}</h2>
            <p className="text-neutral-500 text-sm leading-relaxed mb-3">{product.description}</p>
            <div className="flex items-center gap-3">
              <span className="text-2xl font-bold text-neutral-900">S/ {product.price.toFixed(2)}</span>
              {product.originalPrice && (
                <span className="text-neutral-400 line-through text-sm">S/ {product.originalPrice}</span>
              )}
              <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-2 py-1 rounded-lg">
                13% DSCTO
              </span>
            </div>
          </div>

          {/* Dynamic Options */}
          {categoryOptions.map((section) => (
            <div key={section.id}>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-lg text-neutral-900">{section.title}</h3>
                    {section.required && <span className="bg-neutral-100 text-neutral-500 text-xs font-bold px-2 py-1 rounded-md">Requerido</span>}
                    {!section.required && section.max && <span className="text-neutral-400 text-sm">Elige hasta {section.max} opciones</span>}
                </div>
                <div className="space-y-3">
                    {section.options.map((opt) => {
                        const isSelected = section.type === 'radio' 
                            ? selectedOptions[section.id] === opt
                            : (selectedOptions[section.id] || []).includes(opt);

                        return (
                            <label key={opt} className="flex items-center justify-between p-3 rounded-xl border border-neutral-100 cursor-pointer hover:bg-neutral-50 transition-colors">
                                <span className="text-neutral-700 font-medium">{opt}</span>
                                <div className={`w-6 h-6 rounded${section.type === 'radio' ? '-full' : ''} border-2 flex items-center justify-center ${isSelected ? 'border-amber-600 bg-amber-600' : 'border-neutral-300'}`}>
                                    {isSelected && (
                                        section.type === 'radio' 
                                            ? <div className="w-2.5 h-2.5 bg-white rounded-full" />
                                            : <div className="text-white text-xs">✓</div>
                                    )}
                                </div>
                                <input 
                                    type={section.type} 
                                    name={section.id}
                                    className="hidden" 
                                    checked={isSelected}
                                    onChange={() => handleOptionChange(section.id, opt, section.type, section.max)}
                                />
                            </label>
                        );
                    })}
                </div>
            </div>
          ))}

          {/* Notes */}
          <div>
            <h3 className="font-bold text-lg text-neutral-900 mb-2">Notas para este producto</h3>
            <p className="text-neutral-500 text-sm mb-3">El restaurante intentará seguirlas cuando lo prepare.</p>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Escribí las instrucciones que necesites."
              className="w-full p-4 rounded-xl border border-neutral-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none resize-none h-24 text-sm"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-white border-t border-neutral-100 flex items-center gap-4 shrink-0 pb-8 sm:pb-4">
          {/* Quantity */}
          <div className="flex items-center gap-3 bg-neutral-100 rounded-xl px-2 py-2">
            <button 
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className={`p-2 rounded-lg transition-colors ${quantity === 1 ? 'text-neutral-300' : 'text-neutral-900 hover:bg-white shadow-sm'}`}
              disabled={quantity === 1}
            >
              <Minus size={20} />
            </button>
            <span className="font-bold text-lg w-6 text-center">{quantity}</span>
            <button 
              onClick={() => setQuantity(quantity + 1)}
              className="p-2 rounded-lg text-neutral-900 hover:bg-white shadow-sm transition-colors"
            >
              <Plus size={20} />
            </button>
          </div>

          {/* Add Button */}
          <button 
            onClick={handleAddToCart}
            className="flex-1 bg-[#e11d48] text-white font-bold py-4 rounded-xl shadow-lg hover:bg-[#be123c] transition-colors flex justify-between px-6 items-center"
          >
            <span>Agregar</span>
            <span>S/ {(product.price * quantity).toFixed(2)}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
