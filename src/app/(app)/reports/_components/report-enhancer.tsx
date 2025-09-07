"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Wand2, Loader2, Clipboard } from "lucide-react";
import { initialSalesReport } from "@/lib/data";
import { enhanceSalesReportAction } from "../actions";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function ReportEnhancer() {
  const [report, setReport] = useState(initialSalesReport);
  const [enhancedReport, setEnhancedReport] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleEnhance = async () => {
    if (!report.trim()) {
      toast({
        title: "Error",
        description: "El informe de ventas no puede estar vacío.",
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    setEnhancedReport("");
    try {
      const result = await enhanceSalesReportAction(report);
      if (result.enhancedReport) {
        setEnhancedReport(result.enhancedReport);
        toast({
          title: "¡Éxito!",
          description: "El informe ha sido mejorado con IA.",
        });
      } else {
        throw new Error("La respuesta de la IA estaba vacía.");
      }
    } catch (error) {
      console.error(error);
      toast({
        title: "Error de IA",
        description: "No se pudo mejorar el informe. Inténtalo de nuevo.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
        title: "Copiado",
        description: "Informe copiado al portapapeles.",
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Mejora de Informes con IA</CardTitle>
        <CardDescription>
          Pega tu informe de ventas y la IA incluirá factores estacionales
          relevantes.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-2">
            <h3 className="font-semibold">Informe Original</h3>
            <Textarea
              value={report}
              onChange={(e) => setReport(e.target.value)}
              placeholder="Pega tu informe de ventas aquí..."
              className="h-96"
            />
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
                <h3 className="font-semibold">Informe Mejorado por IA</h3>
                {enhancedReport && (
                    <Button variant="ghost" size="sm" onClick={() => copyToClipboard(enhancedReport)}>
                        <Clipboard className="h-4 w-4 mr-2" />
                        Copiar
                    </Button>
                )}
            </div>
            <Card className="h-96 flex items-center justify-center">
              {isLoading ? (
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <span>Analizando y mejorando...</span>
                </div>
              ) : enhancedReport ? (
                 <ScrollArea className="h-full w-full rounded-md border p-4 bg-secondary/10">
                    <div className="text-sm whitespace-pre-wrap font-sans">{enhancedReport}</div>
                </ScrollArea>
              ) : (
                <div className="text-center text-muted-foreground">
                  <p>El informe mejorado por IA aparecerá aquí.</p>
                </div>
              )}
            </Card>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handleEnhance} disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Mejorando...
            </>
          ) : (
            <>
              <Wand2 className="mr-2 h-4 w-4" />
              Mejorar Informe
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
