import { useState, useEffect, useCallback } from 'react';
import { restaurantConfig } from '../config/restaurantConfig';
import { api } from '../services/api';
import { getTableShift } from '../config/tableShifts';

export interface Table {
  id: number;
  number: number;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved';
  location: 'interior' | 'barra' | 'terraza' | 'privado';
}

export interface Reservation {
  id: number;
  tableId: number;
  tableNumber: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  date: string; 
  time: string; 
  guests: number;
  adults: number;
  children: number;
  babies: number;
  status: 'confirmed' | 'cancelled';
  cancelReason?: string;
  cancelledAt?: number;
  cancelledBy?: string;
  attended?: boolean;
  reactivatedAt?: number;
  zone?: string;
  table?: string; 
  consumptionType?: string;
  specialRequests?: string;
}

const INITIAL_TABLES: Table[] = [
  { id: 1, number: 1, capacity: 2, status: 'available', location: 'interior' },
  { id: 2, number: 2, capacity: 4, status: 'available', location: 'interior' },
  { id: 3, number: 3, capacity: 6, status: 'available', location: 'barra' },
  { id: 4, number: 4, capacity: 2, status: 'available', location: 'barra' },
  { id: 5, number: 5, capacity: 4, status: 'available', location: 'terraza' },
  { id: 6, number: 6, capacity: 6, status: 'available', location: 'terraza' },
  { id: 7, number: 7, capacity: 8, status: 'available', location: 'interior' },
  { id: 8, number: 8, capacity: 2, status: 'available', location: 'interior' },
  { id: 9, number: 9, capacity: 4, status: 'available', location: 'privado' },
  { id: 10, number: 10, capacity: 6, status: 'available', location: 'privado' }
];

const ZONE_TO_LOCATION_MAP: Record<string, Table['location']> = {
  terraza: 'terraza',
  interior: 'interior',
  privado: 'privado',
  barra: 'barra',
};

const WIZARD_TABLE_TO_REAL_TABLE: Record<string, number> = {
  T1: 5,
  T2: 6,
  I1: 1,
  I2: 2,
  I3: 7,
  I4: 8,
  P1: 9,
  P2: 10,
  PT1: 3, 
  PT2: 4, 
  B1: 3,
  B2: 4,
};


const REAL_TO_WIZARD_TABLE: Record<number, string> = Object.entries(WIZARD_TABLE_TO_REAL_TABLE).reduce(
  (acc, [wizId, realId]) => {
    acc[realId] = wizId;
    return acc;
  },
  {} as Record<number, string>
);

function initializeTables(): Table[] {
  return INITIAL_TABLES;
}



function minutesBetween(dateA: Date, dateB: Date) {
  return Math.abs(dateA.getTime() - dateB.getTime()) / (1000 * 60);
}

