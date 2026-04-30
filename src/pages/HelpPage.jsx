import { Layout } from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Database, Info } from 'lucide-react';

export default function HelpPage() {
  const breadcrumbs = [
    { label: 'Dashboard', href: '/' },
    { label: 'Help' },
  ];

  return (
    <Layout breadcrumbs={breadcrumbs}>
      <div className="space-y-6 max-w-2xl">
        {/* Header */}
        <div>
          <h1
            className="text-2xl font-bold text-slate-900 tracking-tight"
            style={{ fontFamily: 'Manrope, sans-serif' }}
          >
            Help
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Reference documentation and system information for the Delivery Orchestration System.
          </p>
        </div>

        {/* Data Storage Info */}
        <Card className="bg-white border border-slate-100 rounded-xl shadow-sm p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
              <Database className="w-5 h-5 text-indigo-700" />
            </div>
            <div className="space-y-2">
              <h2
                className="text-base font-semibold text-slate-900"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                Imagery Feasibility Reports — Data Storage
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                All imagery feasibility reports are stored in the{' '}
                <code className="px-1.5 py-0.5 rounded bg-slate-100 text-indigo-700 font-mono text-xs font-semibold">
                  imagery_feasibility
                </code>{' '}
                table in the <strong>Snowflake</strong> database.
              </p>
              <div className="mt-3 bg-slate-50 border border-slate-200 rounded-lg p-4">
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">Table Reference</p>
                <code className="text-sm font-mono text-slate-800">
                  DATABASE.SCHEMA.<span className="text-indigo-700 font-bold">imagery_feasibility</span>
                </code>
              </div>
            </div>
          </div>
        </Card>

        {/* Additional info placeholder */}
        <Card className="bg-slate-50 border border-slate-100 rounded-xl p-5 flex items-start gap-3">
          <Info className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-slate-500">
            More documentation sections will be added here as the system evolves.
          </p>
        </Card>
      </div>
    </Layout>
  );
}
