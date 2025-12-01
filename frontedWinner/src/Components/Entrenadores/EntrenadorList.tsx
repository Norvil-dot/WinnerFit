import React, { useState } from 'react';
import { Search, Plus, Edit2, Trash2, UserCheck, Phone, Mail, Star } from 'lucide-react';
import { Entrenador } from '../../types';
import { useEntrenador } from '../../Hooks/UseEntrenador';

interface TrainerListProps {
  onEdit: (entrenador: Entrenador) => void;
  onAdd: () => void;
}

export function TrainerList({ onEdit, onAdd }: TrainerListProps) {
  const { entrenador, loading, error,  fetchEntrenadores, deleteEntrenador } = useEntrenador();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const filteredTrainers = entrenador.filter(entrenador => {
    const matchesSearch = 
      entrenador.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entrenador.especialidad?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entrenador.experiencia?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && entrenador.estado) ||
      (statusFilter === 'inactive' && !entrenador.estado);

    return matchesSearch && matchesStatus;
  });

  const getStatusBadgeColor = (status: string) => {
    return status === 'active' 
      ? 'bg-green-100 text-green-700' 
      : 'bg-red-100 text-red-700';
  };

    // 👇 MANEJO DE ESTADOS DE CARGA Y ERROR
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando Entrenadores...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 mb-4">❌ {error}</div>
        <button
          onClick={fetchEntrenadores}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestión de Entrenadores</h2>
          <p className="text-gray-600">Administra el equipo de entrenadores del gimnasio</p>
        </div>
        <button
          onClick={onAdd}
          className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Nuevo Entrenador
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar entrenadores..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">Todos los estados</option>
            <option value="active">Activos</option>
            <option value="inactive">Inactivos</option>
          </select>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">
              {filteredTrainers.length} de {entrenador.length} entrenadores
            </span>
            <UserCheck className="h-4 w-4 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Trainers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTrainers.map((entrenador) => (
          <div key={entrenador.idEntrenador} className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <UserCheck className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{entrenador.nombre}</h3>
                    <p className="text-sm text-gray-600">{entrenador.especialidad}</p>
                  </div>
                </div>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(entrenador.estado ? 'active' : 'inactive')}`}>
                  {entrenador.estado  ? 'Activo' : 'Inactivo'}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Mail className="h-4 w-4" />
                  <span>{entrenador.email}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Phone className="h-4 w-4" />
                  <span>{entrenador.telefono}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Star className="h-4 w-4" />
                  <span>{entrenador.experiencia} de experiencia</span>
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <button
                  onClick={() => onEdit(entrenador)}
                  className="cursor-pointer text-blue-600 hover:text-blue-800 p-2 rounded-full hover:bg-blue-50 transition-colors"
                  title="Editar entrenador"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`¿Estás seguro de que quieres eliminar a ${entrenador.nombre} ${entrenador.apellidos}?`)) {
                      deleteEntrenador(entrenador.idEntrenador as number);
                    }
                  }}
                  className="cursor-pointer text-red-600 hover:text-red-800 p-2 rounded-full hover:bg-red-50 transition-colors"
                  title="Eliminar entrenador"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredTrainers.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-2">
            <UserCheck className="h-12 w-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">No se encontraron entrenadores</h3>
          <p className="text-gray-500">Intenta cambiar los filtros o agregar un nuevo entrenador.</p>
        </div>
      )}
    </div>
  );
}