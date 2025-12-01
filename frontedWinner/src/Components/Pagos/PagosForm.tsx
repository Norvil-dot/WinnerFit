import React, { useState, useRef, useEffect } from 'react';
import { X, Save, DollarSign, Calendar, CreditCard, Search } from 'lucide-react';
import { usePagos } from '../../Hooks/UsePagos';
import { useSocios } from '../../Hooks/useSocios';
import { Pago, Socio } from '../../types';

interface PaymentFormProps {
    onClose: () => void;
    onSave: () => void;
}

export function PagosForm({ onClose, onSave }: PaymentFormProps) {
    const { agregarPago, fetchPagos } = usePagos();
    const { socios } = useSocios();

    const [selectedSocio, setSelectedSocio] = useState<Socio | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);
    const [formData, setFormData] = useState({
        monto: 0,
        idTipoPago: 1, // 1=Efectivo por defecto
        estado: true // true=Pagado por defecto
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const searchRef = useRef<HTMLDivElement>(null);

    // Cerrar dropdown al hacer clic fuera
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Filtrar socios por búsqueda
    const filteredSocios = socios.filter(socio =>
        `${socio.nombre} ${socio.apellidos}`.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!selectedSocio) newErrors.socio = 'Selecciona un socio';
        if (formData.monto <= 0) newErrors.monto = 'El monto debe ser mayor a 0';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm() || !selectedSocio) return;

        // Convertir fechaVen a formato ISO
        const fechaVenDate = parseFechaVen(selectedSocio.fechaVen);
        const fechaVenISO = fechaVenDate.toISOString().split('T')[0];

        const nuevoPago: Pago = {
            idPago: 0, // El backend asignará el ID
            idSocio: selectedSocio.idSocio!,
            fechaPago: new Date().toISOString().split('T')[0], // Fecha actual en formato YYYY-MM-DD
            fechaVen: fechaVenISO, // Fecha de vencimiento del socio en formato YYYY-MM-DD
            monto: formData.monto,
            estado: formData.estado,
            idTipoPago: formData.idTipoPago
        };

        console.log('📤 Datos del pago a enviar:', nuevoPago);
        console.log('📅 fechaPago:', nuevoPago.fechaPago);
        console.log('📅 fechaVen:', nuevoPago.fechaVen);
        console.log('📅 fechaVen original del socio:', selectedSocio.fechaVen);

        try {
            await agregarPago(nuevoPago);
            await fetchPagos(); // Refrescar la lista
            onSave();
            onClose();
        } catch (error) {
            console.error('❌ Error al agregar pago:', error);
        }
    };

    const handleInputChange = (field: string, value: string | number | boolean) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const handleSelectSocio = (socio: Socio) => {
        setSelectedSocio(socio);
        setSearchTerm(`${socio.nombre} ${socio.apellidos}`);
        setShowDropdown(false);

        console.log('👤 Socio seleccionado:', socio);
        console.log('📅 fechaVen del socio:', socio.fechaVen);

        // Sugerir monto según la membresía
        let montoSugerido = 0;
        const membresia = socio.membresia?.toLowerCase() || '';

        if (membresia.includes('basica') || membresia.includes('básica')) {
            montoSugerido = 89;
        } else if (membresia.includes('premium')) {
            montoSugerido = 240;
        } else if (membresia.includes('vip')) {
            montoSugerido = 500;
        }

        // Actualizar el monto en el formulario
        setFormData(prev => ({ ...prev, monto: montoSugerido }));

        if (errors.socio) {
            setErrors(prev => ({ ...prev, socio: '' }));
        }
    };

    // Función helper para formatear fecha de forma segura
    const formatFechaVen = (fechaVen: string | undefined): string => {
        if (!fechaVen) return 'Selecciona un socio';

        try {
            const date = parseFechaVen(fechaVen);

            // Verificar si la fecha es válida
            if (isNaN(date.getTime())) {
                console.error('❌ Fecha inválida:', fechaVen);
                return `${fechaVen}`;
            }

            return date.toLocaleDateString('es-ES');
        } catch (error) {
            console.error('❌ Error al formatear fecha:', error, 'Valor:', fechaVen);
            return `${fechaVen}`;
        }
    };

    return (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.5)] flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-900">Nuevo Pago</h2>
                    <button
                        onClick={onClose}
                        className="cursor-pointer text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X className="h-6 w-6" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Búsqueda de Socio */}
                    <div ref={searchRef}>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Socio *
                        </label>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setShowDropdown(true);
                                    setSelectedSocio(null);
                                }}
                                onFocus={() => setShowDropdown(true)}
                                placeholder="Buscar socio..."
                                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.socio ? 'border-red-300' : 'border-gray-300'
                                    }`}
                            />

                            {/* Dropdown de socios */}
                            {showDropdown && filteredSocios.length > 0 && (
                                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                    {filteredSocios.map((socio) => (
                                        <div
                                            key={socio.idSocio}
                                            onClick={() => handleSelectSocio(socio)}
                                            className="px-4 py-2 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                                        >
                                            <div className="font-medium text-gray-900">
                                                {socio.nombre} {socio.apellidos}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                {socio.email} • {socio.membresia || 'Sin membresía'}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        {errors.socio && (
                            <p className="text-red-600 text-sm mt-1">{errors.socio}</p>
                        )}
                    </div>

                    {/* Información del Socio Seleccionado */}
                    {selectedSocio && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <h3 className="text-sm font-semibold text-blue-900 mb-2">Información del Socio</h3>
                            <div className="space-y-1 text-sm text-blue-800">
                                <p><span className="font-medium">Nombre:</span> {selectedSocio.nombre} {selectedSocio.apellidos}</p>
                                <p><span className="font-medium">Email:</span> {selectedSocio.email}</p>
                                <p><span className="font-medium">Teléfono:</span> {selectedSocio.telefono}</p>
                                <p><span className="font-medium">Membresía:</span> {selectedSocio.membresia || 'No especificada'}</p>
                            </div>
                        </div>
                    )}

                    {/* Monto */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Monto (S/.) *
                        </label>
                        <div className="relative">
                            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={formData.monto || ''}
                                onChange={(e) => handleInputChange('monto', parseFloat(e.target.value) || 0)}
                                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.monto ? 'border-red-300' : 'border-gray-300'
                                    }`}
                                placeholder="0.00"
                            />
                        </div>
                        {errors.monto && (
                            <p className="text-red-600 text-sm mt-1">{errors.monto}</p>
                        )}
                        <p className="text-xs text-gray-500 mt-1">
                            El monto se sugiere automáticamente según la membresía
                        </p>
                    </div>

                    {/* Fecha de Vencimiento (No editable - del socio) */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Fecha de Vencimiento de Membresía
                        </label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                                type="text"
                                value={formatFechaVen(selectedSocio?.fechaVen)}
                                readOnly
                                disabled
                                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                            />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                            Esta fecha se asignará automáticamente al pago
                        </p>
                    </div>

                    {/* Método de Pago */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Método de Pago
                        </label>
                        <div className="relative">
                            <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <select
                                value={formData.idTipoPago}
                                onChange={(e) => handleInputChange('idTipoPago', parseInt(e.target.value))}
                                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value={1}>Efectivo</option>
                                <option value={2}>Tarjeta</option>
                                <option value={3}>Transferencia</option>
                            </select>
                        </div>
                    </div>

                    {/* Estado */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Estado
                        </label>
                        <select
                            value={formData.estado ? 'true' : 'false'}
                            onChange={(e) => handleInputChange('estado', e.target.value === 'true')}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="true">Pagado</option>
                            <option value="false">Pendiente</option>
                        </select>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={onClose}
                            className="cursor-pointer px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="cursor-pointer px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                        >
                            <Save className="h-4 w-4" />
                            Guardar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}