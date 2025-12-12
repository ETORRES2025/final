import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { CalendarCheck, ListChecks } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ today: 0, total: 0 });

  useEffect(() => {
    api.getReservations()
      .then(res => {
        if (res.data) {
          const all = res.data;
          const today = new Date().toISOString().slice(0, 10);
          const todayCount = all.filter((r: any) => r.date === today).length;
          setStats({ today: todayCount, total: all.length });
        }
      })
      .catch(console.error);
  }, []);

  return (
    <div className="grid gap-6">
      <div className="text-2xl font-semibold tracking-tight">Dashboard</div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 bg-black/30 border border-amber-700/30 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-amber-200">Reservas de hoy</div>
            <CalendarCheck className="h-5 w-5 text-amber-300" />
          </div>
          <div className="text-4xl font-extrabold text-white">{stats.today}</div>
        </div>
        <div className="p-5 bg-black/30 border border-amber-700/30 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-amber-200">Reservas totales</div>
            <ListChecks className="h-5 w-5 text-amber-300" />
          </div>
          <div className="text-4xl font-extrabold text-white">{stats.total}</div>
        </div>
      </div>
    </div>
  );
}