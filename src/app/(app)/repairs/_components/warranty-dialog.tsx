"use client";

import { useState, useContext } from 'react';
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
import { RepairsContext } from '@/context/repairs-context';
import { useToast } from '@/hooks/use-toast';
import { RepairTicket } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface WarrantyDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function WarrantyDialog({ isOpen, onOpenChange }: WarrantyDialogProps) {
  const [orderId, setOrderId] = useState('');
  const [foundTicket, setFoundTicket] = useState<RepairTicket | null>(null);
  const [error, setError] = useState('');
  const { getTicketById, createWarrantyTicket } = useContext(RepairsContext);
  const { toast } = useToast();

  const handleSearch = () => {
    const ticket = getTicketById(orderId);
    if (ticket) {
      setFoundTicket(ticket);
      setError('');
    } else {
      setFoundTicket(null);
      setError('No se encontró ninguna orden con ese ID.');
    }
  };

  const handleApplyWarranty = () => {
    if (foundTicket) {
      createWarrantyTicket(foundTicket);
      toast({
        title: 'Garantía Aplicada',
        description: `Se ha creado una nueva orden de garantía para la orden #${foundTicket.id}.`,
      });
      setFoundTicket(null);
      setOrderId('');
      onOpenChange(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const adjustedDate = new Date(date.valueOf() + date.getTimezoneOffset() * 60 * 1000);
    return new Intl.DateTimeFormat('es-ES').format(adjustedDate);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Aplicar Garantía</DialogTitle>
          <DialogDescription>
            Busca una orden de reparación por su ID para aplicar una garantía.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="flex items-center gap-2">
            <Label htmlFor="orderId" className="sr-only">
              ID Orden
            </Label>
            <Input
              id="orderId"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="Escribe el ID de la orden"
            />
            <Button onClick={handleSearch}>Buscar</Button>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          {foundTicket && (
            <div className="space-y-4 rounded-md border p-4">
              <h4 className="font-semibold">Detalles de la Orden</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <p><span className="font-medium">Cliente:</span> {foundTicket.customer}</p>
                <p><span className="font-medium">Dispositivo:</span> {foundTicket.device}</p>
                <p><span className="font-medium">Fecha:</span> {formatDate(foundTicket.createdAt)}</p>
                <div><span className="font-medium">Estado:</span> <Badge>{foundTicket.status}</Badge></div>
              </div>
              <Separator />
               <p className="text-sm"><span className="font-medium">Falla:</span> {foundTicket.issue}</p>
              <Button onClick={handleApplyWarranty} className="w-full bg-amber-500 hover:bg-amber-600 text-white">
                Aplicar Garantía
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
