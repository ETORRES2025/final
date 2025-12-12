import { useState, useEffect, useCallback } from 'react';
import type { Pedido } from '../types/order';
import { api } from '../services/api';

export function useOrderManager() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);

  const fetchPedidos = useCallback(async () => {
    try {
      const res = await api.getOrders();
      if (res.data) {
        setPedidos(res.data);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  }, []);

  useEffect(() => {
    fetchPedidos();
    const interval = setInterval(fetchPedidos, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, [fetchPedidos]);

  const actualizarPedido = async (id: string, e: any) => {
    try {
      // Optimistic update
      setPedidos((prev) => prev.map((p) => (p.id === id ? { ...p, ...e } : p)));
      await api.updateOrder(id, e);
      fetchPedidos(); // Refresh to ensure sync
    } catch (error) {
      console.error('Error updating order:', error);
      fetchPedidos(); // Revert on error
    }
  };

  const crearPedido = async (canal: string, items: string[]) => {
    const nuevo: Pedido = {
      id: Math.random().toString(36).slice(2),
      estado: 'PEDIDO_NUEVO',
      canal,
      items,
      createdAt: Date.now(),
    };
    
    try {
      // Optimistic update
      setPedidos((prev) => [nuevo, ...prev]);
      await api.createOrder(nuevo);
      fetchPedidos();
    } catch (error) {
      console.error('Error creating order:', error);
      fetchPedidos();
    }
  };

  return { pedidos, actualizarPedido, crearPedido };
}