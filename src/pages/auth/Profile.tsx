import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClientAuth } from '../../contexts/ClientAuthContext';
import { User, Phone, Mail, LogOut, Edit2, Save, X, Camera } from 'lucide-react';

const AVATARS = [
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Zoe',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Jack',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Bella',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Leo',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Milo',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Max',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Oliver',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Sophie',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Charlie',
];

export default function Profile() {
  const { client, logout, updateProfile } = useClientAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [showAvatarSelector, setShowAvatarSelector] = useState(false);
  const [formData, setFormData] = useState({
    name: client?.name || '',
    phone: client?.phone || '',
    email: client?.email || '',
    avatar: client?.avatar || '',
  });

  if (!client) {
    navigate('/login');
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSave = () => {
    updateProfile(formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData({
      name: client.name,
      phone: client.phone,
      email: client.email,
      avatar: client.avatar || '',
    });
    setIsEditing(false);
  };

  const handleAvatarSelect = (avatarUrl: string) => {
    setFormData({ ...formData, avatar: avatarUrl });
    if (!isEditing) {
        // If not in full edit mode, save avatar immediately
        updateProfile({ ...client, avatar: avatarUrl });
    }
    setShowAvatarSelector(false);
  };

  return (
    <div className="min-h-screen pt-24 pb-12 bg-neutral-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-neutral-900">Mi Perfil</h1>
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-100 text-amber-700 font-medium hover:bg-amber-200 transition-colors"
            >
              <Edit2 className="w-4 h-4" />
              Editar Perfil
            </button>
          )}
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-neutral-100 overflow-hidden">
          {/* Header Section */}
          <div className="relative h-48 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500">
            <div className="absolute -bottom-12 left-8 sm:left-12 flex items-end">
              <div className="relative">
                <div 
                    className="w-32 h-32 bg-white rounded-full p-1 shadow-lg cursor-pointer group"
                    onClick={() => setShowAvatarSelector(true)}
                >
                  <div className="w-full h-full bg-neutral-100 rounded-full flex items-center justify-center text-4xl font-bold text-neutral-400 overflow-hidden relative">
                    {(isEditing ? formData.avatar : client.avatar) ? (
                        <img src={isEditing ? formData.avatar : client.avatar} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                        client.name.charAt(0).toUpperCase()
                    )}
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="w-8 h-8 text-white" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-16 px-8 sm:px-12 pb-8">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-neutral-900">{client.name}</h2>
              <p className="text-neutral-500 font-medium">Cliente desde {new Date().getFullYear()}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Name Field */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-neutral-500 uppercase tracking-wider">
                  Nombre Completo
                </label>
                {isEditing ? (
                  <div className="relative">
                    <User className="absolute left-4 top-3.5 w-5 h-5 text-neutral-400" />
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-neutral-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all bg-neutral-50"
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-neutral-50 border border-neutral-100">
                    <div className="p-2 bg-white rounded-lg shadow-sm text-amber-600">
                      <User className="w-5 h-5" />
                    </div>
                    <span className="font-medium text-neutral-900">{client.name}</span>
                  </div>
                )}
              </div>

              {/* Email Field */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-neutral-500 uppercase tracking-wider">
                  Correo Electrónico
                </label>
                {isEditing ? (
                  <div className="relative">
                    <Mail className="absolute left-4 top-3.5 w-5 h-5 text-neutral-400" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-neutral-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all bg-neutral-50"
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-neutral-50 border border-neutral-100">
                    <div className="p-2 bg-white rounded-lg shadow-sm text-amber-600">
                      <Mail className="w-5 h-5" />
                    </div>
                    <span className="font-medium text-neutral-900">{client.email}</span>
                  </div>
                )}
              </div>

              {/* Phone Field */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-neutral-500 uppercase tracking-wider">
                  Teléfono
                </label>
                {isEditing ? (
                  <div className="relative">
                    <Phone className="absolute left-4 top-3.5 w-5 h-5 text-neutral-400" />
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-neutral-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all bg-neutral-50"
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-neutral-50 border border-neutral-100">
                    <div className="p-2 bg-white rounded-lg shadow-sm text-amber-600">
                      <Phone className="w-5 h-5" />
                    </div>
                    <span className="font-medium text-neutral-900">{client.phone}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-12 pt-8 border-t border-neutral-100 flex items-center justify-between">
              {isEditing ? (
                <div className="flex gap-4">
                  <button
                    onClick={handleSave}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 text-white font-bold shadow-lg shadow-amber-500/30 hover:bg-amber-600 transition-all"
                  >
                    <Save className="w-5 h-5" />
                    Guardar Cambios
                  </button>
                  <button
                    onClick={handleCancel}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-neutral-600 font-medium border border-neutral-200 hover:bg-neutral-50 transition-all"
                  >
                    <X className="w-5 h-5" />
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl text-red-600 hover:bg-red-50 font-medium transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  Cerrar Sesión
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Avatar Selector Modal */}
      {showAvatarSelector && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-3xl p-6 w-full max-w-2xl shadow-2xl animate-in zoom-in-95">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-neutral-900">Elige tu Avatar</h3>
                    <button 
                        onClick={() => setShowAvatarSelector(false)}
                        className="p-2 hover:bg-neutral-100 rounded-full transition-colors"
                    >
                        <X className="w-6 h-6 text-neutral-500" />
                    </button>
                </div>
                
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
                    {AVATARS.map((avatar, index) => (
                        <button
                            key={index}
                            onClick={() => handleAvatarSelect(avatar)}
                            className="aspect-square rounded-full border-2 border-transparent hover:border-amber-500 hover:scale-105 transition-all overflow-hidden bg-neutral-50"
                        >
                            <img src={avatar} alt={`Avatar ${index + 1}`} className="w-full h-full object-cover" />
                        </button>
                    ))}
                </div>
            </div>
        </div>
      )}
    </div>
  );
}
