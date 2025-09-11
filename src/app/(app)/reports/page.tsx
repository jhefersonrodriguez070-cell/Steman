
"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sparkles, Wand2, BarChart, CalendarDays, TrendingUp } from "lucide-react";
import ReportEnhancer from "./_components/report-enhancer";
import ReportSummarizer from "./_components/report-summarizer";
import MonthlyIncomeChart from "./_components/monthly-income-chart";
import TopSellingProducts from "./_components/top-selling-products";
import DailyIncomeCalendar from "./_components/daily-income-calendar";

export default function ReportsPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold">Informes</h1>
        <p className="text-muted-foreground">
          Analiza el rendimiento y obtén ideas con IA.
        </p>
      </div>

      <Tabs defaultValue="performance" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
          <TabsTrigger value="performance">
            <BarChart className="mr-2 h-4 w-4" />
            Rendimiento
          </TabsTrigger>
          <TabsTrigger value="top-selling">
            <TrendingUp className="mr-2 h-4 w-4" />
            Top Ventas
          </TabsTrigger>
          <TabsTrigger value="calendar">
            <CalendarDays className="mr-2 h-4 w-4" />
            Calendario
          </TabsTrigger>
          <TabsTrigger value="ai-tools">
            <Sparkles className="mr-2 h-4 w-4" />
            Herramientas IA
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="performance">
          <div className="mt-4">
            <MonthlyIncomeChart />
          </div>
        </TabsContent>

        <TabsContent value="top-selling">
           <div className="mt-4">
            <TopSellingProducts />
          </div>
        </TabsContent>
        
        <TabsContent value="calendar">
           <div className="mt-4">
            <DailyIncomeCalendar />
          </div>
        </TabsContent>

        <TabsContent value="ai-tools">
           <div className="mt-4 grid gap-8">
            <ReportEnhancer />
            <ReportSummarizer />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
