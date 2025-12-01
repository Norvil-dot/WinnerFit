import React, { useState, useEffect, useRef } from 'react';
import { X, Save, Plus, Trash2, Dumbbell, Users, Clock, Search } from 'lucide-react';
import { RutinaCompleta, Socio, Entrenador, Ejercicio } from '../../types';
import { useRutina } from '../../Hooks/UseRutina';
import { useSocios } from '../../Hooks/useSocios';
import { useEntrenador } from '../../Hooks/UseEntrenador';

interface RoutineFormProps {
    rutinaCompleta?: RutinaCompleta | null;
    onClose: () => void;
    onSave: () => void;
}

export function RoutineForm({ rutinaCompleta, onClose, onSave }: RoutineFormProps) {
    const { agregarRutina, fetchRutinas, actualizarRutina } = useRutina();
    const { socios } = useSocios();
    const { entrenador } = useEntrenador();

    // Refs for click outside detection
    const socioDropdownRef = useRef<HTMLDivElement>(null);
    const entrenadorDropdownRef = useRef<HTMLDivElement>(null);

    // Form data for Rutina
    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        nivel: 'principiante' as 'principiante' | 'intermedio' | 'avanzado',
        duracion: 30,
    });

    // Selected socio and entrenador
    const [selectedSocio, setSelectedSocio] = useState<Socio | null>(null);
    const [selectedEntrenador, setSelectedEntrenador] = useState<Entrenador | null>(null);

    // Search states
    const [socioSearch, setSocioSearch] = useState('');
    const [entrenadorSearch, setEntrenadorSearch] = useState('');
    const [showSocioDropdown, setShowSocioDropdown] = useState(false);
    const [showEntrenadorDropdown, setShowEntrenadorDropdown] = useState(false);

    const [ejercicios, setEjercicios] = useState<Omit<Ejercicio, 'idEjercicio' | 'idRutina'>[]>([]);
    const [errors, setErrors] = useState<Record<string, string>>({});


    useEffect(() => {
        if (rutinaCompleta) {
            setFormData({
                nombre: rutinaCompleta.rutina.nombre,
                descripcion: rutinaCompleta.rutina.descripcion,
                nivel: rutinaCompleta.rutina.nivel,
                duracion: rutinaCompleta.rutina.duracion || 30,
            });
            setSelectedSocio(rutinaCompleta.socio);
            setSelectedEntrenador(rutinaCompleta.entrenador);
            setEjercicios(rutinaCompleta.ejercicios.map(({ idEjercicio, idRutina, ...ejercicio }) => ejercicio));
        } else {
            // Initialize with one empty exercise
            setEjercicios([{
                nombre: '',
                descripcion: '',
                series: 3,
                repeticiones: 10,
                peso: 0
            }]);
        }
    }, [rutinaCompleta]);

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (socioDropdownRef.current && !socioDropdownRef.current.contains(event.target as Node)) {
                setShowSocioDropdown(false);
            }
            if (entrenadorDropdownRef.current && !entrenadorDropdownRef.current.contains(event.target as Node)) {
                setShowEntrenadorDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Filter socios based on search
    const filteredSocios = socios.filter(socio =>
        `${socio.nombre} ${socio.apellidos}`.toLowerCase().includes(socioSearch.toLowerCase()) ||
        socio.email.toLowerCase().includes(socioSearch.toLowerCase())
    );

    // Filter entrenadores based on search
    const filteredEntrenadores = entrenador.filter(ent =>
        `${ent.nombre} ${ent.apellidos}`.toLowerCase().includes(entrenadorSearch.toLowerCase()) ||
        ent.especialidad.toLowerCase().includes(entrenadorSearch.toLowerCase())
    );

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.nombre.trim()) newErrors.nombre = 'El nombre es requerido';
        if (!formData.descripcion.trim()) newErrors.descripcion = 'La descripción es requerida';
        if (!selectedSocio) newErrors.socio = 'Selecciona un socio';
        if (!selectedEntrenador) newErrors.entrenador = 'Selecciona un entrenador';
        if (formData.duracion <= 0) newErrors.duracion = 'La duración debe ser mayor a 0';
        if (ejercicios.length === 0) newErrors.ejercicios = 'Agrega al menos un ejercicio';

        ejercicios.forEach((ejercicio, index) => {
            if (!ejercicio.nombre.trim()) newErrors[`ejercicio_${index}_nombre`] = 'El nombre del ejercicio es requerido';
            if (ejercicio.series <= 0) newErrors[`ejercicio_${index}_series`] = 'Las series deben ser mayor a 0';
            if (ejercicio.repeticiones <= 0) newErrors[`ejercicio_${index}_repeticiones`] = 'Las repeticiones deben ser mayor a 0';
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        try {
            if (rutinaCompleta) {

                console.log("rutinaCompleta", rutinaCompleta);
                // ACTUALIZAR rutina existente
                const rutinaDataActualizar = {
                    idDetalle: rutinaCompleta.idDetalle,
                    rutina: {
                        idRutina: rutinaCompleta.rutina.idRutina,
                        nombre: formData.nombre,
                        descripcion: formData.descripcion,
                        nivel: formData.nivel,
                        duracion: formData.duracion,
                    },
                    idSocio: selectedSocio!.idSocio,
                    idEntrenador: selectedEntrenador!.idEntrenador,
                    ejercicios: ejercicios.map((ejercicio) => ({
                        nombre: ejercicio.nombre,
                        descripcion: ejercicio.descripcion,
                        series: ejercicio.series,
                        repeticiones: ejercicio.repeticiones,
                        peso: ejercicio.peso
                    }))
                };

                console.log("rutinaDataActualizar", rutinaDataActualizar);
                const res = await actualizarRutina(rutinaDataActualizar as any);
                console.log('Rutina actualizada con éxito');
                onSave(); // Trigger refresh in parent
                onClose();
            } else {
                // AGREGAR nueva rutina
                const rutinaData = {
                    rutina: {
                        nombre: formData.nombre,
                        descripcion: formData.descripcion,
                        nivel: formData.nivel,
                        duracion: formData.duracion,
                    },
                    idSocio: selectedSocio!.idSocio,
                    idEntrenador: selectedEntrenador!.idEntrenador,
                    ejercicios: ejercicios.map((ejercicio) => ({
                        nombre: ejercicio.nombre,
                        descripcion: ejercicio.descripcion,
                        series: ejercicio.series,
                        repeticiones: ejercicio.repeticiones,
                        peso: ejercicio.peso
                    }))
                };
                console.log("rutinaData", rutinaData);
                await agregarRutina(rutinaData as any);
                console.log('Rutina agregada con éxito');
                onSave(); // Trigger refresh in parent
                onClose();
            }
        } catch (error) {
            console.error('Error al guardar rutina:', error);
        }
    };

    const handleInputChange = (field: string, value: string | number) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const addEjercicio = () => {
        setEjercicios([...ejercicios, {
            nombre: '',
            descripcion: '',
            series: 3,
            repeticiones: 10,
            peso: 0
        }]);
    };

    const removeEjercicio = (index: number) => {
        setEjercicios(ejercicios.filter((_, i) => i !== index));
    };

    const updateEjercicio = (index: number, field: string, value: string | number) => {
        setEjercicios(ejercicios.map((ejercicio, i) =>
            i === index ? { ...ejercicio, [field]: value } : ejercicio
        ));
        // Clear related errors
        if (errors[`ejercicio_${index}_${field}`]) {
            setErrors(prev => ({ ...prev, [`ejercicio_${index}_${field}`]: '' }));
        }
    };

    const handleSocioSelect = (socio: Socio) => {
        setSelectedSocio(socio);
        setSocioSearch(`${socio.nombre} ${socio.apellidos}`);
        setShowSocioDropdown(false);
        if (errors.socio) {
            setErrors(prev => ({ ...prev, socio: '' }));
        }
    };

    const handleEntrenadorSelect = (ent: Entrenador) => {
        setSelectedEntrenador(ent);
        setEntrenadorSearch(`${ent.nombre} ${ent.apellidos}`);
        setShowEntrenadorDropdown(false);
        if (errors.entrenador) {
            setErrors(prev => ({ ...prev, entrenador: '' }));
        }
    };

    return (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.5)] flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-screen overflow-y-auto">
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-900">
                        {rutinaCompleta ? 'Editar Rutina' : 'Nueva Rutina'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="cursor-pointer text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X className="h-6 w-6" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Basic Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <h3 className="text-lg font-medium text-gray-900 flex items-center">
                                <Dumbbell className="h-5 w-5 mr-2" />
                                Información Básica
                            </h3>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Nombre de la Rutina *
                                </label>
                                <input
                                    type="text"
                                    value={formData.nombre}
                                    onChange={(e) => handleInputChange('nombre', e.target.value)}
                                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.nombre ? 'border-red-300' : 'border-gray-300'
                                        }`}
                                    placeholder="Rutina de Fuerza Básica"
                                />
                                {errors.nombre && (
                                    <p className="text-red-600 text-sm mt-1">{errors.nombre}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Descripción *
                                </label>
                                <textarea
                                    value={formData.descripcion}
                                    onChange={(e) => handleInputChange('descripcion', e.target.value)}
                                    rows={3}
                                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.descripcion ? 'border-red-300' : 'border-gray-300'
                                        }`}
                                    placeholder="Describe los objetivos y características de esta rutina..."
                                />
                                {errors.descripcion && (
                                    <p className="text-red-600 text-sm mt-1">{errors.descripcion}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Nivel
                                    </label>
                                    <select
                                        value={formData.nivel}
                                        onChange={(e) => handleInputChange('nivel', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        <option value="principiante">Principiante</option>
                                        <option value="intermedio">Intermedio</option>
                                        <option value="avanzado">Avanzado</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Duración (minutos) *
                                    </label>
                                    <div className="relative">
                                        <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <input
                                            type="number"
                                            min="10"
                                            max="240"
                                            value={formData.duracion}
                                            onChange={(e) => handleInputChange('duracion', parseInt(e.target.value))}
                                            className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.duracion ? 'border-red-300' : 'border-gray-300'
                                                }`}
                                        />
                                    </div>
                                    {errors.duracion && (
                                        <p className="text-red-600 text-sm mt-1">{errors.duracion}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-lg font-medium text-gray-900 flex items-center">
                                <Users className="h-5 w-5 mr-2" />
                                Asignación
                            </h3>

                            {/* Socio Search */}
                            <div className="relative" ref={socioDropdownRef}>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Buscar Socio *
                                </label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <input
                                        type="text"
                                        value={socioSearch}
                                        onChange={(e) => {
                                            setSocioSearch(e.target.value);
                                            setShowSocioDropdown(true);
                                            if (!e.target.value) setSelectedSocio(null);
                                        }}
                                        onFocus={() => setShowSocioDropdown(true)}
                                        className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.socio ? 'border-red-300' : 'border-gray-300'
                                            }`}
                                        placeholder="Buscar por nombre o email..."
                                    />
                                </div>
                                {errors.socio && (
                                    <p className="text-red-600 text-sm mt-1">{errors.socio}</p>
                                )}

                                {/* Socio Dropdown */}
                                {showSocioDropdown && socioSearch && (
                                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                        {filteredSocios.length > 0 ? (
                                            filteredSocios.map((socio) => (
                                                <div
                                                    key={socio.idSocio}
                                                    onClick={() => handleSocioSelect(socio)}
                                                    className="px-4 py-2 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                                                >
                                                    <div className="font-medium text-gray-900">
                                                        {socio.nombre} {socio.apellidos}
                                                    </div>
                                                    <div className="text-sm text-gray-500">{socio.email}</div>
                                                    <div className="text-xs text-gray-400">Tel: {socio.telefono}</div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="px-4 py-2 text-gray-500 text-sm">
                                                No se encontraron socios
                                            </div>
                                        )}
                                    </div>
                                )}

                                {selectedSocio && (
                                    <div className="mt-2 p-2 bg-blue-50 rounded border border-blue-200">
                                        <div className="text-sm font-medium text-blue-900">
                                            ✓ {selectedSocio.nombre} {selectedSocio.apellidos}
                                        </div>
                                        <div className="text-xs text-blue-700">{selectedSocio.email}</div>
                                    </div>
                                )}
                            </div>

                            {/* Entrenador Search */}
                            <div className="relative" ref={entrenadorDropdownRef}>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Buscar Entrenador *
                                </label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <input
                                        type="text"
                                        value={entrenadorSearch}
                                        onChange={(e) => {
                                            setEntrenadorSearch(e.target.value);
                                            setShowEntrenadorDropdown(true);
                                            if (!e.target.value) setSelectedEntrenador(null);
                                        }}
                                        onFocus={() => setShowEntrenadorDropdown(true)}
                                        className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.entrenador ? 'border-red-300' : 'border-gray-300'
                                            }`}
                                        placeholder="Buscar por nombre o especialidad..."
                                    />
                                </div>
                                {errors.entrenador && (
                                    <p className="text-red-600 text-sm mt-1">{errors.entrenador}</p>
                                )}

                                {/* Entrenador Dropdown */}
                                {showEntrenadorDropdown && entrenadorSearch && (
                                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                        {filteredEntrenadores.length > 0 ? (
                                            filteredEntrenadores.map((ent) => (
                                                <div
                                                    key={ent.idEntrenador}
                                                    onClick={() => handleEntrenadorSelect(ent)}
                                                    className="px-4 py-2 hover:bg-green-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                                                >
                                                    <div className="font-medium text-gray-900">
                                                        {ent.nombre} {ent.apellidos}
                                                    </div>
                                                    <div className="text-sm text-gray-500">Especialidad: {ent.especialidad}</div>
                                                    <div className="text-xs text-gray-400">Experiencia: {ent.experiencia}</div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="px-4 py-2 text-gray-500 text-sm">
                                                No se encontraron entrenadores
                                            </div>
                                        )}
                                    </div>
                                )}

                                {selectedEntrenador && (
                                    <div className="mt-2 p-2 bg-green-50 rounded border border-green-200">
                                        <div className="text-sm font-medium text-green-900">
                                            ✓ {selectedEntrenador.nombre} {selectedEntrenador.apellidos}
                                        </div>
                                        <div className="text-xs text-green-700">{selectedEntrenador.especialidad}</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Exercises */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-medium text-gray-900">Ejercicios</h3>
                            <button
                                type="button"
                                onClick={addEjercicio}
                                className="cursor-pointer bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-1 text-sm"
                            >
                                <Plus className="h-4 w-4" />
                                Agregar Ejercicio
                            </button>
                        </div>
                        {errors.ejercicios && (
                            <p className="text-red-600 text-sm">{errors.ejercicios}</p>
                        )}

                        <div className="space-y-4 max-h-80 overflow-y-auto">
                            {ejercicios.map((ejercicio, index) => (
                                <div key={index} className="border border-gray-200 rounded-lg p-4">
                                    <div className="flex justify-between items-center mb-4">
                                        <h4 className="font-medium text-gray-900">Ejercicio {index + 1}</h4>
                                        {ejercicios.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeEjercicio(index)}
                                                className="text-red-600 hover:text-red-800 p-1"
                                                title="Eliminar ejercicio"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Nombre *
                                            </label>
                                            <input
                                                type="text"
                                                value={ejercicio.nombre}
                                                onChange={(e) => updateEjercicio(index, 'nombre', e.target.value)}
                                                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors[`ejercicio_${index}_nombre`] ? 'border-red-300' : 'border-gray-300'
                                                    }`}
                                                placeholder="Press de banca"
                                            />
                                            {errors[`ejercicio_${index}_nombre`] && (
                                                <p className="text-red-600 text-xs mt-1">{errors[`ejercicio_${index}_nombre`]}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Series *
                                            </label>
                                            <input
                                                type="number"
                                                min="1"
                                                max="10"
                                                value={ejercicio.series}
                                                onChange={(e) => updateEjercicio(index, 'series', parseInt(e.target.value))}
                                                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors[`ejercicio_${index}_series`] ? 'border-red-300' : 'border-gray-300'
                                                    }`}
                                            />
                                            {errors[`ejercicio_${index}_series`] && (
                                                <p className="text-red-600 text-xs mt-1">{errors[`ejercicio_${index}_series`]}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Repeticiones *
                                            </label>
                                            <input
                                                type="number"
                                                min="1"
                                                value={ejercicio.repeticiones}
                                                onChange={(e) => updateEjercicio(index, 'repeticiones', parseInt(e.target.value))}
                                                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors[`ejercicio_${index}_repeticiones`] ? 'border-red-300' : 'border-gray-300'
                                                    }`}
                                                placeholder="10"
                                            />
                                            {errors[`ejercicio_${index}_repeticiones`] && (
                                                <p className="text-red-600 text-xs mt-1">{errors[`ejercicio_${index}_repeticiones`]}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Peso (kg)
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.5"
                                                value={ejercicio.peso}
                                                onChange={(e) => updateEjercicio(index, 'peso', parseFloat(e.target.value))}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                placeholder="20"
                                            />
                                        </div>
                                    </div>

                                    <div className="mt-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Descripción
                                        </label>
                                        <textarea
                                            value={ejercicio.descripcion || ''}
                                            onChange={(e) => updateEjercicio(index, 'descripcion', e.target.value)}
                                            rows={2}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            placeholder="Instrucciones especiales, técnica, etc."
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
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
                            {rutinaCompleta ? 'Actualizar' : 'Guardar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}