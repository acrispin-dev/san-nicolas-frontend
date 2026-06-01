import React, { useState } from 'react';
import { useCreateMovimiento } from '../hooks/useMovimientos';
import { useCamales } from '../hooks/useCamales';
import { CreateMovimientoDto } from '../../../api';

interface MovimientoModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly itemId?: number;
  readonly itemName?: string;
}

export default function MovimientoModal({ isOpen, onClose, itemId, itemName }: MovimientoModalProps) {
  const [formData, setFormData] = useState<Partial<CreateMovimientoDto>>({
    fecha: new Date().toISOString().split('T')[0],
    tipo: 'ENTRADA',
    cantidad: 0,
    referencia: '',
    itemId: itemId,
    camalId: undefined,
  });

  const createMovimiento = useCreateMovimiento();
  const { data: camalesData } = useCamales();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.itemId || !formData.fecha || !formData.tipo || !formData.cantidad) {
      alert('Por favor complete todos los campos requeridos');
      return;
    }

    try {
      await createMovimiento.mutateAsync(formData as CreateMovimientoDto);
      onClose();
      setFormData({
        fecha: new Date().toISOString().split('T')[0],
        tipo: 'ENTRADA',
        cantidad: 0,
        referencia: '',
        itemId: itemId,
        camalId: undefined,
      });
    } catch (error) {
      console.error('Error creating movement:', error);
      alert('Error al crear el movimiento');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white/90 backdrop-blur-md border border-white/30 rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Nuevo Movimiento
          {itemName && <span className="text-sm text-gray-600 block">Item: {itemName}</span>}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="fecha" className="block text-sm font-medium text-gray-700 mb-1">
              Fecha *
            </label>
            <input
              id="fecha"
              type="date"
              value={formData.fecha}
              onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label htmlFor="tipo" className="block text-sm font-medium text-gray-700 mb-1">
              Tipo *
            </label>
            <select
              id="tipo"
              value={formData.tipo}
              onChange={(e) => setFormData({ ...formData, tipo: e.target.value as 'ENTRADA' | 'SALIDA' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="ENTRADA">ENTRADA</option>
              <option value="SALIDA">SALIDA</option>
            </select>
          </div>

          <div>
            <label htmlFor="cantidad" className="block text-sm font-medium text-gray-700 mb-1">
              Cantidad *
            </label>
            <input
              id="cantidad"
              type="number"
              value={formData.cantidad}
              onChange={(e) => setFormData({ ...formData, cantidad: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="0"
              step="0.01"
              required
            />
          </div>

          <div>
            <label htmlFor="camal" className="block text-sm font-medium text-gray-700 mb-1">
              Camal (opcional)
            </label>
            <select
              id="camal"
              value={formData.camalId || ''}
              onChange={(e) => setFormData({ ...formData, camalId: e.target.value ? Number(e.target.value) : undefined })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Stock Central</option>
              {camalesData?.data?.map((camal) => (
                <option key={camal.id} value={camal.id}>
                  {camal.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="referencia" className="block text-sm font-medium text-gray-700 mb-1">
              Referencia (opcional)
            </label>
            <input
              id="referencia"
              type="text"
              value={formData.referencia}
              onChange={(e) => setFormData({ ...formData, referencia: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Descripción del movimiento"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-600 bg-gray-100/80 backdrop-blur-sm border border-gray-300 rounded-lg hover:bg-gray-200/80 transition-all duration-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={createMovimiento.isPending}
              className="flex-1 px-4 py-2 bg-blue-500/90 text-white rounded-lg hover:bg-blue-600/90 disabled:opacity-50 transition-all duration-200 backdrop-blur-sm"
            >
              {createMovimiento.isPending ? 'Creando...' : 'Crear Movimiento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
