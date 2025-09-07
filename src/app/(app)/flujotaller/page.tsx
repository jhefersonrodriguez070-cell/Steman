"use client";
import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Wand2 } from "lucide-react";

export default function FlujoDeTrabajoPage() {
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resultText, setResultText] = useState("");

  const handleGenerate = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setResultText(`Este es un resultado de flujo de trabajo generado por IA para la entrada: "${inputText}"`);
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold">Flujo de trabajo con IA</h1>
        <p className="text-muted-foreground">
          Genera flujos de trabajo y procesos para tu taller de reparación de celulares usando IA.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Generador de Flujo de Trabajo</CardTitle>
          <CardDescription>
            Describe el proceso que necesitas y la IA creará un flujo de trabajo detallado para ti.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Ej: 'Crear un proceso para el diagnóstico de un celular que no enciende, desde la recepción hasta el presupuesto...'"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="h-32"
          />
          <Button onClick={handleGenerate} disabled={isLoading || !inputText.trim()}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generando...
              </>
            ) : (
              <>
                <Wand2 className="mr-2 h-4 w-4" />
                Generar Flujo
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {resultText && (
         <Card>
            <CardHeader>
                <CardTitle>Resultado Generado</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="whitespace-pre-wrap">{resultText}</p>
            </CardContent>
         </Card>
      )}
    </div>
  );
}
