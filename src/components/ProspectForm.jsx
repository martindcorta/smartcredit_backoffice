import React, { useState, useEffect } from 'react';
import { UserPlus, X, Save, Loader2 } from 'lucide-react';
import { getPromotores } from '../services/api';

const ProspectForm = ({ isOpen, onClose, onSubmit, editData = null, isEditing = false }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    documento: '', // Mantener 'documento' en el formulario pero se mapea a 'dni' en la BD
    promotor_id: '', // ID del promotor seleccionado
    observaciones: ''
  });

  const [promotores, setPromotores] = useState([]);
  const [loadingPromotores, setLoadingPromotores] = useState(false);

  // Cargar promotores al abrir el modal
  useEffect(() => {
    if (isOpen) {
      loadPromotores();
    }
  }, [isOpen]);

  // Cargar datos de edición cuando se abra el modal
  useEffect(() => {
    if (isOpen && isEditing && editData) {
      setFormData({
        nombre: editData.nombre || '',
        apellido: editData.apellido || '',
        email: editData.email || '',
        telefono: editData.telefono || '',
        documento: editData.dni || '',
        promotor_id: editData.promotor_id || '',
        observaciones: editData.direccion || ''
      });
    } else if (isOpen && !isEditing) {
      // Resetear formulario para nuevo cliente
      setFormData({
        nombre: '',
        apellido: '',
        email: '',
        telefono: '',
        documento: '',
        promotor_id: '',
        observaciones: ''
      });
    }
  }, [isOpen, isEditing, editData]);

  const loadPromotores = async () => {
    try {
      setLoadingPromotores(true);
      const promotoresData = await getPromotores();
      setPromotores(promotoresData);
    } catch (error) {
      console.error('Error cargando promotores:', error);
    } finally {
      setLoadingPromotores(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({
      nombre: '',
      apellido: '',
      email: '',
      telefono: '',
      documento: '',
      promotor_id: '',
      observaciones: ''
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <UserPlus className="w-5 h-5 mr-2 text-primary-600" />
            {isEditing ? 'Editar Cliente' : 'Nuevo Cliente'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Información Personal */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Información Personal</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre *
                </label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Apellido *
                </label>
                <input
                  type="text"
                  name="apellido"
                  value={formData.apellido}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Teléfono *
                </label>
                <input
                  type="tel"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Documento de Identidad *
                </label>
                <input
                  type="text"
                  name="documento"
                  value={formData.documento}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Asignación de Promotor */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Asignación de Promotor</h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Promotor Asignado
                </label>
                {loadingPromotores ? (
                  <div className="flex items-center justify-center p-3 border border-gray-300 rounded-lg">
                    <Loader2 className="w-4 h-4 animate-spin text-gray-400 mr-2" />
                    <span className="text-sm text-gray-500">Cargando promotores...</span>
                  </div>
                ) : (
                  <select
                    name="promotor_id"
                    value={formData.promotor_id}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">Sin asignar</option>
                    {promotores.length > 0 ? (
                      promotores.map(promotor => (
                        <option key={promotor.id} value={promotor.id}>
                          {promotor.nombre} ({promotor.rol})
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>No hay promotores disponibles</option>
                    )}
                  </select>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Selecciona un promotor para asignar al cliente
                </p>
              </div>
            </div>
          </div>

          {/* Información Adicional */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Información Adicional</h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Dirección / Observaciones
                </label>
                <textarea
                  name="observaciones"
                  value={formData.observaciones}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Dirección del cliente o observaciones adicionales..."
                />
              </div>
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors duration-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors duration-200 flex items-center"
            >
              <Save className="w-4 h-4 mr-2" />
              {isEditing ? 'Actualizar Cliente' : 'Guardar Cliente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProspectForm;
