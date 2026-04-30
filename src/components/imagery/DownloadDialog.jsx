import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { AlertTriangle, CheckCircle2, Download } from 'lucide-react';
import { toast } from 'sonner';

// ─── Helpers ────────────────────────────────────────────────────────────────

function buildDefaultDatasets(deliveryId, dataType) {
  return [`${deliveryId}-${dataType}`, 'create-new'];
}

// Simulate cost classification: alternate between cheap / executive based on id hash
function getCostInfo(feasibilityId) {
  const n = parseInt(feasibilityId.replace(/\D/g, ''), 10) || 0;
  if (n % 2 === 0) {
    return { cost: '$75', pct: '8%', requiresApproval: false };
  }
  return { cost: '$575', pct: '30%', requiresApproval: true };
}

function generateOrderId() {
  return `ORD-2025-${String(Math.floor(Math.random() * 900) + 100).padStart(3, '0')}`;
}

// ─── Step enum ──────────────────────────────────────────────────────────────
const STEPS = {
  SELECT_TYPE: 'SELECT_TYPE',    // choose Complete / Partial
  DATASET: 'DATASET',            // pick or create dataset
  QUERY: 'QUERY',                // partial only – enter SQL query
  CONFIRM: 'CONFIRM',            // approval pop-up
};

// ─── Main Component ──────────────────────────────────────────────────────────

