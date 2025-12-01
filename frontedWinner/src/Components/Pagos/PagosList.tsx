import React, { useState, useMemo } from 'react';
import { Search, Plus, DollarSign, Calendar, Filter, AlertTriangle, CheckCircle } from 'lucide-react';
import { usePagos } from '../../Hooks/UsePagos';
import { useSocios } from '../../Hooks/useSocios';
import { Pago } from '../../types';

interface PaymentListProps {
    onAdd: () => void;
}

export function PagosList({ onAdd }: PaymentListProps) {
    const { pagos, loading: loadingPagos, actualizarPago, fetchPagos } = usePagos();
    const { socios, loading: loadingSocios } = useSocios();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending'>('all');
    const [monthFilter, setMonthFilter] = useState<string>('all');

    // Crear un mapa de socios para búsqueda rápida
    const sociosMap = useMemo(() => {
        const map = new Map();
        socios.forEach(socio => {
            map.set(socio.idSocio, `${socio.nombre} ${socio.apellidos}`);
        });
        return map;
    }, [socios]);

    // Obtener nombre del socio
    const getSocioName = (idSocio: number): string => {
        return sociosMap.get(idSocio) || 'Socio desconocido';
    };

    // Filtrar pagos
    const filteredPayments = useMemo(() => {
        return pagos.filter(pago => {
            const socioName = getSocioName(pago.idSocio);
            const matchesSearch = socioName.toLowerCase().includes(searchTerm.toLowerCase());

            // Filtro por estado
            let matchesStatus = true;
            if (statusFilter === 'paid') {
                matchesStatus = pago.estado === true;
            } else if (statusFilter === 'pending') {
                matchesStatus = pago.estado === false;
            }

            // Filtro por mes
            let matchesMonth = true;
            if (monthFilter !== 'all') {
                const paymentMonth = pago.fechaPago.slice(0, 7); // YYYY-MM
                matchesMonth = paymentMonth === monthFilter;
            }

            return matchesSearch && matchesStatus && matchesMonth;
        });
    }, [pagos, searchTerm, statusFilter, monthFilter, sociosMap]);

    const getStatusBadgeColor = (estado: boolean) => {
        return estado ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700';
    };

    const getTipoPagoLabel = (idTipoPago: number) => {
        switch (idTipoPago) {
            case 1: return 'Efectivo';
            case 2: return 'Tarjeta';
            case 3: return 'Transferencia';
            default: return 'Otro';
        }
    };

    const getTipoPagoBadgeColor = (idTipoPago: number) => {
        switch (idTipoPago) {
            case 1: return 'bg-green-100 text-green-700';
            case 2: return 'bg-blue-100 text-blue-700';
            case 3: return 'bg-purple-100 text-purple-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const markAsPaid = async (pago: Pago) => {
        // Solo enviamos idPago y estado para la actualización
        const pagoActualizado = {
            idPago: pago.idPago,
            estado: true
        } as Pago;

        await actualizarPago(pagoActualizado);
        await fetchPagos(); // Refrescar la lista
    };

    // Cálculos de resumen
    const totalAmount = filteredPayments.reduce((sum, pago) => sum + pago.monto, 0);
    const paidAmount = filteredPayments.filter(p => p.estado === true).reduce((sum, pago) => sum + pago.monto, 0);
    const pendingAmount = filteredPayments.filter(p => p.estado === false).reduce((sum, pago) => sum + pago.monto, 0);
    const pendingCount = filteredPayments.filter(p => p.estado === false).length;

    if (loadingPagos || loadingSocios) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">Cargando pagos...</div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Gestión de Pagos</h2>
                    <p className="text-gray-600">Controla pagos, mensualidades y vencimientos</p>
                </div>
                <button
                    onClick={onAdd}
                    className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Nuevo Pago
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm">Total</p>
                            <p className="text-2xl font-bold text-gray-900">S/. {totalAmount.toFixed(2)}</p>
                        </div>
                        <DollarSign className="h-8 w-8 text-blue-600" />
                    </div>
                </div>

                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm">Pagado</p>
                            <p className="text-2xl font-bold text-green-600">S/. {paidAmount.toFixed(2)}</p>
                        </div>
                        <CheckCircle className="h-8 w-8 text-green-600" />
                    </div>
                </div>

                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm">Pendiente</p>
                            <p className="text-2xl font-bold text-yellow-600">S/. {pendingAmount.toFixed(2)}</p>
                        </div>
                        <AlertTriangle className="h-8 w-8 text-yellow-600" />
                    </div>
                </div>

                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm">Pendientes</p>
                            <p className="text-2xl font-bold text-red-600">{pendingCount}</p>
                        </div>
                        <AlertTriangle className="h-8 w-8 text-red-600" />
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as any)}
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                        <option value="all">Todos los estados</option>
                        <option value="paid">Pagados</option>
                        <option value="pending">Pendientes</option>
                    </select>

                    <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="month"
                            value={monthFilter === 'all' ? '' : monthFilter}
                            onChange={(e) => setMonthFilter(e.target.value || 'all')}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>

                    <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">
                            {filteredPayments.length} pagos
                        </span>
                        <Filter className="h-4 w-4 text-gray-400" />
                    </div>
                </div>
            </div>

            {/* Payments Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Socio
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Monto
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Fecha Pago
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Tipo Pago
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
                            {filteredPayments.map((pago) => (
                                <tr key={pago.idPago} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">
                                            {getSocioName(pago.idSocio)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-semibold text-gray-900">
                                            S/. {pago.monto.toFixed(2)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {new Date(pago.fechaPago).toLocaleDateString('es-ES')}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTipoPagoBadgeColor(pago.idTipoPago)}`}>
                                            {getTipoPagoLabel(pago.idTipoPago)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(pago.estado)}`}>
                                            {pago.estado ? 'Pagado' : 'Pendiente'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        {!pago.estado && (
                                            <button
                                                onClick={() => markAsPaid(pago)}
                                                className="text-green-600 hover:text-green-900 flex items-center gap-1 ml-auto"
                                                title="Marcar como pagado"
                                            >
                                                <CheckCircle className="h-4 w-4" />
                                                Marcar Pagado
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredPayments.length === 0 && (
                    <div className="text-center py-12">
                        <div className="text-gray-400 mb-2">
                            <DollarSign className="h-12 w-12 mx-auto" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-1">No hay pagos registrados</h3>
                        <p className="text-gray-500">Cambia los filtros o registra un nuevo pago.</p>
                    </div>
                )}
            </div>
        </div>
    );
}