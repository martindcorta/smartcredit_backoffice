import React, { useState, useEffect } from 'react';
import DataTable from './DataTable';
import FilterBar from './FilterBar';
import { DollarSign, TrendingUp, AlertTriangle, Calendar, Eye, Edit, RefreshCw } from 'lucide-react';
import { getCarteraCreditos } from '../services/api';

const PortfolioManagement = () => {
  const [filters, setFilters] = useState({
    sucursal: '',
    promotor: '',
    estado: '',
    producto: '',
    vencimiento: ''
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [carteraData, setCarteraData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Cargar datos de cartera
  useEffect(() => {
    const loadCarteraData = async () => {
      try {
        setLoading(true);
        const data = await getCarteraCreditos();
        setCarteraData(data);
      } catch (error) {
        console.error('Error cargando datos de cartera:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCarteraData();
  }, []);

  const filterOptions = [
    {
      key: 'promotor',
      placeholder: 'Promotor',
      value: filters.promotor,
      options: [
        { value: 'maria-garcia', label: 'María García' },
        { value: 'carlos-lopez', label: 'Carlos López' },
        { value: 'juan-perez', label: 'Juan Pérez' },
        { value: 'ana-martinez', label: 'Ana Martínez' }
      ]
    },
    {
      key: 'producto',
      placeholder: 'Propósito',
      value: filters.producto,
      options: [
        { value: 'personal', label: 'Personal' },
        { value: 'hipotecario', label: 'Hipotecario' },
        { value: 'automotriz', label: 'Automotriz' },
        { value: 'comercial', label: 'Comercial' },
        { value: 'educacion', label: 'Educación' },
        { value: 'salud', label: 'Salud' }
      ]
    },
    {
      key: 'estado',
      placeholder: 'Período',
      value: filters.estado,
      options: [
        { value: 'este-mes', label: 'Este Mes' },
        { value: 'mes-pasado', label: 'Mes Pasado' },
        { value: 'ultimos-3-meses', label: 'Últimos 3 Meses' },
        { value: 'ultimos-6-meses', label: 'Últimos 6 Meses' },
        { value: 'ultimo-ano', label: 'Último Año' }
      ]
    }
  ];

  const columns = [
    {
      key: 'cliente',
      header: 'Cliente',
      render: (value, row) => (
        <div>
          <div className="font-medium text-gray-900">{row.cliente}</div>
          <div className="text-sm text-gray-500">DNI: {row.dni}</div>
          <div className="text-sm text-gray-500">{row.email}</div>
        </div>
      )
    },
    {
      key: 'promotor',
      header: 'Promotor',
      render: (value) => (
        <span className="text-sm">{value || 'Sin asignar'}</span>
      )
    },
    {
      key: 'monto_solicitado',
      header: 'Monto Aprobado',
      render: (value) => <span className="font-semibold text-green-600">${value?.toLocaleString()}</span>
    },
    {
      key: 'proposito',
      header: 'Propósito',
      render: (value) => {
        const productColors = {
          'personal': 'bg-blue-100 text-blue-800',
          'hipotecario': 'bg-green-100 text-green-800',
          'automotriz': 'bg-purple-100 text-purple-800',
          'comercial': 'bg-orange-100 text-orange-800',
          'educacion': 'bg-indigo-100 text-indigo-800',
          'salud': 'bg-pink-100 text-pink-800'
        };
        return (
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${productColors[value?.toLowerCase()] || 'bg-gray-100 text-gray-800'}`}>
            {value || 'No especificado'}
          </span>
        );
      }
    },
    {
      key: 'plazo_deseado',
      header: 'Plazo',
      render: (value) => <span className="text-sm">{value} meses</span>
    },
    {
      key: 'fecha_aprobacion',
      header: 'Fecha Aprobación',
      render: (value) => {
        if (!value) return <span className="text-sm text-gray-500">No definido</span>;
        return <span className="text-sm">{new Date(value).toLocaleDateString('es-ES')}</span>;
      }
    },
    {
      key: 'empresa',
      header: 'Empresa',
      render: (value) => <span className="text-sm">{value || 'No especificada'}</span>
    },
    {
      key: 'ingresos_mensuales',
      header: 'Ingresos Mensuales',
      render: (value) => <span className="font-semibold">${value?.toLocaleString()}</span>
    }
  ];

  // Calcular estadísticas de cartera
  const carteraTotal = carteraData.reduce((sum, credito) => sum + parseFloat(credito.monto_solicitado || 0), 0);
  const creditosAprobados = carteraData.length;
  const aprobadosEsteMes = carteraData.filter(credito => {
    if (!credito.fecha_aprobacion) return false;
    const fechaAprobacion = new Date(credito.fecha_aprobacion);
    const hoy = new Date();
    const mesActual = hoy.getMonth();
    const añoActual = hoy.getFullYear();
    return fechaAprobacion.getMonth() === mesActual && fechaAprobacion.getFullYear() === añoActual;
  }).length;
  const promedioMonto = creditosAprobados > 0 ? carteraTotal / creditosAprobados : 0;

  const actions = [
    {
      label: 'Ver Detalles',
      onClick: (row) => console.log('Ver detalles del crédito:', row.id),
      variant: 'primary'
    },
    {
      label: 'Gestionar Pago',
      onClick: (row) => console.log('Gestionar pago del crédito:', row.id),
      variant: 'success'
    },
    {
      label: 'Contactar Cliente',
      onClick: (row) => console.log('Contactar cliente:', row.cliente),
      variant: 'primary'
    }
  ];

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
    console.log('Buscar:', term);
  };

  // Estadísticas de cartera
  const stats = [
    {
      title: 'Cartera Total Aprobada',
      value: `$${carteraTotal.toLocaleString()}`,
      change: '+5.2%',
      icon: DollarSign,
      color: 'blue'
    },
    {
      title: 'Créditos Aprobados',
      value: creditosAprobados.toString(),
      change: '+8',
      icon: TrendingUp,
      color: 'green'
    },
    {
      title: 'Aprobados Este Mes',
      value: aprobadosEsteMes.toString(),
      change: '+3',
      icon: Calendar,
      color: 'purple'
    },
    {
      title: 'Promedio por Crédito',
      value: `$${promedioMonto.toLocaleString()}`,
      change: '+2.1%',
      icon: AlertTriangle,
      color: 'yellow'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Estadísticas de Cartera */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-semibold text-gray-900 mt-1">{stat.value}</p>
                <p className={`text-sm mt-1 ${stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                  {stat.change} vs mes anterior
                </p>
              </div>
              <div className={`p-3 rounded-full ${
                stat.color === 'blue' ? 'bg-blue-500' :
                stat.color === 'green' ? 'bg-green-500' :
                stat.color === 'red' ? 'bg-red-500' :
                'bg-yellow-500'
              }`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <FilterBar
        filters={filterOptions}
        onFilterChange={handleFilterChange}
        onSearch={handleSearch}
      />

      {/* Tabla de Cartera */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900">Aplicaciones Aprobadas</h3>
            <p className="text-sm text-gray-600">Gestión de créditos aprobados y en cartera</p>
          </div>
          <div className="flex space-x-2">
            <button 
              onClick={() => window.location.reload()}
              className="btn-secondary flex items-center space-x-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Actualizar</span>
            </button>
          </div>
        </div>
        
        <DataTable
          columns={columns}
          data={carteraData}
          // actions={actions}
          loading={loading}
          onRowClick={(row) => console.log('Click en crédito:', row)}
        />
      </div>
    </div>
  );
};

export default PortfolioManagement;