export function useTablesManager() {
  const [tables, setTables] = useState<Table[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);

  const updateTablesStatus = useCallback((baseTables: Table[], currentReservations: Reservation[]): Table[] => {
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10); 
    const currentTimeStr = now.toTimeString().slice(0, 5); 

    return baseTables.map((table) => {
      const tableReservations = currentReservations.filter((r) => r.tableId === table.id);

      const hasCurrentReservation = tableReservations.some((r) => {
        if (r.status === 'cancelled') return false;
        if (r.date !== todayStr) return false;
        const resDateTime = new Date(`${r.date}T${r.time}`);
        const diff = minutesBetween(resDateTime, now);
        return diff >= 0 && diff <= 120; 
      });

      const hasUpcomingTodayOrFuture = tableReservations.some((r) => {
        if (r.status === 'cancelled') return false;
        if (r.date === todayStr) {
          return r.time >= currentTimeStr; 
        }
        return r.date > todayStr; 
      });

      if (hasCurrentReservation) return { ...table, status: 'occupied' };
      if (hasUpcomingTodayOrFuture) return { ...table, status: 'reserved' };
      return { ...table, status: 'available' };
    });
  }, []);

  const loadTablesAndReservations = useCallback(() => {
    api.getReservations().then(res => {
      if (res.data) {
        const baseTables = initializeTables();
        const loadedReservations = res.data.map((r: any) => {
          // Try to find the real table ID
          let realTableId = r.tableId;
          
          // If tableId is missing but we have tableName (e.g. "T1"), try to map it
          if (!realTableId && r.tableName) {
             realTableId = WIZARD_TABLE_TO_REAL_TABLE[r.tableName];
          }

          // Find the table object to get the number
          const tableObj = baseTables.find(t => t.id === realTableId);

          return {
            ...r,
            customerName: r.name,
            customerEmail: r.email,
            customerPhone: r.phone,
            tableId: realTableId,
            tableNumber: tableObj ? tableObj.number : (r.tableName || '#'), // Fallback to tableName or #
            table: r.tableName
          };
        });
        
        const updatedTables = updateTablesStatus(baseTables, loadedReservations);
        setReservations(loadedReservations);
        setTables(updatedTables);
      }
    }).catch(console.error);
  }, [updateTablesStatus]);

  useEffect(() => {
    loadTablesAndReservations();
  }, [loadTablesAndReservations]);

  // Removed storage event listener as we now use API

  const isTableAvailableForDateTime = useCallback(
    (tableId: number, date: string, time: string): boolean => {
      const shift = getShiftForTime(time);
      const tableShift = getTableShift(tableId);
      if (!isTableSupportsShift(tableShift, shift)) return false;
      const tableReservations = reservations.filter((r) => r.tableId === tableId);
      return !tableReservations.some((r) => {
        if (r.status === 'cancelled') return false;
        if (r.date !== date) return false;
        const resDateTime = new Date(`${date}T${r.time}`);
        const requested = new Date(`${date}T${time}`);
        return minutesBetween(resDateTime, requested) < 120; 
      });
    },
    [reservations]
  );

  const getAvailableTablesForZone = useCallback(
    (zone: string, guestCount: number, selectedDate: string, selectedTime: string): Table[] => {
      const location = ZONE_TO_LOCATION_MAP[zone];
      if (!location) return [];
      return tables.filter((table) => {
        if (table.location !== location) return false;
        if (table.capacity < guestCount) return false;
        if (selectedDate && selectedTime) {
          return isTableAvailableForDateTime(table.id, selectedDate, selectedTime);
        }
        return table.status === 'available';
      });
    },
    [tables, isTableAvailableForDateTime]
  );

  const getAvailableTablesForDateTime = useCallback(
    (date: string, time: string, guestCount: number): Table[] => {
      return tables.filter((table) => {
        if (table.capacity < guestCount) return false;
        const shift = getShiftForTime(time);
        const tableShift = getTableShift(table.id);
        if (!isTableSupportsShift(tableShift, shift)) return false;
        return isTableAvailableForDateTime(table.id, date, time);
      });
    },
    [tables, isTableAvailableForDateTime]
  );

  const getTableIdFromWizardId = useCallback((wizardTableId: string): number | null => {
    return WIZARD_TABLE_TO_REAL_TABLE[wizardTableId] ?? null;
  }, []);

  const getWizardIdFromTableId = useCallback((tableId: number): string | null => {
    return REAL_TO_WIZARD_TABLE[tableId] ?? null;
  }, []);

  const addReservation = useCallback(
    async (reservationData: any) => {
      let tableId: number | null = null;
      if (reservationData.tableId !== undefined && reservationData.tableId !== null) {
        const raw = reservationData.tableId as any;
        const num = typeof raw === 'string' ? parseInt(raw, 10) : Number(raw);
        tableId = Number.isNaN(num) ? null : num;
      }

      if (!tableId && reservationData.table) {
        tableId = getTableIdFromWizardId(String(reservationData.table));
      }
      if (!tableId) {
        console.error('No se pudo encontrar la mesa:', reservationData.table || reservationData.tableId);
        return false;
      }
      
      const baseTables = tables.length ? tables : INITIAL_TABLES;
      const table = baseTables.find((t) => t.id === tableId);
      if (!table) {
        console.error('Mesa no encontrada:', tableId);
        return false;
      }

      const totalGuests =
        reservationData.guests ??
        (Number(reservationData.adults || 0) + Number(reservationData.children || 0) + Number(reservationData.babies || 0));

      const newReservation = {
        tableId,
        tableNumber: table.number,
        name: String(reservationData.customerName || ''),
        email: String(reservationData.customerEmail || ''),
        phone: String(reservationData.customerPhone || ''),
        date: String(reservationData.date || ''),
        time: String(reservationData.time || ''),
        guests: totalGuests,
        adults: Number(reservationData.adults || 0),
        children: Number(reservationData.children || 0),
        babies: Number(reservationData.babies || 0),
        status: 'confirmed',
        zone: reservationData.zone,
        table: reservationData.table,
        consumptionType: reservationData.consumptionType,
        specialRequests: reservationData.specialRequests,
        tableName: reservationData.table
      };

      try {
        await api.createReservation(newReservation);
        loadTablesAndReservations();
        return true;
      } catch (e) {
        console.error(e);
        return false;
      }
    },
    [tables, loadTablesAndReservations, getTableIdFromWizardId]
  );

  const removeReservation = useCallback(
    async (reservationId: number) => {
      try {
        await api.deleteReservation(reservationId);
        loadTablesAndReservations();
      } catch (e) {
        console.error(e);
      }
    },
    [loadTablesAndReservations]
  );

  const cancelReservation = useCallback(
    async (reservationId: number, reason: string, by?: string) => {
      try {
        await api.cancelReservation(reservationId, reason, by || 'administrador');
        loadTablesAndReservations();
        return true;
      } catch (e) {
        console.error(e);
        return false;
      }
    },
    [loadTablesAndReservations]
  );

  const reactivateReservation = useCallback(
    (reservationId: number) => {
      // Not implemented in backend yet, keeping as no-op or TODO
      console.warn("Reactivate not implemented in backend yet");
      return false;
    },
    []
  );

  const refreshData = useCallback(() => {
    loadTablesAndReservations();
  }, [loadTablesAndReservations]);

  return {
    tables,
    reservations,
    getAvailableTablesForZone,
    getAvailableTablesForDateTime,
    isTableAvailableForDateTime,
    getTableIdFromWizardId,
    getWizardIdFromTableId,
    addReservation,
    removeReservation,
    cancelReservation,
    reactivateReservation,
    refreshReservations: refreshData,
  };
}

// Helpers de turno (almuerzo/cena) basados en configuración de horarios
type Shift = 'lunch' | 'dinner'

function parseTimeToMinutes(s: string): number {
  const [h, m] = s.split(':').map(Number);
  return h * 60 + (m || 0);
}

function getShiftForTime(time: string): Shift {
  const t = parseTimeToMinutes(time);
  const lunchStart = parseTimeToMinutes(restaurantConfig.businessHours.lunch.start);
  const lunchEnd = parseTimeToMinutes(restaurantConfig.businessHours.lunch.end);
  const dinnerStart = parseTimeToMinutes(restaurantConfig.businessHours.dinner.start);
  const dinnerEnd = parseTimeToMinutes(restaurantConfig.businessHours.dinner.end);
  if (t >= lunchStart && t <= lunchEnd) return 'lunch';
  if (t >= dinnerStart && t <= dinnerEnd) return 'dinner';
  // Por defecto, si queda fuera de rangos, asumimos cena
  return 'dinner';
}

function isTableSupportsShift(tableShift: ReturnType<typeof getTableShift>, shift: Shift): boolean {
  return tableShift === 'both' || tableShift === shift;
}