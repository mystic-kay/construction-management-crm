'use client';

import { useState, useEffect } from 'react';
import { budgetApi } from '@/lib/api/budget';
import { costCodesApi, CostCode } from '@/lib/api/cost-codes';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

interface CreateBudgetItemModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  budgetId: number;
  onSuccess: () => void;
}

export function CreateBudgetItemModal({
  open,
  onOpenChange,
  budgetId,
  onSuccess,
}: CreateBudgetItemModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [costCodes, setCostCodes] = useState<CostCode[]>([]);
  const [loadingCostCodes, setLoadingCostCodes] = useState(false);

  const [formData, setFormData] = useState({
    cost_code: '',
    description: '',
    quantity: '',
    unit: 'EA',
    unit_cost: '',
    actual_cost: '',
    notes: '',
  });

  // Load cost codes when modal opens
  useEffect(() => {
    if (open) {
      loadCostCodes();
    }
  }, [open]);

  const loadCostCodes = async () => {
    setLoadingCostCodes(true);
    try {
      const data = await costCodesApi.list();
      setCostCodes(data.results || []);
    } catch (err) {
      console.error('Failed to load cost codes:', err);
    } finally {
      setLoadingCostCodes(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Calculate estimated cost
      const quantity = parseFloat(formData.quantity) || 0;
      const unitCost = parseFloat(formData.unit_cost) || 0;
      const estimatedCost = quantity * unitCost;

      await budgetApi.createItem({
        budget: budgetId,
        cost_code: formData.cost_code && formData.cost_code !== 'none' ? parseInt(formData.cost_code) : null,
        description: formData.description,
        quantity: formData.quantity,
        unit: formData.unit,
        unit_cost: formData.unit_cost,
        estimated_cost: estimatedCost.toFixed(2),
        actual_cost: formData.actual_cost || null,
        notes: formData.notes,
      });

      // Reset form
      setFormData({
        cost_code: '',
        description: '',
        quantity: '',
        unit: 'EA',
        unit_cost: '',
        actual_cost: '',
        notes: '',
      });

      onSuccess();
      onOpenChange(false);
    } catch (err: any) {
      console.error('Failed to create budget item:', err);
      setError(err.response?.data?.message || 'Failed to create budget item');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Add Budget Item</DialogTitle>
          <DialogDescription>
            Add a new line item to the project budget. Select a cost code and enter the budgeted amount.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
              </div>
            )}

            {/* Cost Code Selection */}
            <div className="space-y-2">
              <Label htmlFor="cost_code">
                Cost Code <span className="text-xs text-slate-500">(Optional)</span>
              </Label>
              {loadingCostCodes ? (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading cost codes...
                </div>
              ) : (
                <Select
                  value={formData.cost_code}
                  onValueChange={(value) =>
                    setFormData({ ...formData, cost_code: value })
                  }
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select a cost code (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No Cost Code</SelectItem>
                    {costCodes.map((code) => (
                      <SelectItem key={code.id} value={code.id.toString()}>
                        {code.code} - {code.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">
                Description <span className="text-red-500">*</span>
              </Label>
              <Input
                id="description"
                placeholder="e.g., Foundation Materials"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                required
                className="h-10"
              />
            </div>

            {/* Quantity and Unit */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="quantity">
                  Quantity <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="quantity"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({ ...formData, quantity: e.target.value })
                  }
                  required
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="unit">
                  Unit <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.unit}
                  onValueChange={(value) =>
                    setFormData({ ...formData, unit: value })
                  }
                >
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EA">Each (EA)</SelectItem>
                    <SelectItem value="LF">Linear Foot (LF)</SelectItem>
                    <SelectItem value="SF">Square Foot (SF)</SelectItem>
                    <SelectItem value="CY">Cubic Yard (CY)</SelectItem>
                    <SelectItem value="TON">Ton</SelectItem>
                    <SelectItem value="HR">Hour (HR)</SelectItem>
                    <SelectItem value="DAY">Day</SelectItem>
                    <SelectItem value="LS">Lump Sum (LS)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Unit Cost and Estimated Cost */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="unit_cost">
                  Unit Cost <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                    $
                  </span>
                  <Input
                    id="unit_cost"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.unit_cost}
                    onChange={(e) =>
                      setFormData({ ...formData, unit_cost: e.target.value })
                    }
                    required
                    className="h-10 pl-7"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="estimated_cost">Estimated Cost</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                    $
                  </span>
                  <Input
                    id="estimated_cost"
                    type="text"
                    value={
                      formData.quantity && formData.unit_cost
                        ? (parseFloat(formData.quantity) * parseFloat(formData.unit_cost)).toFixed(2)
                        : '0.00'
                    }
                    disabled
                    className="h-10 pl-7 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
              </div>
            </div>

            {/* Actual Cost */}
            <div className="space-y-2">
              <Label htmlFor="actual_cost">
                Actual Cost <span className="text-xs text-slate-500">(Optional)</span>
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                  $
                </span>
                <Input
                  id="actual_cost"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.actual_cost}
                  onChange={(e) =>
                    setFormData({ ...formData, actual_cost: e.target.value })
                  }
                  className="h-10 pl-7"
                />
              </div>
              <p className="text-xs text-slate-500">Leave empty if not yet spent</p>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <textarea
                id="notes"
                placeholder="Additional notes or details..."
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                className="w-full min-h-[80px] px-3 py-2 text-sm rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                'Add Budget Item'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
