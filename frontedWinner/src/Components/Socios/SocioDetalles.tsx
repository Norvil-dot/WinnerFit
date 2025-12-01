import React, { useState } from 'react';
import { X, User, Mail, Phone, Calendar, CreditCard, Activity, Clock, DollarSign } from 'lucide-react';
import { Socio } from '../../types';
import { usePagos } from '../../Hooks/UsePagos';
import { useAsistencia } from '../../Hooks/UseAsistencia';

interface SocioDetallesProps {
    socio: Socio;
    onClose: () => void;
}

export function SocioDetalles({ socio, onClose }: SocioDetallesProps) {
    const { pagos } = usePagos();
    const { asistencia } = useAsistencia();
    const [activeTab, setActiveTab] = useState<'profile' | 'attendance' | 'payments'>('profile');

    // Filtrar datos del socio
    const socioAsistencias = asistencia.filter(a => a.idSocio === socio.idSocio);
    const socioPagos = pagos.filter(p => p.idSocio === socio.idSocio);

    // Calcular edad desde fechaNac
    const calculateAge = (fechaNac: string | undefined): number | null => {
        if (!fechaNac) return null;

        const birth = new Date(fechaNac);
        const today = new Date();
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        return age;
    };

    const edad = calculateAge(socio.fechaNac);

    const getMembershipBadgeColor = (membership: string | undefined) => {
        const mem = membership?.toLowerCase() || '';
        if (mem.includes('basica') || mem.includes('básica')) return 'bg-gray-100 text-gray-700';
        if (mem.includes('premium')) return 'bg-blue-100 text-blue-700';
        if (mem.includes('vip')) return 'bg-purple-100 text-purple-700';
        return 'bg-gray-100 text-gray-700';
    };

    const getStatusBadgeColor = (estado: boolean) => {
        return estado
            ? 'bg-green-100 text-green-700'
            : 'bg-red-100 text-red-700';
    };

    // Función helper para parsear fechas
    const parseFechaVen = (fechaVen: string): Date => {
        const mesesEs: Record<string, string> = {
            'ene': 'Jan', 'feb': 'Feb', 'mar': 'Mar', 'abr': 'Apr',
            'may': 'May', 'jun': 'Jun', 'jul': 'Jul', 'ago': 'Aug',
            'sep': 'Sep', 'oct': 'Oct', 'nov': 'Nov', 'dic': 'Dec'
        };

        const formatoEspanol = /^([a-z]{3})\s+(\d{1,2}),\s+(\d{4})$/i;
        const match = fechaVen.match(formatoEspanol);

        if (match) {
            const [, mesEs, dia, año] = match;
            const mesEn = mesesEs[mesEs.toLowerCase()];
            if (mesEn) {
                return new Date(`${mesEn} ${dia}, ${año}`);
            }
        }

        return new Date(fechaVen);
    };

    const calcularDiasRestantes = (): number => {
        const fechaVencimiento = parseFechaVen(socio.fechaVen);
        const hoy = new Date();
        const diffTime = fechaVencimiento.getTime() - hoy.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const tabs = [
        { id: 'profile', label: 'Perfil', icon: User },
        { id: 'attendance', label: 'Asistencias', icon: Clock },
        { id: 'payments', label: 'Pagos', icon: DollarSign }
    ];

    return (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.5)] flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
                    <div className="flex items-center space-x-4">
                        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="h-8 w-8 text-blue-600" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">
                                {socio.nombre} {socio.apellidos}
                            </h2>
                            <div className="flex items-center space-x-3 mt-1">
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full capitalize ${getMembershipBadgeColor(socio.membresia)}`}>
                                    {socio.membresia || 'Sin membresía'}
                                </span>
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(socio.estado)}`}>
                                    {socio.estado ? 'Activo' : 'Inactivo'}
                                </span>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="cursor-pointer text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X className="h-6 w-6" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200">
                    <div className="flex space-x-8 px-6">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)}
                                    className={`cursor-pointer py-4 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${activeTab === tab.id
                                            ? 'border-blue-500 text-blue-600'
                                            : 'border-transparent text-gray-500 hover:text-gray-700'
                                        }`}
                                >
                                    <Icon className="h-4 w-4" />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {activeTab === 'profile' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Personal Information */}
                            <div className="bg-gray-50 rounded-lg p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                    <User className="h-5 w-5 mr-2" />
                                    Información Personal
                                </h3>
                                <div className="space-y-3">
                                    {edad !== null && (
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Edad:</span>
                                            <span className="font-medium">{edad} años</span>
                                        </div>
                                    )}
                                    {socio.fechaNac && (
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Fecha de nacimiento:</span>
                                            <span className="font-medium">{new Date(socio.fechaNac).toLocaleDateString('es-ES')}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Fecha de registro:</span>
                                        <span className="font-medium">
                                            {socio.fechaRegistro ? new Date(socio.fechaRegistro).toLocaleDateString('es-ES') : 'No disponible'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Contact Information */}
                            <div className="bg-gray-50 rounded-lg p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                    <Mail className="h-5 w-5 mr-2" />
                                    Contacto
                                </h3>
                                <div className="space-y-3">
                                    <div className="flex items-center space-x-3">
                                        <Mail className="h-4 w-4 text-gray-400" />
                                        <span className="text-gray-900">{socio.email}</span>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <Phone className="h-4 w-4 text-gray-400" />
                                        <span className="text-gray-900">{socio.telefono}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Membership Information */}
                            <div className="bg-gray-50 rounded-lg p-6 md:col-span-2">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                    <CreditCard className="h-5 w-5 mr-2" />
                                    Membresía
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="text-center p-4 bg-white rounded-lg border">
                                        <div className="text-2xl font-bold text-blue-600 capitalize">{socio.membresia || 'Sin membresía'}</div>
                                        <div className="text-gray-600 text-sm">Tipo de membresía</div>
                                    </div>
                                    <div className="text-center p-4 bg-white rounded-lg border">
                                        <div className="text-2xl font-bold text-green-600">
                                            {parseFechaVen(socio.fechaVen).toLocaleDateString('es-ES')}
                                        </div>
                                        <div className="text-gray-600 text-sm">Fecha de vencimiento</div>
                                    </div>
                                    <div className="text-center p-4 bg-white rounded-lg border">
                                        <div className={`text-2xl font-bold ${calcularDiasRestantes() > 0 ? 'text-purple-600' : 'text-red-600'}`}>
                                            {calcularDiasRestantes()} días
                                        </div>
                                        <div className="text-gray-600 text-sm">
                                            {calcularDiasRestantes() > 0 ? 'Días restantes' : 'Vencida'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'attendance' && (
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-semibold text-gray-900">Historial de Asistencias</h3>
                                <div className="text-sm text-gray-600">
                                    Total: {socioAsistencias.length} visitas
                                </div>
                            </div>

                            {socioAsistencias.length > 0 ? (
                                <div className="bg-white rounded-lg border overflow-hidden">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Entrada</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Salida</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {socioAsistencias.slice(0, 20).map((asist) => (
                                                <tr key={asist.idAsistencia}>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {new Date(asist.fecha).toLocaleDateString('es-ES')}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-mono">
                                                        {asist.horaEntrada.split('.')[0]}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-mono">
                                                        {asist.horaSalida ? asist.horaSalida.split('.')[0] : '-'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${asist.horaSalida ? 'bg-gray-100 text-gray-700' : 'bg-green-100 text-green-700'
                                                            }`}>
                                                            {asist.horaSalida ? 'Finalizada' : 'En progreso'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                    <p className="text-gray-500">No hay registros de asistencia</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'payments' && (
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-semibold text-gray-900">Historial de Pagos</h3>
                                <div className="text-sm text-gray-600">
                                    Total pagado: S/. {socioPagos.filter(p => p.estado).reduce((sum, p) => sum + p.monto, 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                                </div>
                            </div>

                            {socioPagos.length > 0 ? (
                                <div className="bg-white rounded-lg border overflow-hidden">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha Pago</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Monto</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Método</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vencimiento</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {socioPagos.map((pago) => {
                                                const metodoPago = pago.idTipoPago === 1 ? 'Efectivo' : pago.idTipoPago === 2 ? 'Tarjeta' : 'Transferencia';
                                                return (
                                                    <tr key={pago.idPago}>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                            {new Date(pago.fechaPago).toLocaleDateString('es-ES')}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                                                            S/. {pago.monto.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                            {metodoPago}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${pago.estado ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                                                }`}>
                                                                {pago.estado ? 'Pagado' : 'Pendiente'}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            {new Date(pago.fechaVen).toLocaleDateString('es-ES')}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                    <p className="text-gray-500">No hay registros de pagos</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}