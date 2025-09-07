"use client";

import { useState, useContext, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RepairTicket } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";
import { CurrencyContext } from "@/context/currency-context";

interface ManageWarrantyDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  ticket: RepairTicket | null;
}

export function ManageWarrantyDialog({ isOpen, onOpenChange, ticket }: ManageWarrantyDialogProps) {
  const [warrantyCost, setWarrantyCost] = useState(0);
  const { toast } = useToast();
  const { currencySymbol } = useContext(CurrencyContext);

  useEffect(() => {
    if (ticket) {
      // You could pre-fill if needed, e.g., from a 'warrantyCost' field
      setWarrantyCost(0);
    }
  }, [ticket]);

  if (!ticket) return null;

  const handleSaveWarranty = () => {
    // In a real app, you would save this cost and link it to the ticket.
    // The negative value logic would be handled in the total income calculation.
    toast({
      title: "Garantía Gestionada",
      description: `Se ha registrado un coste de ${currencySymbol}${warrantyCost} para la garantía de la orden #${ticket.id}. Este valor se reflejará como negativo en los ingresos.`,
    });
    // Here you would call a context function like:
    // `recordWarrantyCost(ticket.id, warrantyCost)`
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Gestión de Garantía: Orden #{ticket.id}</DialogTitle>
          <DialogDescription>
            Registra el coste asociado a esta reparación en garantía.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
            <p className="text-sm"><span className="font-semibold">Cliente:</span> {ticket.customer}</p>
            <p className="text-sm"><span className="font-semibold">Dispositivo:</span> {ticket.device}</p>
            <p className="text-sm"><span className="font-semibold">Valor Pagado Originalmente:</span> {currencySymbol}{ticket.repairCost.toFixed(2)}</p>
            
            <div className="space-y-2">
                <Label htmlFor="warrantyCost">Coste de esta Garantía</Label>
                <Input 
                    id="warrantyCost"
                    type="number"
                    value={warrantyCost}
                    onChange={(e) => setWarrantyCost(parseFloat(e.target.value) || 0)}
                    placeholder="Introduce el coste de los repuestos usados..."
                />
                 <p className="text-xs text-muted-foreground">
                    Este valor se registrará como un egreso (negativo) en los informes de ingresos.
                </p>
            </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSaveWarranty}>Guardar Gestión</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
