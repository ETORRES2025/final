import React, { useState } from 'react';
import { Bike, CheckCircle, DollarSign, Map, Shield } from 'lucide-react';

export default function WorkWithUs() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex flex-col items-center justify-center px-4 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="text-3xl font-bold text-neutral-900 mb-4">¡Gracias por postular!</h2>
        <p className="text-lg text-neutral-600 max-w-md">
          Hemos recibido tus datos. Nuestro equipo de reclutamiento se pondrá en contacto contigo pronto.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 pt-20">
      {/* Hero Section */}
      <div className="bg-neutral-900 text-white py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1617347454431-f49d7ff5c3b1?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center opacity-20"></div>
        <div className="max-w-7xl mx-auto relative z-10 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">Únete a nuestro equipo de repartidores</h1>
          <p className="text-xl md:text-2xl text-neutral-300 max-w-3xl mx-auto">
            Gana dinero extra, maneja tus propios horarios y sé parte de la familia gastronómica más grande.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Benefits */}
          <div className="space-y-12">
            <div>
              <h2 className="text-3xl font-bold text-neutral-900 mb-8">¿Por qué trabajar con nosotros?</h2>
              <div className="space-y-8">
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <DollarSign className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-neutral-900 mb-2">Ganancias Competitivas</h3>
                    <p className="text-neutral-600">Recibe pagos semanales y quédate con el 100% de tus propinas.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Map className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-neutral-900 mb-2">Zonas Flexibles</h3>
                    <p className="text-neutral-600">Elige las zonas donde prefieres repartir cerca de tu hogar.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Shield className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-neutral-900 mb-2">Seguro contra Accidentes</h3>
                    <p className="text-neutral-600">Tu seguridad es nuestra prioridad. Cuentas con cobertura durante tus repartos.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-amber-50 p-8 rounded-3xl border border-amber-100">
              <h3 className="text-xl font-bold text-neutral-900 mb-4 flex items-center gap-2">
                <Bike className="w-6 h-6 text-amber-600" />
                Requisitos Básicos
              </h3>
              <ul className="space-y-3">
                <li className="flex items-center gap-2 text-neutral-700">
                  <CheckCircle className="w-5 h-5 text-amber-600" />
                  Ser mayor de 18 años
                </li>
                <li className="flex items-center gap-2 text-neutral-700">
                  <CheckCircle className="w-5 h-5 text-amber-600" />
                  Tener vehículo propio (moto o bicicleta)
                </li>
                <li className="flex items-center gap-2 text-neutral-700">
                  <CheckCircle className="w-5 h-5 text-amber-600" />
                  Smartphone con datos móviles
                </li>
                <li className="flex items-center gap-2 text-neutral-700">
                  <CheckCircle className="w-5 h-5 text-amber-600" />
                  Documentos en regla
                </li>
              </ul>
            </div>
          </div>

          {/* Form */}
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-neutral-100">
            <h2 className="text-2xl font-bold text-neutral-900 mb-6">Postula Ahora</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">Nombre</label>
                  <input required type="text" className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all" placeholder="Juan" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">Apellido</label>
                  <input required type="text" className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all" placeholder="Pérez" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Correo Electrónico</label>
                <input required type="email" className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all" placeholder="juan@ejemplo.com" />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Teléfono</label>
                <input required type="tel" className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all" placeholder="999 999 999" />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Tipo de Vehículo</label>
                <select className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all">
                  <option>Moto</option>
                  <option>Bicicleta</option>
                  <option>Auto</option>
                </select>
              </div>

              <button type="submit" className="w-full bg-neutral-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-amber-600 transition-colors duration-300 shadow-lg">
                Enviar Postulación
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
