
"use client";

import { useState, useContext } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { PlusCircle, X, ChevronRight, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { RepairsContext } from '@/context/repairs-context';
import { RepairTicket } from '@/lib/data';
import { Separator } from '@/components/ui/separator';

const processSteps = [
  "Verificación de Accesorios",
  "Revisión para Diagnóstico",
  "Coste de Reparación",
  "Autorización del Propietario",
  "En Reparación",
  "En Prueba",
  "Terminado"
];

type Process = {
  id: string;
  ticket: RepairTicket;
  currentStep: number;
};

export default function WorkflowPage() {
  const [processes, setProcesses] = useState<Process[]>([]);
  const [newOrderId, setNewOrderId] = useState('');
  const [isNewProcessDialogOpen, setIsNewProcessDialogOpen] = useState(false);
  const { getTicketById } = useContext(RepairsContext);
  const { toast } = useToast();

  const handleAddProcess = () => {
    if (!newOrderId.trim()) {
      toast({ title: "Error", description: "El ID de la orden no puede estar vacío.", variant: "destructive" });
      return;
    }
    const ticket = getTicketById(newOrderId.trim());
    if (!ticket) {
      toast({ title: "Error", description: "No se encontró ninguna orden con ese ID.", variant: "destructive" });
      return;
    }
    if (processes.some(p => p.id === ticket.id)) {
        toast({ title: "Información", description: "Esa orden ya está en el flujo de trabajo.", variant: "default" });
        return;
    }
    setProcesses(prev => [...prev, { id: ticket.id, ticket, currentStep: 0 }]);
    setNewOrderId('');
    setIsNewProcessDialogOpen(false);
  };

  const handleRemoveProcess = (processId: string) => {
    setProcesses(prev => prev.filter(p => p.id !== processId));
  }

  return (
    <div className="flex flex-col gap-8 h-[calc(100vh-8rem)]">
      <div className="flex-shrink-0 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-headline text-3xl font-bold">Flujo de Trabajo del Taller</h1>
          <p className="text-muted-foreground">
            Visualiza y gestiona el progreso de cada reparación.
          </p>
        </div>
        <Dialog open={isNewProcessDialogOpen} onOpenChange={setIsNewProcessDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Nuevo Proceso
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Iniciar Nuevo Proceso de Reparación</DialogTitle>
              <DialogDescription>
                Introduce el ID de la orden para vincularla a un nuevo flujo de trabajo.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-2">
                <label htmlFor="orderId">ID de la Orden</label>
                <Input 
                    id="orderId"
                    placeholder="Ej: 58292"
                    value={newOrderId}
                    onChange={e => setNewOrderId(e.target.value)}
                />
            </div>
            <DialogFooter>
                <Button onClick={handleAddProcess}>Añadir al Flujo</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <ScrollArea className="flex-1 w-full whitespace-nowrap">
        <div className="flex gap-6 pb-4">
          {processes.map((process, index) => (
            <Card key={process.id} className="min-w-80 max-w-sm inline-block whitespace-normal">
              <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="text-base">Orden #{process.ticket.id}</CardTitle>
                        <p className="text-sm text-muted-foreground">{process.ticket.device}</p>
                        <p className="text-sm font-medium">{process.ticket.customer}</p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleRemoveProcess(process.id)}>
                        <X className="h-4 w-4"/>
                    </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {processSteps.map((step, stepIndex) => (
                  <div key={stepIndex} className="p-3 rounded-md bg-muted/50">
                    <p className="font-semibold text-sm">{stepIndex + 1}. {step}</p>
                    {stepIndex === 3 && ( // Authorization Step
                        <div className='mt-2 space-y-2'>
                           <p className='text-xs text-muted-foreground'>¿El cliente aprueba la reparación?</p>
                           <div className='flex gap-2'>
                             <Button size="sm" variant="outline" className='bg-green-100 dark:bg-green-900/50 border-green-400 text-green-700 dark:text-green-300 hover:bg-green-200'>
                                <CheckCircle className='mr-2 h-4 w-4'/> Sí, Acepta
                             </Button>
                             <Button size="sm" variant="outline" className='bg-red-100 dark:bg-red-900/50 border-red-400 text-red-700 dark:text-red-300 hover:bg-red-200'>
                                <XCircle className='mr-2 h-4 w-4'/> No, Rechaza
                             </Button>
                           </div>
                        </div>
                    )}
                    {stepIndex === 6 && ( // Terminado Step
                         <div className='mt-2 space-y-2'>
                           <p className='text-xs text-muted-foreground'>Indica el estado final:</p>
                            <div className='flex gap-2'>
                             <Button size="sm" variant="outline">Reparado</Button>
                             <Button size="sm" variant="outline">No Reparado</Button>
                           </div>
                        </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
           {processes.length === 0 && (
            <div className="w-full flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                <p className="font-semibold text-lg">No hay procesos activos.</p>
                <p>Haz clic en "Nuevo Proceso" para comenzar.</p>
            </div>
           )}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
