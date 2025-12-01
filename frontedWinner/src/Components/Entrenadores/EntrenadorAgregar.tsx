import React, { useState, useEffect } from 'react';
import { X, Save, User, Mail, Phone, Star } from 'lucide-react';
import { Entrenador } from '../../types';
import { useEntrenador } from '../../Hooks/UseEntrenador';

interface TrainerFormProps {
  entrenador?: Entrenador | null;
  onClose: () => void;
  onSave: () => void;
}

export function TrainerForm({ entrenador, onClose, onSave }: TrainerFormProps) {
  const { agregarEntrenador, actualizarEntrenador } = useEntrenador();
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    idEntrenador: 0,
    nombre: '',
    apellidos: '',
    email: '',
    telefono: '',
    estado: true as boolean,
    experiencia: '',
    especialidad: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (entrenador) {
      setFormData({
        idEntrenador: entrenador.idEntrenador ?? 0,
        nombre: entrenador.nombre,
        apellidos: entrenador.apellidos,
        email: entrenador.email,
        telefono: entrenador.telefono,
        estado: entrenador.estado,
        experiencia: entrenador.experiencia,
        especialidad: entrenador.especialidad
      });
    }
  }, [entrenador]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.nombre.trim()) newErrors.nombre = 'El nombre es requerido';
    if (!formData.apellidos.trim()) newErrors.apellidos = 'Los apellidos son requeridos';
    if (!formData.especialidad.trim()) newErrors.especialidad = 'La especialidad es requerida';
    if (!formData.email.trim()) newErrors.email = 'El email es requerido';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email inválido';
    if (!formData.telefono.trim()) newErrors.telefono = 'El teléfono es requerido';
    if (!formData.experiencia.trim()) newErrors.experiencia = 'La experiencia es requerida';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {

      if (entrenador) {
        // Actualizar entrenador existente
        const res = await actualizarEntrenador(formData);

        if (res && res.actualizado) {
          setMensaje("Entrenador actualizado correctamente");
          console.log('Entrenador actualizado con éxito');

          // Pequeño delay para asegurar que los datos se cargaron
          onSave();
          onClose();
        }
      } else {
        // Agregar nuevo entrenador
        const res = await agregarEntrenador({
          nombre: formData.nombre,
          apellidos: formData.apellidos,
          email: formData.email,
          telefono: formData.telefono,
          estado: formData.estado,
          experiencia: formData.experiencia,
          especialidad: formData.especialidad,
        });

        setMensaje("Entrenador agregado correctamente");
        console.log('Entrenador agregado con éxito');

        onSave();
        onClose();
      }
    } catch (error) {
      setMensaje(`Error al ${entrenador ? 'actualizar' : 'agregar'} entrenador`);
      console.error('Error:', error);
    }
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const specialties = [
    'Entrenamiento de Fuerza',
    'Cardio y HIIT',
    'Yoga y Pilates',
    'Crossfit',
    'Entrenamiento Funcional',
    'Rehabilitación',
    'Nutrición Deportiva',
    'Entrenamiento Personal'
  ];

  return (
    <div className="fixed inset-0 bg-[rgba(0,0,0,0.5)] flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {entrenador ? 'Editar Entrenador' : 'Nuevo Entrenador'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <User className="h-5 w-5 mr-2" />
              Información Personal
            </h3>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre Completo *
              </label>
              <input
                type="text"
                value={formData.nombre}
                onChange={(e) => {
                  const value = e.target.value;
                  // Solo letras (incluye espacios y acentos básicos)
                  if (/^[a-zA-ZÁÉÍÓÚáéíóúÑñ\s]*$/.test(value)) {
                    handleInputChange('nombre', value);
                  }
                }}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.nombre ? 'border-red-300' : 'border-gray-300'
                  }`}
                placeholder="Juan"
              />
              {errors.nombre && (
                <p className="text-red-600 text-sm mt-1">{errors.nombre}</p>
              )}
            </div>


            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Apellidos *
              </label>
              <input
                type="text"
                value={formData.apellidos}
                onChange={(e) => {
                  const value = e.target.value;
                  // Solo letras (incluye espacios y acentos básicos)
                  if (/^[a-zA-ZÁÉÍÓÚáéíóúÑñ\s]*$/.test(value)) {
                    handleInputChange('apellidos', value);
                  }
                }}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.apellidos ? 'border-red-300' : 'border-gray-300'
                  }`}
                placeholder="Pérez"
              />
              {errors.apellidos && (
                <p className="text-red-600 text-sm mt-1">{errors.apellidos}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Especialidad *
              </label>
              <select
                value={formData.especialidad}
                onChange={(e) => handleInputChange('especialidad', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.specialty ? 'border-red-300' : 'border-gray-300'
                  }`}
              >
                <option value="">Selecciona una especialidad</option>
                {specialties.map((specialty) => (
                  <option key={specialty} value={specialty}>
                    {specialty}
                  </option>
                ))}
              </select>
              {errors.especialidad && (
                <p className="text-red-600 text-sm mt-1">{errors.especialidad}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Experiencia *
              </label>
              <div className="relative">
                <Star className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={formData.experiencia}
                  onChange={(e) => handleInputChange('experiencia', e.target.value)}
                  className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.experiencia ? 'border-red-300' : 'border-gray-300'
                    }`}
                  placeholder="5 años"
                />
              </div>
              {errors.experiencia && (
                <p className="text-red-600 text-sm mt-1">{errors.experiencia}</p>
              )}
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <Mail className="h-5 w-5 mr-2" />
              Información de Contacto
            </h3>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email *
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.email ? 'border-red-300' : 'border-gray-300'
                    }`}
                  placeholder="entrenador@winnerfitgym.com"
                />
              </div>
              {errors.email && (
                <p className="text-red-600 text-sm mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Teléfono *
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="tel"
                  value={formData.telefono}
                  maxLength={9}
                  minLength={9}
                  onChange={(e) => {
                    let value = e.target.value;
                    // Forzar que siempre empiece con 9
                    if (!value.startsWith('9')) {
                      value = '9' + value.replace(/[^0-9]/g, '');
                    }

                    // Solo dígitos (permite vacío)
                    if (/^\d*$/.test(value)) {
                      handleInputChange('telefono', value);
                    }
                  }}
                  className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.telefono ? 'border-red-300' : 'border-gray-300'
                    }`}
                  placeholder="965874321"
                />
              </div>
              {errors.telefono && (
                <p className="text-red-600 text-sm mt-1">{errors.telefono}</p>
              )}
            </div>
          </div>

          {/* Status */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Estado</h3>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estado del Entrenador
              </label>
              <select
                value={formData.estado ? 'Activo' : 'Inactivo'}
                onChange={e => handleInputChange('estado', e.target.value === 'Activo')}
                className="cursor-pointer w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="cursor-pointer px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              {entrenador ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}