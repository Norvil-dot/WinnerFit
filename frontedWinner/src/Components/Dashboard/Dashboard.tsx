import React, { useMemo } from 'react';
import {
    Users,
    UserCheck,
    DollarSign,
    Calendar,
    TrendingUp,
    Clock,
    AlertTriangle,
    CheckCircle,
    Activity
} from 'lucide-react';
import { StatCard } from './StatCard';
import { useSocios } from '../../Hooks/useSocios';
import { usePagos } from '../../Hooks/UsePagos';
import { useAsistencia } from '../../Hooks/UseAsistencia';
import { useEntrenador } from '../../Hooks/UseEntrenador';

export function Dashboard() {
    const { socios } = useSocios();
    const { pagos } = usePagos();
    const { asistencia } = useAsistencia();
    const { entrenador } = useEntrenador();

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

    // Calcular estadísticas
    const stats = useMemo(() => {
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];
        const currentMonth = today.toISOString().slice(0, 7);

        // Socios activos (membresía no vencida)
        const activeSocios = socios.filter(s => {
            try {
                const fechaVen = parseFechaVen(s.fechaVen);
                return fechaVen > today && s.estado;
            } catch {
                return false;
            }
        }).length;

        // Ingresos mensuales
        const monthlyRevenue = pagos.filter(p => {
            const paymentMonth = new Date(p.fechaPago).toISOString().slice(0, 7);
            return paymentMonth === currentMonth && p.estado;
        }).reduce((sum, p) => sum + p.monto, 0);

        // Asistencias de hoy
        const todayAttendance = asistencia.filter(a => {
            const asistenciaDate = new Date(a.fecha).toISOString().split('T')[0];
            return asistenciaDate === todayStr;
        }).length;

        // Pagos pendientes
        const pendingPayments = pagos.filter(p => !p.estado).length;

        // Membresías por vencer (próximo mes)
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        const membershipExpiring = socios.filter(s => {
            try {
                const fechaVen = parseFechaVen(s.fechaVen);
                return fechaVen <= nextMonth && fechaVen > today && s.estado;
            } catch {
                return false;
            }
        }).length;

        // Socios actualmente en el gym
        const currentlyInGym = asistencia.filter(a => {
            const asistenciaDate = new Date(a.fecha).toISOString().split('T')[0];
            return asistenciaDate === todayStr && !a.horaSalida;
        }).length;

        return {
            totalMembers: socios.length,
            activeMembers: activeSocios,
            monthlyRevenue,
            totalTrainers: entrenador.length,
            todayAttendance,
            pendingPayments,
            membershipExpiring,
            currentlyInGym
        };
    }, [socios, pagos, asistencia, entrenador]);

    // Pagos recientes
    const recentPayments = useMemo(() => {
        return pagos
            .sort((a, b) => new Date(b.fechaPago).getTime() - new Date(a.fechaPago).getTime())
            .slice(0, 5)
            .map(pago => {
                const socio = socios.find(s => s.idSocio === pago.idSocio);
                return {
                    ...pago,
                    socioNombre: socio ? `${socio.nombre} ${socio.apellidos}` : 'Desconocido'
                };
            });
    }, [pagos, socios]);

    // Membresías por vencer
    const expiringMemberships = useMemo(() => {
        const today = new Date();
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);

        return socios
            .filter(s => {
                try {
                    const fechaVen = parseFechaVen(s.fechaVen);
                    return fechaVen <= nextMonth && fechaVen > today && s.estado;
                } catch {
                    return false;
                }
            })
            .sort((a, b) => {
                const dateA = parseFechaVen(a.fechaVen);
                const dateB = parseFechaVen(b.fechaVen);
                return dateA.getTime() - dateB.getTime();
            })
            .slice(0, 5);
    }, [socios]);

    // Asistencias recientes
    const recentAttendances = useMemo(() => {
        return asistencia
            .sort((a, b) => {
                const dateA = new Date(`${a.fecha}T${a.horaEntrada}`);
                const dateB = new Date(`${b.fecha}T${b.horaEntrada}`);
                return dateB.getTime() - dateA.getTime();
            })
            .slice(0, 5)
            .map(asist => {
                const socio = socios.find(s => s.idSocio === asist.idSocio);
                return {
                    ...asist,
                    socioNombre: socio ? `${socio.nombre} ${socio.apellidos}` : 'Desconocido'
                };
            });
    }, [asistencia, socios]);

    return (
        <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Socios"
                    value={stats.totalMembers}
                    icon={Users}
                    color="blue"
                />
                <StatCard
                    title="Socios Activos"
                    value={stats.activeMembers}
                    icon={CheckCircle}
                    color="green"
                />
                <StatCard
                    title="Ingresos Mensuales"
                    value={`S/. ${stats.monthlyRevenue.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`}
                    icon={DollarSign}
                    color="yellow"
                />
                <StatCard
                    title="Entrenadores"
                    value={stats.totalTrainers}
                    icon={UserCheck}
                    color="purple"
                />
            </div>

            {/* Secondary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Asistencias Hoy"
                    value={stats.todayAttendance}
                    icon={Clock}
                    color="blue"
                />
                <StatCard
                    title="En el Gym Ahora"
                    value={stats.currentlyInGym}
                    icon={Activity}
                    color="green"
                />
                <StatCard
                    title="Pagos Pendientes"
                    value={stats.pendingPayments}
                    icon={AlertTriangle}
                    color="red"
                />
                <StatCard
                    title="Membresías por Vencer"
                    value={stats.membershipExpiring}
                    icon={TrendingUp}
                    color="yellow"
                />
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Payments */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <DollarSign className="h-5 w-5 mr-2 text-green-600" />
                        Pagos Recientes
                    </h3>
                    <div className="space-y-3">
                        {recentPayments.length > 0 ? (
                            recentPayments.map((payment) => (
                                <div key={payment.idPago} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                                    <div>
                                        <p className="font-medium text-gray-900 text-sm">{payment.socioNombre}</p>
                                        <p className="text-gray-500 text-xs">{new Date(payment.fechaPago).toLocaleDateString('es-ES')}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-semibold text-green-600">S/. {payment.monto.toFixed(2)}</p>
                                        <span className={`text-xs px-2 py-1 rounded-full ${payment.estado ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {payment.estado ? 'Pagado' : 'Pendiente'}
                                        </span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 text-center py-4">No hay pagos recientes</p>
                        )}
                    </div>
                </div>

                {/* Recent Attendances */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <Clock className="h-5 w-5 mr-2 text-blue-600" />
                        Asistencias Recientes
                    </h3>
                    <div className="space-y-3">
                        {recentAttendances.length > 0 ? (
                            recentAttendances.map((attendance) => (
                                <div key={attendance.idAsistencia} className="p-3 bg-gray-50 rounded-lg">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-medium text-gray-900 text-sm">{attendance.socioNombre}</p>
                                            <p className="text-gray-500 text-xs mt-1">
                                                {new Date(attendance.fecha).toLocaleDateString('es-ES')} - {attendance.horaEntrada.split('.')[0]}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <span className={`text-xs px-2 py-1 rounded-full ${attendance.horaSalida ? 'bg-gray-100 text-gray-700' : 'bg-green-100 text-green-700'
                                                }`}>
                                                {attendance.horaSalida ? 'Finalizada' : 'En progreso'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 text-center py-4">No hay asistencias recientes</p>
                        )}
                    </div>
                </div>

                {/* Expiring Memberships */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <AlertTriangle className="h-5 w-5 mr-2 text-yellow-600" />
                        Membresías por Vencer
                    </h3>
                    <div className="space-y-3">
                        {expiringMemberships.length > 0 ? (
                            expiringMemberships.map((member) => (
                                <div key={member.idSocio} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                                    <div>
                                        <p className="font-medium text-gray-900 text-sm">
                                            {member.nombre} {member.apellidos}
                                        </p>
                                        <p className="text-gray-500 text-xs capitalize">{member.membresia || 'Sin membresía'}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-red-600 font-medium">
                                            {parseFechaVen(member.fechaVen).toLocaleDateString('es-ES')}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {Math.ceil((parseFechaVen(member.fechaVen).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} días
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 text-center py-4">No hay membresías por vencer</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}