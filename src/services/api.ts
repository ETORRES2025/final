const API_URL = 'http://localhost:3000/api';

export const api = {
  getMenu: async () => {
    const response = await fetch(`${API_URL}/menu`);
    if (!response.ok) throw new Error('Failed to fetch menu');
    return response.json();
  },

  createMenuItem: async (item: any) => {
    const response = await fetch(`${API_URL}/menu`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    if (!response.ok) throw new Error('Failed to create menu item');
    return response.json();
  },

  updateMenuItem: async (id: number, data: any) => {
    const response = await fetch(`${API_URL}/menu/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update menu item');
    return response.json();
  },

  deleteMenuItem: async (id: number) => {
    const response = await fetch(`${API_URL}/menu/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete menu item');
    return response.json();
  },

  login: async (username: string, password: string) => {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    if (!response.ok) {
      if (response.status === 401) return null;
      throw new Error('Login failed');
    }
    return response.json();
  },

  createOrder: async (order: any) => {
    const response = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    });
    if (!response.ok) throw new Error('Failed to create order');
    return response.json();
  },

  getOrders: async () => {
    const response = await fetch(`${API_URL}/orders`);
    if (!response.ok) throw new Error('Failed to fetch orders');
    return response.json();
  },

  updateOrder: async (id: string, data: any) => {
    const response = await fetch(`${API_URL}/orders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update order');
    return response.json();
  },

  deleteOrder: async (id: string) => {
    const response = await fetch(`${API_URL}/orders/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete order');
    return response.json();
  },

  createReservation: async (reservation: any) => {
    const response = await fetch(`${API_URL}/reservations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reservation),
    });
    if (!response.ok) throw new Error('Failed to create reservation');
    return response.json();
  },

  getReservations: async () => {
    const response = await fetch(`${API_URL}/reservations`);
    if (!response.ok) throw new Error('Failed to fetch reservations');
    return response.json();
  },

  updateReservation: async (id: number, data: any) => {
    const response = await fetch(`${API_URL}/reservations/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update reservation');
    return response.json();
  },

  reactivateReservation: async (id: number) => {
    const response = await fetch(`${API_URL}/reservations/${id}/reactivate`, {
      method: 'PATCH',
    });
    if (!response.ok) throw new Error('Failed to reactivate reservation');
    return response.json();
  },

  cancelReservation: async (id: number, reason: string, cancelledBy: string) => {
    const response = await fetch(`${API_URL}/reservations/${id}/cancel`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason, cancelledBy }),
    });
    if (!response.ok) throw new Error('Failed to cancel reservation');
    return response.json();
  },

  deleteReservation: async (id: number) => {
    const response = await fetch(`${API_URL}/reservations/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete reservation');
    return response.json();
  }
};
