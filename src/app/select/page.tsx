import { Suspense } from "react";
import { ProductConfigurator } from "@/components/configurator/ProductConfigurator";

function ConfiguratorFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="animate-pulse space-y-6">
        <div className="h-10 w-64 rounded-xl bg-slate-200" />
        <div className="grid grid-cols-6 gap-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-12 rounded-xl bg-slate-200" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 h-96 rounded-2xl bg-slate-200" />
          <div className="lg:col-span-4 h-96 rounded-2xl bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

export default function SelectPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] bg-architectural-grid-light">
      <Suspense fallback={<ConfiguratorFallback />}>
        <ProductConfigurator />
      </Suspense>
    </div>
  );
}
