import React, { useState, useRef, useEffect } from 'react';
import { Search, Clock, LogIn, LogOut, Calendar, User, Trash2 } from 'lucide-react';
import { useAsistencia } from '../../Hooks/UseAsistencia';
import { useSocios } from '../../Hooks/useSocios';
import { Asistencia } from '../../types';

export function AsistenciaList() {
    const { asistencia, loading, error, fetchAsistencia, deleteAsistencia, agregarAsistencia, actualizarAsistencia } = useAsistencia();
    const { socios } = useSocios();

    const getPeruDateString = () => {
        const now = new Date(); // ya viene con la zona local del navegador (si tu PC está en -05)
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };


    const [searchTerm, setSearchTerm] = useState('');
    const [dateFilter, setDateFilter] = useState(getPeruDateString());
    const [selectedSocioId, setSelectedSocioId] = useState<number>(0);
    const [showQuickRegister, setShowQuickRegister] = useState(false);

    // Estados para el buscador de socios
    const [socioSearchTerm, setSocioSearchTerm] = useState('');
    const [showSocioDropdown, setShowSocioDropdown] = useState(false);
    const socioSearchRef = useRef<HTMLDivElement>(null);

    // Filtrar socios activos según el término de búsqueda
    const filteredSocios = socios
        .filter(s => s.estado === true) // Solo socios activos
        .filter(s => {
            const fullName = `${s.nombre} ${s.apellidos}`.toLowerCase();
            return fullName.includes(socioSearchTerm.toLowerCase());
        });

    // Obtener el nombre del socio seleccionado
    const selectedSocioName = selectedSocioId
        ? socios.find(s => s.idSocio === selectedSocioId)
            ? `${socios.find(s => s.idSocio === selectedSocioId)!.nombre} ${socios.find(s => s.idSocio === selectedSocioId)!.apellidos}`
            : ''
        : '';

    // Efecto para cerrar el dropdown al hacer click fuera
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (socioSearchRef.current && !socioSearchRef.current.contains(event.target as Node)) {
                setShowSocioDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Filtrar asistencias por búsqueda y fecha
    const filteredAsistencias = asistencia.filter(a => {
        const socio = socios.find(s => s.idSocio === a.idSocio);
        const socioName = socio ? `${socio.nombre} ${socio.apellidos}`.toLowerCase() : '';
        const matchesSearch = socioName.includes(searchTerm.toLowerCase());
        const matchesDate = !dateFilter || new Date(a.fecha).toISOString().split('T')[0] === dateFilter;
        return matchesSearch && matchesDate;
    });

    // Asistencias de hoy - CORREGIDO
    const today = new Date().toISOString().split('T')[0];
    const todaysAsistencias = asistencia.filter(a => {
        const asistenciaDate = new Date(a.fecha).toISOString().split('T')[0];
        console.log('Comparando:', asistenciaDate, '===', today, '?', asistenciaDate === today);
        return asistenciaDate === today;
    });

    console.log('📊 Asistencias de hoy:', todaysAsistencias.length, 'de', asistencia.length, 'totales');

    // Registrar entrada rápida
    const handleQuickCheckIn = async () => {
        if (selectedSocioId === 0) return;

        const now = new Date();
        const fecha = now.toISOString().split('T')[0];
        const horaEntrada = now.toTimeString().slice(0, 8); // HH:mm:ss

        const nuevaAsistencia: Asistencia = {
            idAsistencia: 0, // El backend lo genera
            idSocio: selectedSocioId,
            fecha: fecha,
            horaEntrada: horaEntrada,
            estado: true
        };

        console.log("nuevaAsistencia", nuevaAsistencia);
        await agregarAsistencia(nuevaAsistencia);
        await fetchAsistencia(); // Recargar lista

        setSelectedSocioId(0);
        setSocioSearchTerm('');
        setShowQuickRegister(false);
    };

    // Registrar salida
    const handleCheckOut = async (asistenciaItem: Asistencia) => {
        const now = new Date();
        const horaSalida = now.toTimeString().slice(0, 8); // HH:mm:ss

        const asistenciaActualizada: Partial<Asistencia> = {
            idAsistencia: asistenciaItem.idAsistencia,
            horaSalida: horaSalida,
            estado: false
        };

        await actualizarAsistencia(asistenciaActualizada);
        await fetchAsistencia(); // Recargar lista
    };

    // Seleccionar socio del dropdown
    const handleSelectSocio = (socioId: number, socioName: string) => {
        setSelectedSocioId(socioId);
        setSocioSearchTerm(socioName);
        setShowSocioDropdown(false);
    };

    // Obtener nombre del socio por ID
    const getSocioName = (idSocio: number) => {
        const socio = socios.find(s => s.idSocio === idSocio);
        return socio ? `${socio.nombre} ${socio.apellidos}` : 'Socio no encontrado';
    };

    // Calcular duración en minutos
    const calcularDuracion = (horaEntrada: string, horaSalida?: string) => {
        if (!horaSalida) return null;

        const entrada = new Date(`2000-01-01T${horaEntrada}`);
        const salida = new Date(`2000-01-01T${horaSalida}`);
        const diffMs = salida.getTime() - entrada.getTime();
        return Math.floor(diffMs / (1000 * 60)); // minutos
    };


    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Control de Asistencias</h2>
                    <p className="text-gray-600">Registra y supervisa las entradas y salidas del gimnasio</p>
                </div>
                <button
                    onClick={() => setShowQuickRegister(true)}
                    className="cursor-pointer bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                >
                    <LogIn className="h-4 w-4" />
                    Registro Rápido
                </button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm">Asistencias Hoy</p>
                            <p className="text-2xl font-bold text-gray-900">{todaysAsistencias.length}</p>
                        </div>
                        <Clock className="h-8 w-8 text-blue-600" />
                    </div>
                </div>

                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm">Actualmente en el Gym</p>
                            <p className="text-2xl font-bold text-gray-900">
                                {todaysAsistencias.filter(a => !a.horaSalida).length}
                            </p>
                        </div>
                        <LogIn className="h-8 w-8 text-green-600" />
                    </div>
                </div>

                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm">Total Socios Activos</p>
                            <p className="text-2xl font-bold text-gray-900">
                                {socios.filter(s => s.estado).length}
                            </p>
                        </div>
                        <User className="h-8 w-8 text-purple-600" />
                    </div>
                </div>
            </div>


            {/* Quick Register Modal */}
            {showQuickRegister && (
                <div className="fixed inset-0 bg-[rgba(0,0,0,0.5)] flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Registro Rápido de Entrada</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Buscar Socio
                                </label>
                                <div className="relative" ref={socioSearchRef}>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Buscar socio por nombre..."
                                            value={socioSearchTerm}
                                            onChange={(e) => {
                                                setSocioSearchTerm(e.target.value);
                                                setShowSocioDropdown(true);
                                                if (!e.target.value) {
                                                    setSelectedSocioId(0);
                                                }
                                            }}
                                            onFocus={() => setShowSocioDropdown(true)}
                                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>

                                    {/* Dropdown de socios */}
                                    {showSocioDropdown && socioSearchTerm && (
                                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                            {filteredSocios.length > 0 ? (
                                                filteredSocios.map((socio) => (
                                                    <div
                                                        key={socio.idSocio}
                                                        onClick={() => handleSelectSocio(socio.idSocio!, `${socio.nombre} ${socio.apellidos}`)}
                                                        className="px-4 py-2 hover:bg-blue-50 cursor-pointer flex items-center gap-3 border-b border-gray-100 last:border-b-0"
                                                    >
                                                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                            <User className="h-4 w-4 text-blue-600" />
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-medium text-gray-900">
                                                                {socio.nombre} {socio.apellidos}
                                                            </p>
                                                            <p className="text-xs text-gray-500">{socio.email}</p>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="px-4 py-3 text-sm text-gray-500 text-center">
                                                    No se encontraron socios activos
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {selectedSocioId > 0 && (
                                    <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
                                        <User className="h-4 w-4 text-green-600" />
                                        <span className="text-sm text-green-700 font-medium">
                                            Seleccionado: {selectedSocioName}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end space-x-3">
                                <button
                                    onClick={() => {
                                        setShowQuickRegister(false);
                                        setSelectedSocioId(0);
                                        setSocioSearchTerm('');
                                    }}
                                    className="cursor-pointer px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleQuickCheckIn}
                                    disabled={selectedSocioId === 0 || loading}
                                    className="cursor-pointer px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    {loading ? 'Registrando...' : 'Registrar Entrada'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Buscar por socio..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>

                    <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="date"
                            value={dateFilter}
                            onChange={(e) => setDateFilter(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>

                    <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">
                            {filteredAsistencias.length} registros
                        </span>
                        <User className="h-4 w-4 text-gray-400" />
                    </div>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            {/* Attendance Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Socio
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Fecha
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Entrada
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Salida
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Duración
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
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                                        Cargando asistencias...
                                    </td>
                                </tr>
                            ) : filteredAsistencias.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                                        No hay registros de asistencia
                                    </td>
                                </tr>
                            ) : (
                                filteredAsistencias.map((asistenciaItem) => {
                                    const duracion = calcularDuracion(asistenciaItem.horaEntrada, asistenciaItem.horaSalida);

                                    return (
                                        <tr key={asistenciaItem.idAsistencia} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                                                        <User className="h-4 w-4 text-blue-600" />
                                                    </div>
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {getSocioName(asistenciaItem.idSocio)}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {new Date(asistenciaItem.fecha).toLocaleDateString('es-ES')}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-mono">
                                                {asistenciaItem.horaEntrada.split('.')[0]}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-mono">
                                                {asistenciaItem.horaSalida ? asistenciaItem.horaSalida.split('.')[0] : '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {duracion ? `${Math.floor(duracion / 60)}h ${duracion % 60}m` : '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${asistenciaItem.horaSalida
                                                        ? 'bg-gray-100 text-gray-700'
                                                        : 'bg-green-100 text-green-700'
                                                    }`}>
                                                    {asistenciaItem.horaSalida ? 'Finalizada' : 'En progreso'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <div className="flex items-center justify-end gap-2">
                                                    {!asistenciaItem.horaSalida && (
                                                        <button
                                                            onClick={() => handleCheckOut(asistenciaItem)}
                                                            className="cursor-pointer text-red-600 hover:text-red-900 flex items-center gap-1"
                                                            title="Registrar salida"
                                                        >
                                                            <LogOut className="h-4 w-4" />
                                                            Salida
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => deleteAsistencia(asistenciaItem.idAsistencia)}
                                                        className="cursor-pointer text-gray-600 hover:text-gray-900"
                                                        title="Eliminar registro"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}