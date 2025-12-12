import React, { useState } from 'react';
import { useDelivery } from '../../contexts/DeliveryContext';
import { Bike, ArrowRight } from 'lucide-react';

interface DriverLoginProps {
  onLogin: () => void;
}

const DriverLogin: React.FC<DriverLoginProps> = ({ onLogin }) => {
  const { drivers, setDriverStatus } = useDelivery();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple mock login: check if code matches any driver ID or just "1234" for demo
    // In a real app, this would check against the Recruitment database
    if (code === '1234' || drivers.find(d => d.id === code)) {
      // Set status to online for the demo driver
      setDriverStatus('d1', 'online');
      onLogin();
    } else {
      setError('Código de conductor inválido');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 opacity-20">
        <div className="absolute top-10 left-10 w-64 h-64 bg-[#f59e0b] rounded-full blur-[100px]"></div>
        <div className="absolute bottom-10 right-10 w-64 h-64 bg-[#4c8479] rounded-full blur-[100px]"></div>
      </div>

      <div className="z-10 w-full max-w-md">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-3xl flex items-center justify-center mx-auto mb-6 border border-white/20 shadow-xl">
            <Bike size={40} className="text-[#f59e0b]" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Bella Vista Driver</h1>
          <p className="text-slate-400">Portal exclusivo para repartidores</p>
        </div>

        <form onSubmit={handleLogin} className="bg-white/5 backdrop-blur-lg p-8 rounded-3xl border border-white/10 shadow-2xl">
          <div className="mb-6">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Código de Acceso</label>
            <input 
              type="password" 
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-4 text-white placeholder-slate-600 focus:ring-2 focus:ring-[#f59e0b] outline-none transition-all text-center text-xl tracking-widest"
              placeholder="••••"
            />
            {error && <p className="text-red-400 text-xs mt-2 text-center">{error}</p>}
          </div>

          <button 
            type="submit"
            className="w-full bg-gradient-to-r from-[#f59e0b] to-[#ea580c] text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-orange-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <span>Iniciar Turno</span>
            <ArrowRight size={20} />
          </button>
        </form>

        <p className="text-center text-slate-500 text-xs mt-8">
          ¿Quieres unirte al equipo? <a href="/recruitment" className="text-[#f59e0b] hover:underline">Postula aquí</a>
        </p>
      </div>
    </div>
  );
};

export default DriverLogin;
