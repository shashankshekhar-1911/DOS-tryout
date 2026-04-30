import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { getFeasibilities, getImageryOrders, formatTimestamp } from '@/data/mockData';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ImageIcon, ShoppingCart } from 'lucide-react';
import DownloadDialog from '@/components/imagery/DownloadDialog';
import ExportFeasibilityReport from '@/components/imagery/ExportFeasibilityReport';

const ORDER_STATUS_LABELS = {
  'waiting-for-approval': 'Waiting for Approval',
  'order-placed': 'Order Placed',
  'rejected': 'Rejected',
  'download-in-progress': 'Download In-Progress',
  'gis-processing': 'GIS Processing In-Progress',
  'ingestion-completed': 'Ingestion Completed',
};

const ORDER_STATUS_COLORS = {
  'waiting-for-approval': 'bg-amber-50 text-amber-700 border-amber-200',
  'order-placed': 'bg-blue-50 text-blue-700 border-blue-200',
  'rejected': 'bg-red-50 text-red-700 border-red-200',
  'download-in-progress': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'gis-processing': 'bg-purple-50 text-purple-700 border-purple-200',
  'ingestion-completed': 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

function FeasibilityStatusBadge({ status }) {
  const isCompleted = status === 'completed';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
      isCompleted
        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
        : 'bg-blue-50 text-blue-700 border-blue-200'
    }`}>
      {isCompleted ? 'Completed' : 'In-Progress'}
    </span>
  );
}

function OrderStatusBadge({ status }) {
  const colorClass = ORDER_STATUS_COLORS[status] || 'bg-slate-50 text-slate-600 border-slate-200';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${colorClass}`}>
      {ORDER_STATUS_LABELS[status] || status}
    </span>
  );
}

export default function ImageryDashboard({ initialTab = 'feasibilities' }) {
  const feasibilities = getFeasibilities();
  const [orders, setOrders] = useState(getImageryOrders());
  const [activeTab, setActiveTab] = useState(initialTab);

  const handleOrderPlaced = (newOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
    setActiveTab('orders');
  };

  const breadcrumbs = [
    { label: 'Dashboard', href: '/' },
    { label: 'Imagery Dashboard' },
  ];

  return (
    <Layout breadcrumbs={breadcrumbs}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1
            className="text-2xl font-bold text-slate-900 tracking-tight"
            style={{ fontFamily: 'Manrope, sans-serif' }}
          >
            Imagery Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track imagery feasibility checks and procurement orders across all deliveries.
          </p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-slate-100 rounded-lg p-1">
            <TabsTrigger value="feasibilities" className="flex items-center gap-2 rounded-md text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-indigo-700 data-[state=active]:shadow-sm">
              <ImageIcon className="w-4 h-4" />
              Imagery Feasibilities
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center gap-2 rounded-md text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-indigo-700 data-[state=active]:shadow-sm">
              <ShoppingCart className="w-4 h-4" />
              Imagery Orders
            </TabsTrigger>
          </TabsList>

          {/* ── Feasibilities Tab ── */}
          <TabsContent value="feasibilities" className="mt-4">
            <Card className="bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm" aria-label="Imagery Feasibilities">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50">
                      {[
                        'Feasibility Request ID',
                        'Customer Name',
                        'Delivery ID',
                        'Feasibility Initiated On',
                        'Feasibility Completed On',
                        'Data Type',
                        'Vendor',
                        'Status',
                        'Feasibility Report',
                        'Download',
                      ].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {feasibilities.map((row) => {
                      const isCompleted = row.status === 'completed';
                      return (
                        <tr key={row.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-4 py-3 font-mono text-xs text-indigo-700 font-semibold whitespace-nowrap">{row.id}</td>
                          <td className="px-4 py-3 text-slate-800 font-medium whitespace-nowrap">{row.customerName}</td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-600 whitespace-nowrap">{row.deliveryId}</td>
                          <td className="px-4 py-3 text-slate-600 whitespace-nowrap text-xs">{formatTimestamp(row.initiatedOn)}</td>
                          <td className="px-4 py-3 text-slate-600 whitespace-nowrap text-xs">{row.completedOn ? formatTimestamp(row.completedOn) : <span className="text-slate-300">—</span>}</td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-semibold">{row.dataType}</span>
                          </td>
                          <td className="px-4 py-3 text-slate-700 text-xs whitespace-nowrap">{row.vendor}</td>
                          <td className="px-4 py-3"><FeasibilityStatusBadge status={row.status} /></td>
                          {/* Feasibility Report – Export */}
                          <td className="px-4 py-3">
                            <ExportFeasibilityReport feasibility={row} disabled={!isCompleted} />
                          </td>
                          {/* Download – Complete / Partial */}
                          <td className="px-4 py-3">
                            <DownloadDialog feasibility={row} disabled={!isCompleted} onOrderPlaced={handleOrderPlaced} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>

          {/* ── Orders Tab ── */}
          <TabsContent value="orders" className="mt-4">
            <Card className="bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm" aria-label="Imagery Orders">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50">
                      {[
                        'Order ID',
                        'Customer Name',
                        'Delivery ID',
                        'Feasibility Request ID',
                        'Order Placed On',
                        'Order Fulfilled On',
                        'Data Type',
                        'Vendor',
                        'Order Fulfilment Status',
                        'Dataset',
                        'Feeder Coverage',
                      ].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {orders.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-4 py-3 font-mono text-xs text-indigo-700 font-semibold whitespace-nowrap">{row.id}</td>
                        <td className="px-4 py-3 text-slate-800 font-medium whitespace-nowrap">{row.customerName}</td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600 whitespace-nowrap">{row.deliveryId}</td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600 whitespace-nowrap">{row.feasibilityId}</td>
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap text-xs">{formatTimestamp(row.placedOn)}</td>
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap text-xs">{row.fulfilledOn ? formatTimestamp(row.fulfilledOn) : <span className="text-slate-300">—</span>}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-semibold">{row.dataType}</span>
                        </td>
                        <td className="px-4 py-3 text-slate-700 text-xs whitespace-nowrap">{row.vendor}</td>
                        <td className="px-4 py-3"><OrderStatusBadge status={row.status} /></td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600 whitespace-nowrap">{row.dataset}</td>
                        <td className="px-4 py-3 text-center">
                          {row.status === 'ingestion-completed' && row.feederCoverage != null ? (
                            <span className="text-sm font-semibold text-emerald-700">{row.feederCoverage}%</span>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
