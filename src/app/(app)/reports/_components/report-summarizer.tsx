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
import { Sparkles, Loader2, Clipboard } from "lucide-react";
import { initialSalesReport } from "@/lib/data";
import { summarizeSalesReportAction } from "../actions";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function ReportSummarizer() {
  const [report, setReport] = useState(initialSalesReport);
  const [summary, setSummary] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSummarize = async () => {
    if (!report.trim()) {
      toast({
        title: "Error",
        description: "El informe de ventas no puede estar vacío.",
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    setSummary("");
    try {
      const result = await summarizeSalesReportAction(report);
      if (result.summary) {
        setSummary(result.summary);
        toast({
          title: "¡Éxito!",
          description: "El informe ha sido resumido con IA.",
        });
      } else {
        throw new Error("La respuesta de la IA estaba vacía.");
      }
    } catch (error) {
      console.error(error);
      toast({
        title: "Error de IA",
        description: "No se pudo resumir el informe. Inténtalo de nuevo.",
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
      description: "Resumen copiado al portapapeles.",
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resumen de Informes con IA</CardTitle>
        <CardDescription>
          Pega tu informe de ventas y la IA generará un resumen conciso con los
          puntos clave.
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
              <h3 className="font-semibold">Resumen por IA</h3>
              {summary && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(summary)}
                >
                  <Clipboard className="h-4 w-4 mr-2" />
                  Copiar
                </Button>
              )}
            </div>
            <Card className="h-96 flex items-center justify-center">
              {isLoading ? (
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <span>Analizando y resumiendo...</span>
                </div>
              ) : summary ? (
                <ScrollArea className="h-full w-full rounded-md border p-4 bg-secondary/10">
                  <div className="text-sm whitespace-pre-wrap font-sans">
                    {summary}
                  </div>
                </ScrollArea>
              ) : (
                <div className="text-center text-muted-foreground">
                  <p>El resumen del informe aparecerá aquí.</p>
                </div>
              )}
            </Card>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handleSummarize} disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Resumiendo...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              Generar Resumen
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
