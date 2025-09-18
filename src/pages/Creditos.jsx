import React, { useState, useEffect } from 'react';
import CreditApplicationForm from '../components/CreditApplicationForm';
import CreditApplicationsTable from '../components/CreditApplicationsTable';
import ApprovalModal from '../components/ApprovalModal';
import PortfolioManagement from '../components/PortfolioManagement';
import CreditRenewal from '../components/CreditRenewal';
import ProspectForm from '../components/ProspectForm';
import ProspectsTable from '../components/ProspectsTable';
import AssignPromoterModal from '../components/AssignPromoterModal';
import CreditStatsOverview from '../components/CreditStatsOverview';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import { useAplicaciones } from '../hooks/useSupabaseData';
import { insertClient, getPromotores, getClientes, updateClient, deleteClient, insertAplicacion, updateAplicacion, approveAplicacion, rejectAplicacion, getCreditStats } from '../services/api';
import { FileText, CheckCircle, DollarSign, RefreshCw, Users, UserPlus, Loader2 } from 'lucide-react';

const Creditos = () => {
  const [activeTab, setActiveTab] = useState('solicitudes');
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showProspectForm, setShowProspectForm] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [selectedProspect, setSelectedProspect] = useState(null);
  const [editingProspect, setEditingProspect] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [refreshApplications, setRefreshApplications] = useState(0);
  const [editingApplication, setEditingApplication] = useState(null);
  const [isEditingApplication, setIsEditingApplication] = useState(false);
  const [creditStats, setCreditStats] = useState({
    totalClientes: 0,
    carteraTotal: 0,
    creditosActivos: 0,
    solicitudesPendientes: 0,
    enMora: 0,
    aprobadosEsteMes: 0,
    prospectos: 0,
    renovacionesPendientes: 0,
    tasaAprobacion: 0,
    tiempoPromedioAprobacion: 0,
    tasaMora: 0
  });
  const [loadingStats, setLoadingStats] = useState(true);
  
  // Obtener datos reales de aplicaciones
  const { aplicaciones, loading: aplicacionesLoading, error: aplicacionesError } = useAplicaciones(refreshApplications);

  // Datos de prospectos (clientes)
  const [prospects, setProspects] = useState([]);
  const [prospectsLoading, setProspectsLoading] = useState(true);

  // Cargar datos reales de clientes al montar el componente
  // Cargar estadísticas de créditos
  const loadCreditStats = async () => {
    try {
      setLoadingStats(true);
      const stats = await getCreditStats();
      setCreditStats(stats);
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    const loadProspects = async () => {
      try {
        setProspectsLoading(true);
        const clientesData = await getClientes();
        setProspects(clientesData);
        console.log('Clientes cargados:', clientesData);
      } catch (error) {
        console.error('Error cargando clientes:', error);
      } finally {
        setProspectsLoading(false);
      }
    };

    loadProspects();
    loadCreditStats();
  }, []);

  // Funciones para manejo de solicitudes de crédito
  const handleAddApplication = async (applicationData) => {
    try {
      if (isEditingApplication && editingApplication) {
        // Actualizar aplicación existente
        await updateAplicacion(editingApplication.id, applicationData);
        console.log('Aplicación actualizada:', editingApplication.id);
      } else {
        // Nueva aplicación (ya se insertó en el formulario)
        console.log('Nueva solicitud agregada:', applicationData);
      }
      
      // Forzar recarga de aplicaciones
      setRefreshApplications(prev => prev + 1);
    } catch (error) {
      console.error('Error procesando aplicación:', error);
      alert('Error al procesar la solicitud. Por favor, inténtalo de nuevo.');
    }
  };

  const handleEditApplication = (application) => {
    setEditingApplication(application);
    setIsEditingApplication(true);
    setShowApplicationForm(true);
  };

  const handleApproveApplication = async (application) => {
    try {
      console.log('Aprobando solicitud:', application.id);
      const result = await approveAplicacion(application.id);
      console.log('Resultado de aprobación:', result);
      
      // Pequeño delay para asegurar que la actualización se complete
      setTimeout(() => {
        setRefreshApplications(prev => prev + 1);
      }, 100);
      
      console.log('Solicitud aprobada exitosamente:', application.id);
    } catch (error) {
      console.error('Error aprobando solicitud:', error);
      alert('Error al aprobar la solicitud. Por favor, inténtalo de nuevo.');
    }
  };

  const handleRejectApplication = async (application) => {
    try {
      console.log('Rechazando solicitud:', application.id);
      const result = await rejectAplicacion(application.id);
      console.log('Resultado de rechazo:', result);
      
      // Pequeño delay para asegurar que la actualización se complete
      setTimeout(() => {
        setRefreshApplications(prev => prev + 1);
      }, 100);
      
      console.log('Solicitud rechazada exitosamente:', application.id);
    } catch (error) {
      console.error('Error rechazando solicitud:', error);
      alert('Error al rechazar la solicitud. Por favor, inténtalo de nuevo.');
    }
  };

  const handleViewApplication = (application) => {
    console.log('Ver solicitud:', application);
  };

  // Funciones para manejo de prospectos
  const handleAddProspect = async (prospectData) => {
    try {
      if (isEditing && editingProspect) {
        // Actualizar cliente existente
        const updatedClient = await updateClient(editingProspect.id, {
          nombre: prospectData.nombre,
          apellido: prospectData.apellido,
          dni: prospectData.documento,
          telefono: prospectData.telefono,
          email: prospectData.email,
          direccion: prospectData.observaciones || '',
          estado: editingProspect.estado, // Mantener el estado actual
          promotor_id: prospectData.promotor_id || null
        });

        if (updatedClient) {
          // Recargar todos los clientes desde la base de datos
          const clientesData = await getClientes();
          setProspects(clientesData);
          console.log('Cliente actualizado y datos recargados:', clientesData);
        }
      } else {
        // Crear nuevo cliente
        const newClient = {
          id: crypto.randomUUID(),
          nombre: prospectData.nombre,
          apellido: prospectData.apellido,
          dni: prospectData.documento,
          telefono: prospectData.telefono,
          email: prospectData.email,
          direccion: prospectData.observaciones || '',
          estado: 'Activo',
          compania: 2,
          fecha_creacion: new Date().toISOString(),
          promotor_id: prospectData.promotor_id || null
        };

        const insertedClient = await insertClient(newClient);
        
        if (insertedClient) {
          // Recargar todos los clientes desde la base de datos
          const clientesData = await getClientes();
          setProspects(clientesData);
          console.log('Cliente agregado y datos recargados:', clientesData);
        }
      }
      
    } catch (error) {
      console.error('Error procesando cliente:', error);
      alert(`Error al ${isEditing ? 'actualizar' : 'agregar'} el cliente. Por favor, inténtalo de nuevo.`);
    }
  };

  const handleAssignPromoter = (prospectId, promoterId) => {
    setProspects(prev => prev.map(prospect => 
      prospect.id === prospectId 
        ? { ...prospect, promotor: promoterId, estado: 'En evaluación' }
        : prospect
    ));
    console.log('Promotor asignado:', prospectId, promoterId);
  };

  const handleViewProspect = (prospect) => {
    console.log('Ver prospecto:', prospect);
  };

  const handleEditProspect = (prospect) => {
    setEditingProspect(prospect);
    setIsEditing(true);
    setShowProspectForm(true);
  };

  const handleDeleteProspect = (prospect) => {
    setSelectedProspect(prospect);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    try {
      if (selectedProspect) {
        await deleteClient(selectedProspect.id);
        
        // Recargar todos los clientes desde la base de datos
        const clientesData = await getClientes();
        setProspects(clientesData);
        console.log('Cliente eliminado y datos recargados:', clientesData);
        
        setShowDeleteModal(false);
        setSelectedProspect(null);
      }
    } catch (error) {
      console.error('Error eliminando cliente:', error);
      alert('Error al eliminar el cliente. Por favor, inténtalo de nuevo.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Tabs Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('solicitudes')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'solicitudes'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <CheckCircle className="w-4 h-4 inline mr-2" />
            Aprobar/Rechazar
          </button>
          <button
            onClick={() => setActiveTab('cartera')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'cartera'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <DollarSign className="w-4 h-4 inline mr-2" />
            Gestión de Cartera
          </button>
          <button
            onClick={() => setActiveTab('renovacion')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'renovacion'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <RefreshCw className="w-4 h-4 inline mr-2" />
            Renovación
          </button>
          <button
            onClick={() => setActiveTab('prospectos')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'prospectos'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Users className="w-4 h-4 inline mr-2" />
            Prospectos
          </button>
        </nav>
      </div>

      {/* Estadísticas Generales */}
      <CreditStatsOverview
        stats={creditStats}
      />

      {/* Tab Content */}
      {activeTab === 'solicitudes' ? (
        <>
          {/* Applications Section */}
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-medium text-gray-900">Aprobar/Rechazar Créditos</h2>
              <p className="text-sm text-gray-600">Revisa, aprueba o deniega solicitudes de crédito</p>
            </div>
            <button
              onClick={() => {
                setIsEditingApplication(false);
                setEditingApplication(null);
                setShowApplicationForm(true);
              }}
              className="btn-primary flex items-center space-x-2"
            >
              <FileText className="w-4 h-4" />
              <span>Nueva Solicitud</span>
            </button>
          </div>

          {aplicacionesLoading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
              <span className="ml-2 text-gray-600">Cargando solicitudes...</span>
            </div>
          ) : aplicacionesError ? (
            <div className="text-center text-red-600 py-8">
              <p>Error al cargar las solicitudes: {aplicacionesError}</p>
            </div>
          ) : (
            <CreditApplicationsTable
              applications={aplicaciones || []}
              onEdit={handleEditApplication}
              onApprove={handleApproveApplication}
              onReject={handleRejectApplication}
            />
          )}
        </>
      ) : activeTab === 'cartera' ? (
        <PortfolioManagement />
      ) : activeTab === 'renovacion' ? (
        <CreditRenewal />
      ) : activeTab === 'prospectos' ? (
        <>
          {/* Prospects Section */}
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-medium text-gray-900">Gestión de Prospectos</h2>
              <p className="text-sm text-gray-600">Administra los prospectos y asigna promotores</p>
            </div>
            <button
              onClick={() => {
                setIsEditing(false);
                setEditingProspect(null);
                setShowProspectForm(true);
              }}
              className="btn-primary flex items-center space-x-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>Nuevo Cliente</span>
            </button>
          </div>

          <ProspectsTable
            prospects={prospects}
            loading={prospectsLoading}
            onEdit={handleEditProspect}
            onDelete={handleDeleteProspect}
          />
        </>
      ) : null}

      {/* Modals */}
      <CreditApplicationForm
        isOpen={showApplicationForm}
        onClose={() => {
          setShowApplicationForm(false);
          setIsEditingApplication(false);
          setEditingApplication(null);
        }}
        onSubmit={handleAddApplication}
        editData={editingApplication}
        isEditing={isEditingApplication}
      />

      <ApprovalModal
        isOpen={showApprovalModal}
        onClose={() => {
          setShowApprovalModal(false);
          setSelectedApplication(null);
        }}
        application={selectedApplication}
        onApprove={handleApproveApplication}
        onReject={handleRejectApplication}
      />

      <ProspectForm
        isOpen={showProspectForm}
        onClose={() => {
          setShowProspectForm(false);
          setIsEditing(false);
          setEditingProspect(null);
        }}
        onSubmit={handleAddProspect}
        editData={editingProspect}
        isEditing={isEditing}
      />

      <AssignPromoterModal
        isOpen={showAssignModal}
        onClose={() => {
          setShowAssignModal(false);
          setSelectedProspect(null);
        }}
        prospect={selectedProspect}
        onAssign={handleAssignPromoter}
      />

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedProspect(null);
        }}
        onConfirm={handleConfirmDelete}
        itemName={selectedProspect ? `${selectedProspect.nombre} ${selectedProspect.apellido}` : ''}
        itemType="cliente"
      />
    </div>
  );
};

export default Creditos;
