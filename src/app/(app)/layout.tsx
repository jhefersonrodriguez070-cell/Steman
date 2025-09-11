
import AppHeader from "@/components/app-header";
import { CurrencyProvider } from "@/context/currency-context";
import { WorkshopProvider } from "@/context/workshop-context";
import { RepairsProvider } from "@/context/repairs-context";
import { ProductsProvider } from "@/context/products-context";
import { SettingsProvider } from "@/context/settings-context";
import { WorkflowProvider } from "@/context/workflow-context";
import { ToolsProvider } from "@/context/tools-context";
import { RecordingProvider } from "@/context/recording-context";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProductsProvider>
      <SettingsProvider>
        <WorkshopProvider>
          <CurrencyProvider>
            <RepairsProvider>
                <WorkflowProvider>
                    <ToolsProvider>
                      <RecordingProvider>
                        <div className="flex min-h-screen w-full flex-col bg-background">
                          <AppHeader />
                          <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
                            {children}
                          </main>
                        </div>
                      </RecordingProvider>
                    </ToolsProvider>
                </WorkflowProvider>
            </RepairsProvider>
          </CurrencyProvider>
        </WorkshopProvider>
      </SettingsProvider>
    </ProductsProvider>
  );
}
