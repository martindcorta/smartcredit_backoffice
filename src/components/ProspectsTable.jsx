import React from 'react';
import DataTable from './DataTable';
import { UserCheck, UserX, Edit, Eye } from 'lucide-react';

const ProspectsTable = ({ prospects, loading = false, onEdit, onDelete }) => {
  const columns = [
    {
      key: 'cliente',
      header: 'Cliente',
      render: (value, row) => (
        <div>
          <div className="font-medium text-gray-900">{row.nombre} {row.apellido}</div>
          <div className="text-sm text-gray-500">DNI: {row.dni}</div>
          <div className="text-sm text-gray-500">{row.email}</div>
        </div>
      )
    },
    {
      key: 'telefono',
      header: 'Teléfono',
      render: (value) => <span className="text-sm">{value}</span>
    },
    {
      key: 'direccion',
      header: 'Dirección',
      render: (value) => (
        <span className="text-sm text-gray-600 max-w-xs truncate" title={value}>
          {value}
        </span>
      )
    },
    {
      key: 'promotor',
      header: 'Promotor',
      render: (value) => (
        <div className="flex items-center">
          {value ? (
            <>
              <UserCheck className="w-4 h-4 text-green-500 mr-2" />
              <span className="text-sm text-gray-900">{value}</span>
            </>
          ) : (
            <>
              <UserX className="w-4 h-4 text-red-500 mr-2" />
              <span className="text-sm text-gray-500">Sin asignar</span>
            </>
          )}
        </div>
      )
    },
    {
      key: 'estado',
      header: 'Estado',
      render: (value) => {
        const statusColors = {
          'activo': 'bg-green-100 text-green-800',
          'inactivo': 'bg-red-100 text-red-800',
          'pendiente': 'bg-yellow-100 text-yellow-800'
        };
        return (
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[value] || 'bg-gray-100 text-gray-800'}`}>
            {value}
          </span>
        );
      }
    },
    {
      key: 'fecha_creacion',
      header: 'Fecha Registro',
      render: (value) => (
        <span className="text-sm text-gray-600">
          {new Date(value).toLocaleDateString('es-ES')}
        </span>
      )
    }
  ];

  const actions = [
    {
      label: 'Editar',
      onClick: (row) => onEdit && onEdit(row),
      variant: 'primary'
    },
    {
      label: 'Eliminar',
      onClick: (row) => onDelete && onDelete(row),
      variant: 'danger'
    }
  ];

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium text-gray-900">Prospectos</h3>
        <div className="text-sm text-gray-500">
          Total: {prospects.length} prospectos
        </div>
      </div>
      
      <DataTable
        columns={columns}
        data={prospects}
        loading={loading}
        actions={actions}
      />
    </div>
  );
};

export default ProspectsTable;
