import React, { useState, useMemo } from 'react';
import { BarChart3, TrendingUp, Download, Users, DollarSign, Clock, Activity } from 'lucide-react';
import { usePagos } from '../../Hooks/UsePagos';
import { useSocios } from '../../Hooks/useSocios';
import { useAsistencia } from '../../Hooks/UseAsistencia';
import { useEntrenador } from '../../Hooks/UseEntrenador';

export function Reports() {
    const { pagos } = usePagos();
    const { socios } = useSocios();
    const { asistencia } = useAsistencia();
    const { entrenador } = useEntrenador();

    const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('month');
    const [selectedReport, setSelectedReport] = useState<'overview' | 'members' | 'attendance' | 'revenue'>('overview');

    // Calculate statistics
    const totalRevenue = useMemo(() =>
        pagos.filter(p => p.estado).reduce((sum, p) => sum + p.monto, 0),
        [pagos]
    );

    const monthlyRevenue = useMemo(() => {
        const currentMonth = new Date().toISOString().slice(0, 7);
        return pagos.filter(p => {
            const paymentMonth = new Date(p.fechaPago).toISOString().slice(0, 7);
            return paymentMonth === currentMonth && p.estado;
        }).reduce((sum, p) => sum + p.monto, 0);
    }, [pagos]);

    const averageAttendancePerWeek = useMemo(() =>
        asistencia.length / 4, // Assuming 4 weeks
        [asistencia]
    );

    const membershipDistribution = useMemo(() => ({
        basico: socios.filter(m => m.membresia?.toLowerCase().includes('basica') || m.membresia?.toLowerCase().includes('básica')).length,
        premium: socios.filter(m => m.membresia?.toLowerCase().includes('premium')).length,
        vip: socios.filter(m => m.membresia?.toLowerCase().includes('vip')).length
    }), [socios]);

    const activeSocios = useMemo(() =>
        socios.filter(s => new Date(s.fechaVen) > new Date()).length,
        [socios]
    );

    // Función helper para convertir fechaVen a formato ISO
    const parseFechaVen = (fechaVen: string): Date => {
        // Mapeo de meses en español a inglés
        const mesesEs: Record<string, string> = {
            'ene': 'Jan', 'feb': 'Feb', 'mar': 'Mar', 'abr': 'Apr',
            'may': 'May', 'jun': 'Jun', 'jul': 'Jul', 'ago': 'Aug',
            'sep': 'Sep', 'oct': 'Oct', 'nov': 'Nov', 'dic': 'Dec'
        };

        // Detectar si es formato español (ej: "dic 7, 2025")
        const formatoEspanol = /^([a-z]{3})\s+(\d{1,2}),\s+(\d{4})$/i;
        const match = fechaVen.match(formatoEspanol);

        if (match) {
            const [, mesEs, dia, año] = match;
            const mesEn = mesesEs[mesEs.toLowerCase()];
            if (mesEn) {
                // Convertir a formato inglés que Date entiende
                return new Date(`${mesEn} ${dia}, ${año}`);
            }
        }

        // Si no es formato español, intentar parsear directamente
        return new Date(fechaVen);
    };


    const renderOverview = () => (
        <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm">Ingresos Totales</p>
                            <p className="text-2xl font-bold text-green-600">S/. {totalRevenue.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</p>
                            <p className="text-xs text-green-600 flex items-center mt-1">
                                <TrendingUp className="h-3 w-3 mr-1" />
                                Este mes: S/. {monthlyRevenue.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                            </p>
                        </div>
                        <DollarSign className="h-8 w-8 text-green-600" />
                    </div>
                </div>

                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm">Socios Activos</p>
                            <p className="text-2xl font-bold text-blue-600">{activeSocios}</p>
                            <p className="text-xs text-blue-600 flex items-center mt-1">
                                <Users className="h-3 w-3 mr-1" />
                                Total: {socios.length} socios
                            </p>
                        </div>
                        <Users className="h-8 w-8 text-blue-600" />
                    </div>
                </div>

                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm">Asistencias/Semana</p>
                            <p className="text-2xl font-bold text-purple-600">{Math.round(averageAttendancePerWeek)}</p>
                            <p className="text-xs text-purple-600 flex items-center mt-1">
                                <Activity className="h-3 w-3 mr-1" />
                                Total: {asistencia.length} registros
                            </p>
                        </div>
                        <Activity className="h-8 w-8 text-purple-600" />
                    </div>
                </div>

                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm">Entrenadores</p>
                            <p className="text-2xl font-bold text-orange-600">{entrenador.length}</p>
                            <p className="text-xs text-orange-600 flex items-center mt-1">
                                <Users className="h-3 w-3 mr-1" />
                                Personal activo
                            </p>
                        </div>
                        <Users className="h-8 w-8 text-orange-600" />
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribución de Membresías</h3>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Básico</span>
                            <div className="flex items-center space-x-2">
                                <div className="w-32 bg-gray-200 rounded-full h-2">
                                    <div
                                        className="bg-gray-500 h-2 rounded-full"
                                        style={{ width: `${socios.length > 0 ? (membershipDistribution.basico / socios.length) * 100 : 0}%` }}
                                    ></div>
                                </div>
                                <span className="text-sm font-medium">{membershipDistribution.basico}</span>
                            </div>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Premium</span>
                            <div className="flex items-center space-x-2">
                                <div className="w-32 bg-gray-200 rounded-full h-2">
                                    <div
                                        className="bg-blue-500 h-2 rounded-full"
                                        style={{ width: `${socios.length > 0 ? (membershipDistribution.premium / socios.length) * 100 : 0}%` }}
                                    ></div>
                                </div>
                                <span className="text-sm font-medium">{membershipDistribution.premium}</span>
                            </div>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">VIP</span>
                            <div className="flex items-center space-x-2">
                                <div className="w-32 bg-gray-200 rounded-full h-2">
                                    <div
                                        className="bg-purple-500 h-2 rounded-full"
                                        style={{ width: `${socios.length > 0 ? (membershipDistribution.vip / socios.length) * 100 : 0}%` }}
                                    ></div>
                                </div>
                                <span className="text-sm font-medium">{membershipDistribution.vip}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Entrenadores</h3>
                    <div className="space-y-4">
                        {entrenador.slice(0, 5).map((entrenador) => (
                            <div key={entrenador.idEntrenador} className="flex items-center justify-between">
                                <div>
                                    <span className="text-sm font-medium text-gray-900">
                                        {entrenador.nombre} {entrenador.apellidos}
                                    </span>
                                    <span className="text-xs text-gray-500 block">{entrenador.especialidad}</span>
                                </div>
                                <div className="text-right">
                                    <span className="text-sm font-medium">{entrenador.telefono}</span>
                                    <span className="text-xs text-gray-500 block">{entrenador.email}</span>
                                </div>
                            </div>
                        ))}
                        {entrenador.length === 0 && (
                            <p className="text-sm text-gray-500 text-center py-4">No hay entrenadores registrados</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Revenue Breakdown */}
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Desglose de Ingresos por Membresía</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <div className="text-2xl font-bold text-gray-700">
                            S/. {(membershipDistribution.basico * 89).toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                        </div>
                        <div className="text-sm text-gray-600">Membresías Básicas</div>
                        <div className="text-xs text-gray-500">{membershipDistribution.basico} socios × S/. 89</div>
                    </div>
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-700">
                            S/. {(membershipDistribution.premium * 240).toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                        </div>
                        <div className="text-sm text-gray-600">Membresías Premium</div>
                        <div className="text-xs text-gray-500">{membershipDistribution.premium} socios × S/. 240</div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                        <div className="text-2xl font-bold text-purple-700">
                            S/. {(membershipDistribution.vip * 500).toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                        </div>
                        <div className="text-sm text-gray-600">Membresías VIP</div>
                        <div className="text-xs text-gray-500">{membershipDistribution.vip} socios × S/. 500</div>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderMemberReport = () => (
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Reporte de Socios</h3>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Socio</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Membresía</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha Registro</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vencimiento</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {socios.map((socio) => {
                            const isActive = new Date(socio.fechaVen) > new Date();
                            return (
                                <tr key={socio.idSocio}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">
                                            {socio.nombre} {socio.apellidos}
                                        </div>
                                        <div className="text-sm text-gray-500">{socio.email}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full capitalize bg-blue-100 text-blue-700">
                                            {socio.membresia || 'No especificada'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {new Date(socio.fechaRegistro ?? '').toLocaleDateString('es-ES')}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {parseFechaVen(socio.fechaVen).toLocaleDateString('es-ES')}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                            }`}>
                                            {isActive ? 'Activo' : 'Vencido'}
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderAttendanceReport = () => (
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Reporte de Asistencias</h3>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Socio</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hora Entrada</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hora Salida</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {asistencia.slice(0, 50).map((asistencia) => {
                            const socio = socios.find(s => s.idSocio === asistencia.idSocio);
                            return (
                                <tr key={asistencia.idAsistencia}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">
                                            {socio ? `${socio.nombre} ${socio.apellidos}` : 'Desconocido'}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {new Date(asistencia.fecha).toLocaleDateString('es-ES')}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {asistencia.horaEntrada.split('.')[0]}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {asistencia.horaSalida ? asistencia.horaSalida.split('.')[0] : '-'}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderRevenueReport = () => (
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Reporte de Ingresos</h3>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Socio</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha Pago</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Monto</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Metodo Pago</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {pagos.map((pago) => {
                            const socio = socios.find(s => s.idSocio === pago.idSocio);
                            const tipoPago = pago.idTipoPago === 1 ? 'Efectivo' : pago.idTipoPago === 2 ? 'Tarjeta' : 'Transferencia';
                            return (
                                <tr key={pago.idPago}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">
                                            {socio ? `${socio.nombre} ${socio.apellidos}` : 'Desconocido'}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {new Date(pago.fechaPago).toLocaleDateString('es-ES')}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                                        S/. {pago.monto.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {tipoPago}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${pago.estado ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {pago.estado ? 'Pagado' : 'Pendiente'}
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderContent = () => {
        switch (selectedReport) {
            case 'overview':
                return renderOverview();
            case 'members':
                return renderMemberReport();
            case 'attendance':
                return renderAttendanceReport();
            case 'revenue':
                return renderRevenueReport();
            default:
                return renderOverview();
        }
    };

    return (
        <div className="space-y-6">

            {/* Controls */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
                        {[
                            { key: 'overview', label: 'Resumen', icon: BarChart3 },
                            { key: 'members', label: 'Socios', icon: Users },
                            { key: 'attendance', label: 'Asistencias', icon: Clock },
                            { key: 'revenue', label: 'Ingresos', icon: DollarSign }
                        ].map((report) => {
                            const Icon = report.icon;
                            return (
                                <button
                                    key={report.key}
                                    onClick={() => setSelectedReport(report.key as any)}
                                    className={`cursor-pointer px-3 py-2 text-sm font-medium rounded-md transition-colors flex items-center gap-2 ${selectedReport === report.key
                                        ? 'bg-white text-blue-600 shadow-sm'
                                        : 'text-gray-600 hover:text-gray-900'
                                        }`}
                                >
                                    <Icon className="h-4 w-4" />
                                    {report.label}
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex items-center space-x-2">
                        <label className="text-sm font-medium text-gray-700">Período:</label>
                        <select
                            value={selectedPeriod}
                            onChange={(e) => setSelectedPeriod(e.target.value as any)}
                            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="week">Esta Semana</option>
                            <option value="month">Este Mes</option>
                            <option value="year">Este Año</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Content */}
            {renderContent()}
        </div>
    );
}