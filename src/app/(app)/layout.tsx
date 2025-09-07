import AppHeader from "@/components/app-header";
import { CurrencyProvider } from "@/context/currency-context";
import { WorkshopProvider } from "@/context/workshop-context";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <WorkshopProvider>
      <CurrencyProvider>
        <div className="flex min-h-screen w-full flex-col bg-background">
          <AppHeader />
          <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
            {children}
          </main>
        </div>
      </CurrencyProvider>
    </WorkshopProvider>
  );
}
