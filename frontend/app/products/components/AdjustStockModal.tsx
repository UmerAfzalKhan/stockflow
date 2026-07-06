'use client';

import { useState } from 'react';
import type { Product } from '@/api-client/types';
import { Modal } from '@/components/Modal';
import { productsApi } from '@/api-client/products';

interface AdjustStockModalProps {
  product: Product | null;
  onClose: () => void;
  onAdjusted: () => void;
}

export function AdjustStockModal({ product, onClose, onAdjusted }: AdjustStockModalProps) {
  const [delta, setDelta] = useState<number>(1);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ delta?: string; reason?: string }>({});
  const [isLoading, setIsLoading] = useState(false);

  if (!product) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setIsLoading(true);

    try {
      await productsApi.adjustStock(product.id, { delta, reason });
      onAdjusted();
      onClose();
      setDelta(1);
      setReason('');
    } catch (err: any) {
      const data = err.response?.data;
      
      if (data?.error?.code === 'INSUFFICIENT_STOCK') {
        setError('Stock cannot go below zero');
      } else if (data?.error?.fields) {
        setFieldErrors(data.error.fields);
      } else {
        setError(data?.error?.message || 'Something went wrong');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={product !== null} onClose={onClose} title={`Adjust stock — ${product.name}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-slate-600">
          Current stock: <span className="font-medium text-slate-900">{product.stock}</span>
        </p>

        <div>
          <label htmlFor="delta" className="block text-sm font-medium text-slate-700">
            Delta
          </label>
          <input
            id="delta"
            type="number"
            value={delta}
            onChange={(e) => setDelta(Number(e.target.value))}
            className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            required
          />
          <p className="mt-1 text-xs text-slate-500">Positive to add, negative to remove</p>
          {fieldErrors.delta && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.delta}</p>
          )}
        </div>

        <div>
          <label htmlFor="reason" className="block text-sm font-medium text-slate-700">
            Reason
          </label>
          <input
            id="reason"
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="Why are you adjusting stock?"
            required
            minLength={3}
            maxLength={200}
          />
          {fieldErrors.reason && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.reason}</p>
          )}
        </div>

        {error && (
          <div className="rounded-md bg-red-50 p-3">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <div className="flex justify-end space-x-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Adjusting...' : 'Adjust Stock'}
          </button>
        </div>
      </form>
    </Modal>
  );
}