import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, Eye, Filter } from 'lucide-react';
import { Socio } from '../../types';
import { useSocios } from '../../Hooks/useSocios'; // 👈 USA TU CONTEXT

interface MemberListProps {
  onEdit: (socio: Socio) => void;
  onView: (socio: Socio) => void;
  onAdd: () => void;
}

export function SocioList({ onEdit, onView, onAdd }: MemberListProps) {
  // 👇 REEMPLAZA useApp() POR useMember() - ESTO CONSUME EL BACKEND
  const { socios, loading, error, deleteSocio, fetchSocios } = useSocios();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [membershipFilter, setMembershipFilter] = useState<'all' | 'Básica' | 'premium' | 'vip'>('all');

  // 👇 FILTRADO CON TUS DATOS REALES DEL BACKEND
  const filteredSocios = socios.filter(socio => {

    const nombreCompleto = `${socio.nombre} ${socio.apellidos}`.toLowerCase();
    const matchesSearch = nombreCompleto.includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'active' && socio.estado) ||
      (statusFilter === 'inactive' && !socio.estado);

    const matchesMembership = membershipFilter === 'all' ||
      socio.membresia?.toLowerCase() === membershipFilter;

    return matchesSearch && matchesStatus && matchesMembership;
  });

  const getMembershipBadgeColor = (membresia: string) => {
    switch (membresia.toLowerCase()) {
      case 'premium': return 'bg-blue-100 text-blue-700';
      case 'vip': return 'bg-purple-100 text-purple-700';
      case 'basic':
      case 'basica': return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };
  const getStatusBadgeColor = (estado: boolean) => {
    return estado
      ? 'bg-green-100 text-green-700'
      : 'bg-red-100 text-red-700';
  };

  const isExpiringMembership = (fechaVen: string) => {
    const expiry = new Date(fechaVen);
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth());
    return expiry <= nextMonth && expiry >= new Date();
  };

  const isExpiredMembership = (fechaVen: string) => {
    return new Date(fechaVen) < new Date();
  };

  const getExpiryStatus = (fechaVen: string) => {
    if (isExpiredMembership(fechaVen)) {
      return { text: 'Vencido', color: 'text-red-600', icon: '⚠️' };
    } else if (isExpiringMembership(fechaVen)) {
      return { text: 'Por vencer', color: 'text-orange-600', icon: '▲' };
    } else {
      return { text: 'Vigente', color: 'text-green-600', icon: '✓' };
    }
  };

  // MANEJO DE ESTADOS DE CARGA Y ERROR
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando socios...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 mb-4">❌ {error}</div>
        <button
          onClick={fetchSocios}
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
          <h2 className="text-2xl font-bold text-gray-900">Gestión de Socios</h2>
          <p className="text-gray-600">Administra la información de todos los miembros del gimnasio</p>
        </div>
        <button
          onClick={onAdd}
          className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Nuevo Socio
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar socios..."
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

          <select
            value={membershipFilter}
            onChange={(e) => setMembershipFilter(e.target.value as any)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">Todas las membresías</option>
            <option value="basica">Básica</option>
            <option value="premium">Premium</option>
            <option value="vip">VIP</option>
          </select>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">
              {filteredSocios.length} de {socios.length} socios {/* DATOS REALES */}
            </span>
            <Filter className="h-4 w-4 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Members Table - CON DATOS REALES DEL BACKEND */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Socio
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contacto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Membresía
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Vencimiento
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredSocios.map((socio) => {
                const expiryStatus = getExpiryStatus(socio.fechaVen);
                return (
                  <tr key={socio.idSocio} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {socio.nombre} {socio.apellidos} {/* DATOS REALES */}
                        </div>
                        <div className="text-sm text-gray-500">
                          Miembro desde {new Date(socio.fechaRegistro ?? '').toLocaleDateString('es-ES')} {/* DATOS REALES */}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{socio.email}</div>
                      <div className="text-sm text-gray-500">{socio.telefono || 'Sin teléfono'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full capitalize ${getMembershipBadgeColor(socio.membresia?.toLowerCase() || 'Basica')}`}>
                        {socio.membresia} {/* DATOS REALES */}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(socio.estado)}`}>
                        {socio.estado ? 'Activo' : 'Inactivo'} {/* DATOS REALES */}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {socio.fechaVen.split('T')[0] ?? ''} {/* DATOS REALES */}
                      </div>
                      <div className={`text-xs font-medium ${expiryStatus.color}`}>
                        {expiryStatus.icon} {expiryStatus.text}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => onView(socio)}
                          className="cursor-pointer text-blue-600 hover:text-blue-900 p-1"
                          title="Ver detalles"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => onEdit({
                            idSocio: socio.idSocio,
                            nombre: socio.nombre,
                            apellidos: socio.apellidos,
                            fechaNac: socio.fechaNac,
                            email: socio.email,
                            telefono: socio.telefono,
                            estado: socio.estado,
                            idTipoMem: socio.idTipoMem,
                            fechaVen: socio.fechaVen,

                          })}
                          className="cursor-pointer text-yellow-600 hover:text-yellow-900 p-1"
                          title="Editar"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`¿Estás seguro de que quieres eliminar a ${socio.nombre} ${socio.apellidos}?`)) {
                              deleteSocio(socio.idSocio as number);
                            }
                          }}
                          className="cursor-pointer text-red-600 hover:text-red-900 p-1"
                          title="Eliminar"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredSocios.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-2">
              <Search className="h-12 w-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">No se encontraron socios</h3>
            <p className="text-gray-500">
              {socios.length === 0 ? 'No hay socios registrados.' : 'Intenta cambiar los filtros de búsqueda.'}
            </p>
            {socios.length === 0 && (
              <button
                onClick={onAdd}
                className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 inline mr-2" />
                Agregar primer socio
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}