import React, { useState } from 'react';
import { Search, Plus, Edit2, Trash2, Dumbbell, Clock, Target, User, UserCheck } from 'lucide-react';
import { RutinaCompleta } from '../../types';
import { useRutina } from '../../Hooks/UseRutina';

interface RutinaListProps {
  onEdit: (rutina: RutinaCompleta) => void;
  onAdd: () => void;
}

export function RutinaList({ onEdit, onAdd }: RutinaListProps) {
  const { rutina, loading, error, fetchRutinas, deleteRutina } = useRutina();
  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState<'all' | 'principiante' | 'intermedio' | 'avanzado'>('all');

  const filteredRoutines = rutina.filter(rutinaCompleta => {
    const matchesSearch =
      rutinaCompleta.rutina.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rutinaCompleta.rutina.descripcion.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesLevel = levelFilter === 'all' || rutinaCompleta.rutina.nivel === levelFilter;

    return matchesSearch && matchesLevel;
  });

  const getLevelBadgeColor = (level: string) => {
    switch (level) {
      case 'principiante': return 'bg-green-100 text-green-700';
      case 'intermedio': return 'bg-yellow-100 text-yellow-700';
      case 'avanzado': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getLevelLabel = (level: string) => {
    switch (level) {
      case 'principiante': return 'Principiante';
      case 'intermedio': return 'Intermedio';
      case 'avanzado': return 'Avanzado';
      default: return level;
    }
  };

  // Manejo de estados de carga y error
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando rutinas...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 mb-4">❌ {error}</div>
        <button
          onClick={fetchRutinas}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Reintentar
        </button>
      </div>
    );
  }

  // Debug: ver qué datos llegan
  //console.log('Rutinas completas:', rutina);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestión de Rutinas</h2>
          <p className="text-gray-600">Crea y asigna rutinas personalizadas para los socios</p>
        </div>
        <button
          onClick={onAdd}
          className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Nueva Rutina
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar rutinas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as any)}
            className="cursor-pointer border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">Todos los niveles</option>
            <option value="principiante">Principiante</option>
            <option value="intermedio">Intermedio</option>
            <option value="avanzado">Avanzado</option>
          </select>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">
              {filteredRoutines.length} de {rutina.length} rutinas
            </span>
            <Dumbbell className="h-4 w-4 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Routines Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredRoutines.map((rutinaCompleta) => {
          // Debug: ver cada rutina
          console.log('Rutina individual:', rutinaCompleta);

          return (
            <div key={rutinaCompleta.rutina.idRutina} className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Dumbbell className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{rutinaCompleta.rutina.nombre}</h3>
                        <p className="text-sm text-gray-600">{rutinaCompleta.rutina.descripcion}</p>
                      </div>
                    </div>
                  </div>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full capitalize ${getLevelBadgeColor(rutinaCompleta.rutina.nivel)}`}>
                    {getLevelLabel(rutinaCompleta.rutina.nivel)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      {rutinaCompleta.rutina.duracion ? `${rutinaCompleta.rutina.duracion} min` : 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Target className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">{rutinaCompleta.ejercicios?.length || 0} ejercicios</span>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center space-x-2">
                    <User className="h-4 w-4 text-gray-400" />
                    <div>
                      <span className="text-sm font-medium text-gray-700">Socio: </span>
                      <span className="text-sm text-gray-600">
                        {rutinaCompleta.socio?.nombre
                          ? `${rutinaCompleta.socio.nombre} ${rutinaCompleta.socio.apellidos}`
                          : 'No asignado'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <UserCheck className="h-4 w-4 text-gray-400" />
                    <div>
                      <span className="text-sm font-medium text-gray-700">Entrenador: </span>
                      <span className="text-sm text-gray-600">
                        {rutinaCompleta.entrenador?.nombre
                          ? `${rutinaCompleta.entrenador.nombre} ${rutinaCompleta.entrenador.apellidos}`
                          : 'No asignado'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-700">Creada: </span>
                    <span className="text-sm text-gray-600">
                      {new Date(rutinaCompleta.rutina.fechaCreacion || '').toLocaleDateString('es-ES')}
                    </span>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Ejercicios:</h4>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {rutinaCompleta.ejercicios && rutinaCompleta.ejercicios.length > 0 ? (
                      <>
                        {rutinaCompleta.ejercicios.slice(0, 3).map((ejercicio) => (
                          <div key={ejercicio.idEjercicio} className="flex justify-between items-center text-sm">
                            <span className="text-gray-900">{ejercicio.nombre}</span>
                            <span className="text-gray-500">
                              {ejercicio.series}×{ejercicio.repeticiones}
                              {ejercicio.peso > 0 && ` - ${ejercicio.peso}kg`}
                            </span>
                          </div>
                        ))}
                        {rutinaCompleta.ejercicios.length > 3 && (
                          <div className="text-xs text-gray-500">
                            +{rutinaCompleta.ejercicios.length - 3} ejercicios más
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-sm text-gray-500">No hay ejercicios asignados</div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end space-x-2 mt-4">
                  <button
                    onClick={() => onEdit(rutinaCompleta)}
                    className="cursor-pointer text-blue-600 hover:text-blue-800 p-2 rounded-full hover:bg-blue-50 transition-colors"
                    title="Editar rutina"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`¿Estás seguro de que quieres eliminar la rutina "${rutinaCompleta.rutina.nombre}"?`)) {
                        deleteRutina(rutinaCompleta.idDetalle);
                      }
                    }}
                    className="cursor-pointer text-red-600 hover:text-red-800 p-2 rounded-full hover:bg-red-50 transition-colors"
                    title="Eliminar rutina"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredRoutines.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-2">
            <Dumbbell className="h-12 w-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">No se encontraron rutinas</h3>
          <p className="text-gray-500">
            {rutina.length === 0 ? 'No hay rutinas registradas.' : 'Intenta cambiar los filtros de búsqueda.'}
          </p>
          {rutina.length === 0 && (
            <button
              onClick={onAdd}
              className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              <Plus className="h-4 w-4 inline mr-2" />
              Crear primera rutina
            </button>
          )}
        </div>
      )}
    </div>
  );
}