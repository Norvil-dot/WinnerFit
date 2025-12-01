import React, { useState, useEffect } from 'react';
import { X, Save, User, Mail, Phone, Calendar, CreditCard } from 'lucide-react';
import { Socio } from '../../types';
import { useSocios } from '../../Hooks/useSocios';

interface SocioFormProps {
  socioup?: Socio | null;
  onClose: () => void;
  onSave: () => void;
}

export function SocioForm({ socioup, onClose, onSave }: SocioFormProps) {
  const { agregarSocio, actualizarSocio } = useSocios();
  const [mensaje, setMensaje] = useState<string | null>(null);

  // Helper para pasar español a inglés
  function normalizeDateString(dateStr: string): string {
    if (!dateStr) return '';
    const meses: { [key: string]: string } = {
      'ene': 'jan', 'feb': 'feb', 'mar': 'mar', 'abr': 'apr',
      'may': 'may', 'jun': 'jun', 'jul': 'jul', 'ago': 'aug',
      'sep': 'sep', 'oct': 'oct', 'nov': 'nov', 'dic': 'dec'
    };
    const regex = /^([a-zñ]{3}) (\d{1,2}), (\d{4})$/i;
    const match = regex.exec(dateStr.trim().toLowerCase());
    if (match) {
      const mes = meses[match[1]];
      if (mes) {
        return `${mes} ${match[2]}, ${match[3]}`;
      }
    }
    return dateStr;
  }

  // Helper para yyyy-MM-dd
  function toYYYYMMDD(dateStr: string): string {
    if (!dateStr) return '';
    const normalized = normalizeDateString(dateStr);
    const date = new Date(normalized);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  const [formData, setFormData] = useState({
    idSocio: 0,
    nombre: '',
    apellidos: '',
    email: '',
    telefono: '',
    fechaNac: '',
    idTipoMem: 1,
    fechaVen: '',
    estado: true as boolean,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (socioup) {
      console.log("🎯 Socio recibido para editar:", socioup);

      setFormData({
        idSocio: socioup.idSocio || 0,
        nombre: socioup.nombre,
        apellidos: socioup.apellidos,
        fechaNac: toYYYYMMDD(socioup.fechaNac || ''),
        email: socioup.email,
        telefono: socioup.telefono,
        idTipoMem: socioup.idTipoMem,
        fechaVen: toYYYYMMDD(socioup.fechaVen),
        estado: socioup.estado,
      });
    } else {
      // Default vencimiento: 1 año desde hoy
      const nextYear = new Date();
      nextYear.setFullYear(nextYear.getFullYear());
      setFormData(prev => ({
        ...prev,
        fechaVen: nextYear.toISOString().split('T')[0]
      }));
    }
  }, [socioup]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.nombre.trim()) newErrors.nombre = 'El nombre es requerido';
    if (!formData.apellidos.trim()) newErrors.apellidos = 'El apellido es requerido';
    if (!formData.email.trim()) newErrors.email = 'El email es requerido';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email inválido';
    if (!formData.telefono.trim()) newErrors.telefono = 'El teléfono es requerido';
    if (!formData.fechaNac) newErrors.fechaNac = 'La fecha de nacimiento es requerida';
    if (!formData.fechaVen) newErrors.fechaVen = 'La fecha de vencimiento es requerida';
    if (formData.fechaVen && new Date(formData.fechaVen) <= new Date()) {
      newErrors.fechaVen = 'La fecha de vencimiento debe ser futura';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (socioup) {
        const res = await actualizarSocio(formData);
        console.log("Socio actualizado con éxito");
        setMensaje("Socio actualizado correctamente");
        if (res.actualizado) {
          onSave();
          onClose();
        }
      } else {
        await agregarSocio({
          nombre: formData.nombre,
          apellidos: formData.apellidos,
          fechaNac: formData.fechaNac,
          email: formData.email,
          telefono: formData.telefono,
          estado: formData.estado,
          idTipoMem: formData.idTipoMem,
          fechaVen: formData.fechaVen,
        });

        console.log("Socio agregado con éxito");
        setMensaje("Socio agregado correctamente");
        onSave();
        onClose();
      }
    } catch (error) {
      setMensaje(`Error al ${socioup ? 'actualizar' : 'agregar'} socio`);
      console.error('Error:', error);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <div className="fixed inset-0 bg-[rgba(0,0,0,0.5)] flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {socioup ? 'Editar Socio' : 'Nuevo Socio'}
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
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <User className="h-5 w-5 mr-2" />
              Información Personal
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre *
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
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fecha de Nacimiento *
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="date"
                  value={formData.fechaNac}
                  onChange={(e) => handleInputChange('fechaNac', e.target.value)}
                  className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.fechaNac ? 'border-red-300' : 'border-gray-300'
                    }`}
                />
              </div>
              {errors.fechaNac && (
                <p className="text-red-600 text-sm mt-1">{errors.fechaNac}</p>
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
                  placeholder="juan@email.com"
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
                  minLength={9}
                  maxLength={9}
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
                  placeholder="9XX XXX XXX"
                />
              </div>
              {errors.telefono && (
                <p className="text-red-600 text-sm mt-1">{errors.telefono}</p>
              )}
            </div>
          </div>
          {/* Membership Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <CreditCard className="h-5 w-5 mr-2" />
              Membresía
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Membresía
                </label>
                <select
                  value={formData.idTipoMem}
                  onChange={(e) => handleInputChange('idTipoMem', e.target.value)}
                  className="cursor-pointer w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value={1}>Básica</option>
                  <option value={2}>Premium</option>
                  <option value={3}>VIP</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fecha de Vencimiento *
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="date"
                    value={formData.fechaVen}
                    onChange={(e) => handleInputChange('fechaVen', e.target.value)}
                    className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.fechaVen ? 'border-red-300' : 'border-gray-300'
                      }`}
                  />
                </div>
                {errors.fechaVen && (
                  <p className="text-red-600 text-sm mt-1">{errors.fechaVen}</p>
                )}
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Estado</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estado del Socio
              </label>
              <select
                value={formData.estado ? 'Activo' : 'Inactivo'}
                onChange={(e) => handleInputChange('estado', e.target.value === 'Activo')}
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
              className="cursor-pointer px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="cursor-pointer px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              {socioup ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}