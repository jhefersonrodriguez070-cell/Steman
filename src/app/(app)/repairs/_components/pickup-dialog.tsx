
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RepairTicket } from "@/lib/data";
import { Separator } from "@/components/ui/separator";
import { useContext } from "react";
import { Badge } from "@/components/ui/badge";
import { CheckCircle } from "lucide-react";
import { RepairsContext } from "@/context/repairs-context";
import { useToast } from "@/hooks/use-toast";


interface PickupDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  ticket: RepairTicket | null;
}

export function PickupDialog({ isOpen, onOpenChange, ticket }: PickupDialogProps) {
  const { markAsPickedUp } = useContext(RepairsContext);
  const { toast } = useToast();

  if (!ticket) return null;

  const handleConfirmPickup = () => {
    markAsPickedUp(ticket.id);
    toast({
        title: "Entrega Registrada",
        description: `La orden #${ticket.id} ha sido marcada como entregada.`
    });
    onOpenChange(false);
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-ES', { year: 'numeric', month: 'long', day: 'numeric' }).format(date);
  };


  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirmar Recogida de Equipo</DialogTitle>
          <DialogDescription>
            Confirma que la orden #{ticket.id} ha sido entregada al cliente.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
                 <div>
                    <p className="font-medium text-muted-foreground">Cliente</p>
                    <p>{ticket.customer}</p>
                 </div>
                  <div>
                    <p className="font-medium text-muted-foreground">Dispositivo</p>
                    <p>{ticket.device}</p>
                 </div>
            </div>
            <Separator />
             <div className="grid grid-cols-2 gap-4 text-sm">
                 <div>
                    <p className="font-medium text-muted-foreground">Estado Actual</p>
                    <div><Badge variant="secondary">{ticket.status}</Badge></div>
                 </div>
                  <div>
                    <p className="font-medium text-muted-foreground">Fecha de Ingreso</p>
                    <p>{formatDate(ticket.createdAt)}</p>
                 </div>
            </div>
             <p className="text-sm text-center text-muted-foreground pt-4">
                Al confirmar, el estado cambiará a "Entregado", se registrará la fecha de salida y la ubicación se actualizará.
             </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleConfirmPickup} className="bg-green-600 hover:bg-green-700">
            <CheckCircle className="mr-2 h-4 w-4" />
            Confirmar Entrega
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

