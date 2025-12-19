import { QuotationForm } from "@/components/quotation/QuotationForm";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12 font-[family-name:var(--font-geist-sans)]">
      <header className="max-w-6xl mx-auto mb-10">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Home Services Quotation</h1>
        <p className="text-gray-500 mt-2">Flooring Vertical • Commercial Estimate Engine</p>
      </header>

      <main className="max-w-6xl mx-auto">
        <QuotationForm />
      </main>
    </div>
  );
}
