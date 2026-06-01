import React, { useState } from 'react';
import { useTransferStock } from '../hooks/useMovimientos';
import { useCamales } from '../hooks/useCamales';
import { TransferenciaDto } from '../../../api';

interface TransferenciaModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly itemId?: number;
  readonly itemName?: string;
}

export default function TransferenciaModal({ isOpen, onClose, itemId, itemName }: TransferenciaModalProps) {
  const [formData, setFormData] = useState<Partial<TransferenciaDto>>({
    fecha: new Date().toISOString().split('T')[0],
    itemId: itemId,
    cantidad: 0,
    origenCamalId: undefined,
    destinoCamalId: undefined,
  });

  const transferStock = useTransferStock();
  const { data: camalesData } = useCamales();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.itemId || !formData.fecha || !formData.cantidad) {
      alert('Por favor complete todos los campos requeridos');
      return;
    }

    if (formData.origenCamalId === formData.destinoCamalId) {
      alert('El camal origen y destino no pueden ser iguales');
      return;
    }

    try {
      await transferStock.mutateAsync(formData as TransferenciaDto);
      onClose();
      setFormData({
        fecha: new Date().toISOString().split('T')[0],
        itemId: itemId,
        cantidad: 0,
        origenCamalId: undefined,
        destinoCamalId: undefined,
      });
    } catch (error) {
      console.error('Error creating transfer:', error);
      alert('Error al crear la transferencia');
    }
  };

  if (!isOpen) return null;

  const origenLabel = formData.origenCamalId 
    ? camalesData?.data?.find(c => c.id === formData.origenCamalId)?.nombre 
    : 'Stock Central';
  
  const destinoLabel = formData.destinoCamalId 
    ? camalesData?.data?.find(c => c.id === formData.destinoCamalId)?.nombre 
    : 'Stock Central';

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white/90 backdrop-blur-md border border-white/30 rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Transferencia de Stock
          {itemName && <span className="text-sm text-gray-600 block">Item: {itemName}</span>}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="fecha-transfer" className="block text-sm font-medium text-gray-700 mb-1">
              Fecha *
            </label>
            <input
              id="fecha-transfer"
              type="date"
              value={formData.fecha}
              onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label htmlFor="cantidad-transfer" className="block text-sm font-medium text-gray-700 mb-1">
              Cantidad *
            </label>
            <input
              id="cantidad-transfer"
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
            <label htmlFor="origen" className="block text-sm font-medium text-gray-700 mb-1">
              Desde (Origen)
            </label>
            <select
              id="origen"
              value={formData.origenCamalId || ''}
              onChange={(e) => setFormData({ ...formData, origenCamalId: e.target.value ? Number(e.target.value) : undefined })}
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
            <label htmlFor="destino" className="block text-sm font-medium text-gray-700 mb-1">
              Hacia (Destino)
            </label>
            <select
              id="destino"
              value={formData.destinoCamalId || ''}
              onChange={(e) => setFormData({ ...formData, destinoCamalId: e.target.value ? Number(e.target.value) : undefined })}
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

          {/* Preview de la transferencia */}
          <div className="bg-blue-50/80 backdrop-blur-sm border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-800">
              <strong>Transferir:</strong> {formData.cantidad || 0} unidades<br/>
              <strong>De:</strong> {origenLabel}<br/>
              <strong>A:</strong> {destinoLabel}
            </p>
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
              disabled={transferStock.isPending}
              className="flex-1 px-4 py-2 bg-green-500/90 text-white rounded-lg hover:bg-green-600/90 disabled:opacity-50 transition-all duration-200 backdrop-blur-sm"
            >
              {transferStock.isPending ? 'Transfiriendo...' : 'Transferir'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
