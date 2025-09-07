"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { salesData } from "@/lib/data";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import ReportEnhancer from "./_components/report-enhancer";
import ReportSummarizer from "./_components/report-summarizer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sparkles, Wand2 } from "lucide-react";

const chartConfig = {
  total: {
    label: "Ventas",
    color: "hsl(var(--primary))",
  },
};

export default function ReportsPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold">Informes de Ventas</h1>
        <p className="text-muted-foreground">
          Analiza el rendimiento y obtén ideas con IA.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Rendimiento Anual de Ventas</CardTitle>
          <CardDescription>
            Ventas totales por mes para el primer semestre.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-72 w-full">
            <ResponsiveContainer>
              <BarChart
                data={salesData}
                margin={{ top: 20, right: 20, left: 20, bottom: 5 }}
              >
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => `$${value / 1000}k`} />
                <Tooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Bar
                  dataKey="total"
                  fill="var(--color-total)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      <Tabs defaultValue="enhancer" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="enhancer">
            <Wand2 className="mr-2 h-4 w-4" />
            Mejorar Informe
          </TabsTrigger>
          <TabsTrigger value="summarizer">
            <Sparkles className="mr-2 h-4 w-4" />
            Resumir Informe
          </TabsTrigger>
        </TabsList>
        <TabsContent value="enhancer">
          <ReportEnhancer />
        </TabsContent>
        <TabsContent value="summarizer">
          <ReportSummarizer />
        </TabsContent>
      </Tabs>
    </div>
  );
}
