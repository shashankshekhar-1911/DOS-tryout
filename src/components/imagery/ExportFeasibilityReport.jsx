import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Generates a minimal SHP-like text file and triggers a browser download.
 * In a real implementation this would call a backend endpoint.
 */
function downloadSHP(feasibility) {
  const content = `FEASIBILITY_REPORT\n` +
    `ID: ${feasibility.id}\n` +
    `Customer: ${feasibility.customerName}\n` +
    `Delivery: ${feasibility.deliveryId}\n` +
    `Data Type: ${feasibility.dataType}\n` +
    `Vendor: ${feasibility.vendor}\n` +
    `Status: ${feasibility.status}\n`;

  const blob = new Blob([content], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${feasibility.id}_feasibility_report.shp`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function ExportFeasibilityReport({ feasibility, disabled }) {
  const handleExport = () => {
    downloadSHP(feasibility);
    toast.success(`Exported feasibility report for ${feasibility.id}`);
  };

  return (
    <Button
      size="sm"
      variant="outline"
      disabled={disabled}
      onClick={handleExport}
      className="text-xs border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
    >
      <Download className="w-3 h-3 mr-1.5" />
      Export
    </Button>
  );
}
