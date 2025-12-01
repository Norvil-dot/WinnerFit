import React, { useState, useRef, useEffect } from 'react';
import { X, UserPlus, User, Search, Lock } from 'lucide-react';
import { Entrenador } from '../../types';
import { useEntrenador } from '../../Hooks/UseEntrenador';
import { useAuth } from '../../Context/AuthContext';

interface AssignTrainerModalProps {
    onClose: () => void;
    onSuccess: () => void;
}

export function AssignTrainerModal({ onClose, onSuccess }: AssignTrainerModalProps) {
    const { entrenador, loading: loadingEntrenadores } = useEntrenador();
    const { token } = useAuth();

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedEntrenador, setSelectedEntrenador] = useState<Entrenador | null>(null);
    const [showDropdown, setShowDropdown] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const dropdownRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Filtrar entrenadores por búsqueda
    const filteredEntrenadores = entrenador.filter(e => {
        const nombreCompleto = `${e.nombre} ${e.apellidos}`.toLowerCase();
        return nombreCompleto.includes(searchTerm.toLowerCase());
    });

    // Click outside to close dropdown
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelectEntrenador = (e: Entrenador) => {
        setSelectedEntrenador(e);
        setSearchTerm(`${e.nombre} ${e.apellidos}`);
        setShowDropdown(false);
        // Auto-generar username sugerido
        const suggestedUsername = `${e.nombre.toLowerCase()}.${e.apellidos.toLowerCase().split(' ')[0]}`;
        setUsername(suggestedUsername);
    };

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!selectedEntrenador) {
            newErrors.entrenador = 'Debes seleccionar un entrenador';
        }
        if (!username?.trim()) {
            newErrors.username = 'El nombre de usuario es requerido';
        }
        if (!password?.trim()) {
            newErrors.password = 'La contraseña es requerida';
        } else if (password.length < 8) {
            newErrors.password = 'La contraseña debe tener al menos 8 caracteres';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleAssign = async () => {
        if (!validateForm()) {
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // Crear usuario para el entrenador
            const response = await fetch(`http://localhost:8080/backendWinner/userEntrenador/${selectedEntrenador!.idEntrenador}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                    username: username,
                    password: password,
                    rol: 'trainer'
                }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || 'Error al crear usuario para el entrenador');
            }

            onSuccess();
        } catch (err: any) {
            setError(err.message || 'Error desconocido');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.5)] flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-green-600 to-teal-600">
                    <div className="flex items-center gap-3">
                        <div className="bg-white p-2 rounded-lg">
                            <UserPlus className="h-6 w-6 text-green-600" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">Crear Usuario para Entrenador</h2>
                            <p className="text-sm text-green-100">
                                Selecciona un entrenador y crea sus credenciales de acceso
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="cursor-pointer text-white hover:text-gray-200 transition-colors"
                    >
                        <X className="h-6 w-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    {/* Búsqueda de Entrenadores */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Buscar Entrenador <span className="text-red-500">*</span>
                        </label>
                        <div className="relative" ref={dropdownRef}>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input
                                    ref={inputRef}
                                    type="text"
                                    placeholder="Buscar por nombre..."
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value);
                                        setShowDropdown(true);
                                        if (errors.entrenador) {
                                            setErrors(prev => ({ ...prev, entrenador: '' }));
                                        }
                                    }}
                                    onFocus={() => setShowDropdown(true)}
                                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${errors.entrenador ? 'border-red-500' : 'border-gray-300'
                                        }`}
                                />
                            </div>
                            {errors.entrenador && (
                                <p className="mt-1 text-sm text-red-500">{errors.entrenador}</p>
                            )}

                            {/* Dropdown */}
                            {showDropdown && (
                                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                                    {loadingEntrenadores ? (
                                        <div className="flex justify-center py-8">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                                        </div>
                                    ) : filteredEntrenadores.length === 0 ? (
                                        <div className="text-center py-8 text-gray-500">
                                            No se encontraron entrenadores
                                        </div>
                                    ) : (
                                        <div className="divide-y divide-gray-200">
                                            {filteredEntrenadores.map((e) => (
                                                <div
                                                    key={e.idEntrenador}
                                                    onClick={() => handleSelectEntrenador(e)}
                                                    className="p-3 cursor-pointer hover:bg-green-50 transition-colors"
                                                >
                                                    <div className="font-medium text-gray-900">
                                                        {e.nombre} {e.apellidos}
                                                    </div>
                                                    <div className="text-sm text-gray-600 mt-1">
                                                        <span className="font-medium">Especialidad:</span> {e.especialidad}
                                                    </div>
                                                    <div className="text-xs text-gray-500 mt-1">
                                                        {e.email} • {e.telefono}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Información del Entrenador Seleccionado */}
                    {selectedEntrenador && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                            <h3 className="text-sm font-semibold text-green-900 mb-2 flex items-center gap-2">
                                <User className="h-4 w-4" />
                                Entrenador Seleccionado
                            </h3>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                                <div>
                                    <span className="text-green-700 font-medium">Nombre:</span>
                                    <span className="ml-2 text-green-900">{selectedEntrenador.nombre} {selectedEntrenador.apellidos}</span>
                                </div>
                                <div>
                                    <span className="text-green-700 font-medium">Email:</span>
                                    <span className="ml-2 text-green-900">{selectedEntrenador.email}</span>
                                </div>
                                <div>
                                    <span className="text-green-700 font-medium">Especialidad:</span>
                                    <span className="ml-2 text-green-900">{selectedEntrenador.especialidad}</span>
                                </div>
                                <div>
                                    <span className="text-green-700 font-medium">Experiencia:</span>
                                    <span className="ml-2 text-green-900">{selectedEntrenador.experiencia}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Credenciales */}
                    {selectedEntrenador && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <h3 className="text-sm font-semibold text-blue-900 mb-4 flex items-center gap-2">
                                <Lock className="h-4 w-4" />
                                Credenciales de Acceso
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Nombre de Usuario <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={username}
                                        onChange={(e) => {
                                            setUsername(e.target.value);
                                            if (errors.username) {
                                                setErrors(prev => ({ ...prev, username: '' }));
                                            }
                                        }}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${errors.username ? 'border-red-500' : 'border-gray-300'
                                            }`}
                                        placeholder="nombre.apellido"
                                    />
                                    {errors.username && (
                                        <p className="mt-1 text-sm text-red-500">{errors.username}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Contraseña <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="password"
                                        value={password}
                                        maxLength={8}
                                        minLength={8}
                                        onChange={(e) => {
                                            setPassword(e.target.value);
                                            if (errors.password) {
                                                setErrors(prev => ({ ...prev, password: '' }));
                                            }
                                        }}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${errors.password ? 'border-red-500' : 'border-gray-300'
                                            }`}
                                        placeholder="Mínimo 8 caracteres"
                                    />
                                    {errors.password && (
                                        <p className="mt-1 text-sm text-red-500">{errors.password}</p>
                                    )}
                                </div>
                            </div>
                            <p className="text-xs text-gray-600 mt-2">
                                💡 El rol será automáticamente asignado como <strong>Trainer</strong>
                            </p>
                        </div>
                    )}

                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                            <p className="text-sm text-red-700">{error}</p>
                        </div>
                    )}

                    {/* Footer */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={onClose}
                            className="cursor-pointer px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                            disabled={loading}
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={handleAssign}
                            disabled={loading || !selectedEntrenador}
                            className="cursor-pointer px-4 py-2 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg hover:from-green-700 hover:to-teal-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                    Creando Usuario...
                                </>
                            ) : (
                                <>
                                    <UserPlus className="h-4 w-4" />
                                    Crear Usuario
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