export default function DownloadDialog({ feasibility, disabled, onOrderPlaced }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(STEPS.SELECT_TYPE);
  const [downloadType, setDownloadType] = useState(null); // 'complete' | 'partial'

  const defaultDatasets = buildDefaultDatasets(feasibility.deliveryId, feasibility.dataType);
  const [selectedDataset, setSelectedDataset] = useState(defaultDatasets[0]);
  const [customDatasetSuffix, setCustomDatasetSuffix] = useState('');
  const [partialQuery, setPartialQuery] = useState('');

  const costInfo = getCostInfo(feasibility.id);

  const reset = () => {
    setStep(STEPS.SELECT_TYPE);
    setDownloadType(null);
    setSelectedDataset(defaultDatasets[0]);
    setCustomDatasetSuffix('');
    setPartialQuery('');
  };

  const handleClose = () => {
    setOpen(false);
    setTimeout(reset, 300); // reset after close animation
  };

  const effectiveDataset =
    selectedDataset === 'create-new'
      ? `${feasibility.deliveryId}-${customDatasetSuffix || '...'}`
      : selectedDataset;

  // After type selection
  const handleTypeSelect = (type) => {
    setDownloadType(type);
    setStep(STEPS.DATASET);
  };

  // After dataset selection
  const handleDatasetNext = () => {
    if (selectedDataset === 'create-new' && !customDatasetSuffix.trim()) {
      toast.error('Please enter a name for the new dataset');
      return;
    }
    if (downloadType === 'partial') {
      setStep(STEPS.QUERY);
    } else {
      setStep(STEPS.CONFIRM);
    }
  };

  // After query entry
  const handleQueryNext = () => {
    if (!partialQuery.trim()) {
      toast.error('Please enter a query to define the partial download scope');
      return;
    }
    setStep(STEPS.CONFIRM);
  };

  // Final confirmation
  const handleConfirm = () => {
    const newOrder = {
      id: generateOrderId(),
      customerId: feasibility.customerId,
      customerName: feasibility.customerName,
      deliveryId: feasibility.deliveryId,
      feasibilityId: feasibility.id,
      placedOn: new Date().toISOString(),
      fulfilledOn: null,
      dataType: feasibility.dataType,
      vendor: feasibility.vendor,
      status: costInfo.requiresApproval ? 'waiting-for-approval' : 'order-placed',
      dataset: effectiveDataset,
      feederCoverage: null,
    };
    onOrderPlaced(newOrder);
    handleClose();
    toast.success(
      costInfo.requiresApproval
        ? 'Order submitted for executive approval.'
        : `Order placed successfully. Order ID: ${newOrder.id}`
    );
  };

  return (
    <>
      {/* Trigger buttons */}
      <div className="flex items-center gap-1.5">
        <Button
          size="sm"
          variant="outline"
          disabled={disabled}
          onClick={() => { reset(); handleTypeSelect('complete'); setOpen(true); }}
          className="text-xs border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
        >
          <Download className="w-3 h-3 mr-1" />
          Complete
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={disabled}
          onClick={() => { reset(); handleTypeSelect('partial'); setOpen(true); }}
          className="text-xs border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
        >
          <Download className="w-3 h-3 mr-1" />
          Partial
        </Button>
      </div>

      {/* Dialog */}
      <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
              {downloadType === 'complete' ? 'Complete Download' : 'Partial Download'} — {feasibility.id}
            </DialogTitle>
          </DialogHeader>

          {/* ── DATASET STEP ── */}
          {step === STEPS.DATASET && (
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Select Dataset
                </Label>
                <Select value={selectedDataset} onValueChange={setSelectedDataset}>
                  <SelectTrigger className="w-full text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={`${feasibility.deliveryId}-${feasibility.dataType}`}>
                      {feasibility.deliveryId}-{feasibility.dataType}
                    </SelectItem>
                    <SelectItem value="create-new">Create New</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {selectedDataset === 'create-new' && (
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    New Dataset Name
                  </Label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-500 shrink-0">{feasibility.deliveryId} –</span>
                    <Input
                      placeholder="e.g. Phase2-MS"
                      value={customDatasetSuffix}
                      onChange={(e) => setCustomDatasetSuffix(e.target.value)}
                      className="text-sm"
                    />
                  </div>
                </div>
              )}

              <DialogFooter className="pt-2">
                <Button variant="ghost" onClick={handleClose} className="text-sm">Cancel</Button>
                <Button onClick={handleDatasetNext} className="bg-indigo-700 hover:bg-indigo-800 text-white text-sm">
                  Next
                </Button>
              </DialogFooter>
            </div>
          )}

          {/* ── QUERY STEP (partial only) ── */}
          {step === STEPS.QUERY && (
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Partial Download Query
                </Label>
                <p className="text-xs text-slate-500">
                  Enter a SQL query to select the spans for&nbsp;
                  <strong>{feasibility.dataType}</strong> / <strong>{feasibility.vendor}</strong> download.
                </p>
                <div className="bg-slate-900 rounded-lg p-3">
                  <Textarea
                    value={partialQuery}
                    onChange={(e) => setPartialQuery(e.target.value)}
                    placeholder={`SELECT span_id FROM spans WHERE data_type = '${feasibility.dataType}' AND vendor = '${feasibility.vendor}'`}
                    className="bg-transparent border-none text-emerald-400 font-mono text-xs resize-none min-h-[80px] focus-visible:ring-0 p-0"
                  />
                </div>
              </div>

              <DialogFooter className="pt-2">
                <Button variant="ghost" onClick={() => setStep(STEPS.DATASET)} className="text-sm">Back</Button>
                <Button onClick={handleQueryNext} className="bg-indigo-700 hover:bg-indigo-800 text-white text-sm">
                  Next
                </Button>
              </DialogFooter>
            </div>
          )}

          {/* ── CONFIRM STEP ── */}
          {step === STEPS.CONFIRM && (
            <div className="space-y-4 py-2">
              {costInfo.requiresApproval ? (
                <ExecutiveApprovalPrompt
                  costInfo={costInfo}
                  feasibility={feasibility}
                  dataset={effectiveDataset}
                  onYes={handleConfirm}
                  onNo={handleClose}
                  onBack={() => setStep(downloadType === 'partial' ? STEPS.QUERY : STEPS.DATASET)}
                />
              ) : (
                <StandardApprovalPrompt
                  costInfo={costInfo}
                  feasibility={feasibility}
                  dataset={effectiveDataset}
                  onYes={handleConfirm}
                  onNo={handleClose}
                  onBack={() => setStep(downloadType === 'partial' ? STEPS.QUERY : STEPS.DATASET)}
                />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

// ─── Standard Cost Prompt ────────────────────────────────────────────────────

function StandardApprovalPrompt({ costInfo, feasibility, dataset, onYes, onNo, onBack }) {
  return (
    <>
      <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-blue-800">Order Cost Confirmation</p>
          <p className="text-sm text-blue-700 mt-1">
            This order will cost <strong>{costInfo.cost}</strong> ({costInfo.pct} of ARR).
          </p>
          <p className="text-xs text-blue-600 mt-2">
            Dataset: <span className="font-mono">{dataset}</span>&nbsp;&bull;&nbsp;
            {feasibility.dataType} via {feasibility.vendor}
          </p>
          <p className="text-sm text-blue-700 mt-3 font-medium">Are you sure you want to go ahead?</p>
        </div>
      </div>
      <DialogFooter>
        <Button variant="ghost" onClick={onBack} className="text-sm">Back</Button>
        <Button variant="outline" onClick={onNo} className="text-sm border-slate-200">No</Button>
        <Button onClick={onYes} className="bg-indigo-700 hover:bg-indigo-800 text-white text-sm">Yes, Place Order</Button>
      </DialogFooter>
    </>
  );
}

// ─── Executive Approval Prompt ───────────────────────────────────────────────

function ExecutiveApprovalPrompt({ costInfo, feasibility, dataset, onYes, onNo, onBack }) {
  return (
    <>
      <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
        <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-amber-800">Executive Approval Required</p>
          <p className="text-sm text-amber-700 mt-1">
            This order will cost <strong>{costInfo.cost}</strong> ({costInfo.pct} of ARR) and requires executive approval.
          </p>
          <p className="text-xs text-amber-600 mt-2">
            Dataset: <span className="font-mono">{dataset}</span>&nbsp;&bull;&nbsp;
            {feasibility.dataType} via {feasibility.vendor}
          </p>
          <p className="text-sm text-amber-700 mt-3 font-medium">
            Are you sure you want to go ahead with sending a notification to the executive for their approval?
          </p>
        </div>
      </div>
      <DialogFooter>
        <Button variant="ghost" onClick={onBack} className="text-sm">Back</Button>
        <Button variant="outline" onClick={onNo} className="text-sm border-slate-200">No</Button>
        <Button onClick={onYes} className="bg-amber-600 hover:bg-amber-700 text-white text-sm">Yes, Send for Approval</Button>
      </DialogFooter>
    </>
  );
}
