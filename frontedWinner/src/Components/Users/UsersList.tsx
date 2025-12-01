import React, { useState } from 'react';
import { Search, Plus, Trash2, UserPlus, Filter, Mail, Phone, Calendar, User, Shield, Users, UserCheck } from 'lucide-react';
import { Persona } from '../../types';
import { usePersonaAdmin } from '../../Hooks/UseUsers';
import { AddPersonaModal } from './AddPersonaModal.tsx';
import { AssignTrainerModal } from './AssignUserModal.tsx';
import { useEntrenador } from '../../Hooks/UseEntrenador.ts';

export function UsersList() {
    const { persona, loading, error, fetchPersonaAdmin, deletePersonaAdmin } = usePersonaAdmin();
    const { entrenador, deleteEntrenadorUser } = useEntrenador();

    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'trainer'>('all');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showAssignModal, setShowAssignModal] = useState(false);

    // Filtrado de personas
    const filteredPersonas = persona.filter(p => {
        const nombreCompleto = `${p.nombre} ${p.apellidos}`.toLowerCase();
        const matchesSearch = nombreCompleto.includes(searchTerm.toLowerCase()) ||
            p.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (p.user?.username && p.user.username.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesRole = roleFilter === 'all' ||
            (roleFilter === 'admin' && p.user?.role === 'admin') ||
            (roleFilter === 'trainer' && p.user?.role === 'trainer');

        return matchesSearch && matchesRole;
    });

    const getStatusBadgeColor = (estado: boolean) => {
        return estado
            ? 'bg-green-100 text-green-700'
            : 'bg-red-100 text-red-700';
    };

    const getRoleBadgeColor = (role?: string) => {
        switch (role) {
            case 'admin':
                return 'bg-purple-100 text-purple-700';
            case 'trainer':
                return 'bg-blue-100 text-blue-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    // MANEJO DE ESTADOS DE CARGA Y ERROR
    if (loading && persona.length === 0) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Cargando Usuarios...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-12">
                <div className="text-red-500 mb-4">❌ {error}</div>
                <button
                    onClick={fetchPersonaAdmin}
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
                    <h2 className="text-2xl font-bold text-gray-900">Gestión de Usuarios</h2>
                    <p className="text-gray-600">Administra la información de todas las personas administrativas</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="cursor-pointer bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors flex items-center gap-2 shadow-md"
                    >
                        <Plus className="h-4 w-4" />
                        Nueva Persona Admin
                    </button>
                    <button
                        onClick={() => setShowAssignModal(true)}
                        className="cursor-pointer bg-gradient-to-r from-green-600 to-teal-600 text-white px-4 py-2 rounded-lg hover:from-green-700 hover:to-teal-700 transition-colors flex items-center gap-2 shadow-md"
                    >
                        <UserPlus className="h-4 w-4" />
                        Crear Usuario Entrenador
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm">Total Personas</p>
                            <p className="text-2xl font-bold text-gray-900">{persona.length}</p>
                        </div>
                        <Users className="h-8 w-8 text-blue-600" />
                    </div>
                </div>

                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm">Administradores</p>
                            <p className="text-2xl font-bold text-purple-600">
                                {persona.filter(p => p.user?.role === 'admin').length}
                            </p>
                        </div>
                        <Shield className="h-8 w-8 text-purple-600" />
                    </div>
                </div>

                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm">Entrenadores</p>
                            <p className="text-2xl font-bold text-blue-600">
                                {persona.filter(p => p.user?.role === 'trainer').length}
                            </p>
                        </div>
                        <UserCheck className="h-8 w-8 text-blue-600" />
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Buscar por nombre, email o usuario..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>

                    <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value as any)}
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                        <option value="all">Todos los roles</option>
                        <option value="admin">Administradores</option>
                        <option value="trainer">Entrenadores</option>
                    </select>

                    <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">
                            {filteredPersonas.length} de {persona.length} personas
                        </span>
                        <Filter className="h-4 w-4 text-gray-400" />
                    </div>
                </div>
            </div>

            {/* Personas Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Persona
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Contacto
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Usuario
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Estado
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredPersonas.map((p) => (
                                <tr key={p.idPersona} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                                <User className="h-5 w-5 text-white" />
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {p.nombre} {p.apellidos}
                                                </div>
                                                {p.fechaNac && (
                                                    <div className="text-sm text-gray-500 flex items-center gap-1">
                                                        <Calendar className="h-3 w-3" />
                                                        {new Date(p.fechaNac).toLocaleDateString('es-ES')}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex flex-col gap-1">
                                            <div className="text-sm text-gray-900 flex items-center gap-1">
                                                <Mail className="h-3 w-3 text-gray-400" />
                                                {p.email}
                                            </div>
                                            <div className="text-sm text-gray-500 flex items-center gap-1">
                                                <Phone className="h-3 w-3 text-gray-400" />
                                                {p.telefono || 'Sin teléfono'}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {p.user ? (
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-2">
                                                    <Shield className="h-4 w-4 text-blue-600" />
                                                    <span className="text-sm font-medium text-gray-900">
                                                        {p.user.username}
                                                    </span>
                                                </div>
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full capitalize ${getRoleBadgeColor(p.user.role)}`}>
                                                    {p.user.role === 'admin' ? 'Administrador' : 'Entrenador'}
                                                </span>
                                            </div>
                                        ) : (
                                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-700">
                                                Sin usuario
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(p.estado)}`}>
                                            {p.estado ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="flex justify-end space-x-2">
                                            {/* Botón para eliminar solo el usuario del entrenador */}
                                            {p.user?.role === 'trainer' && (
                                                <button
                                                    onClick={() => {
                                                        if (window.confirm(`¿Eliminar solo las credenciales de usuario de ${p.nombre} ${p.apellidos}?\n\nEl entrenador permanecerá en el sistema.`)) {
                                                            // Buscar el entrenador correspondiente por idPersona
                                                            const trainerData = entrenador.find(e => e.idPersona === p.idPersona);
                                                            if (trainerData?.idEntrenador) {
                                                                deleteEntrenadorUser(trainerData.idEntrenador);
                                                                // fetchPersonaAdmin() se ejecutará automáticamente después de la eliminación
                                                            } else {
                                                                alert('No se pudo encontrar el ID del entrenador');
                                                            }
                                                        }
                                                    }}
                                                    className="cursor-pointer text-orange-600 hover:text-orange-900 p-1 hover:bg-orange-50 rounded transition-colors"
                                                    title="Eliminar usuario del entrenador"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            )}

                                            {/* Botón para eliminar persona completa (solo admins) */}
                                            {p.user?.role === 'admin' && (
                                                <button
                                                    onClick={() => {
                                                        if (window.confirm(`¿Estás seguro de que quieres eliminar completamente a ${p.nombre} ${p.apellidos}?`)) {
                                                            deletePersonaAdmin(p.idPersona!);
                                                            // El hook ya actualiza el estado automáticamente
                                                        }
                                                    }}
                                                    className="cursor-pointer text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded transition-colors"
                                                    title="Eliminar persona admin"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredPersonas.length === 0 && (
                    <div className="text-center py-12">
                        <div className="text-gray-400 mb-2">
                            <Search className="h-12 w-12 mx-auto" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-1">No se encontraron personas</h3>
                        <p className="text-gray-500">
                            {persona.length === 0 ? 'No hay personas registradas.' : 'Intenta cambiar los filtros de búsqueda.'}
                        </p>
                        {persona.length === 0 && (
                            <button
                                onClick={() => setShowAddModal(true)}
                                className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                            >
                                <Plus className="h-4 w-4 inline mr-2" />
                                Agregar primera persona
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Modals */}
            {showAddModal && (
                <AddPersonaModal
                    onClose={() => setShowAddModal(false)}
                    onSuccess={() => {
                        setShowAddModal(false);
                        fetchPersonaAdmin();
                    }}
                />
            )}

            {showAssignModal && (
                <AssignTrainerModal
                    onClose={() => setShowAssignModal(false)}
                    onSuccess={() => {
                        setShowAssignModal(false);
                        fetchPersonaAdmin();
                    }}
                />
            )}
        </div>
    );
}