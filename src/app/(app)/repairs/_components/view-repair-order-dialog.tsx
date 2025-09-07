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
  import { Badge } from "@/components/ui/badge";
  import { Separator } from "@/components/ui/separator";
  import { CurrencyContext } from "@/context/currency-context";
  import { useContext } from "react";
  
  interface ViewRepairOrderDialogProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    ticket: RepairTicket | null;
  }
  
  export function ViewRepairOrderDialog({ isOpen, onOpenChange, ticket }: ViewRepairOrderDialogProps) {
    const { currencySymbol } = useContext(CurrencyContext);

    if (!ticket) return null;

    const formatDate = (dateString: string) => {
        const [year, month, day] = dateString.split('-').map(Number);
        return new Date(year, month - 1, day).toLocaleDateString('es-ES', {
            timeZone: 'UTC',
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
        });
    };
  
    return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Orden de Reparación #{ticket.id}</DialogTitle>
            <DialogDescription>
              Detalles completos de la orden de trabajo.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <h4 className="font-semibold text-sm mb-1">Cliente</h4>
                    <p className="text-muted-foreground">{ticket.customer}</p>
                </div>
                <div>
                    <h4 className="font-semibold text-sm mb-1">Dispositivo</h4>
                    <p className="text-muted-foreground">{ticket.device}</p>
                </div>
            </div>
            <Separator />
            <div>
                <h4 className="font-semibold text-sm mb-2">Fallas Reportadas</h4>
                <div className="flex flex-wrap gap-2">
                    {ticket.issue.split(', ').map(issue => (
                        <Badge key={issue} variant="secondary">{issue}</Badge>
                    ))}
                </div>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <h4 className="font-semibold text-sm mb-1">Técnico</h4>
                    <p className="text-muted-foreground">{ticket.technician}</p>
                </div>
                 <div>
                    <h4 className="font-semibold text-sm mb-1">Fecha de Ingreso</h4>
                    <p className="text-muted-foreground">{formatDate(ticket.createdAt)}</p>
                </div>
                <div>
                    <h4 className="font-semibold text-sm mb-1">Estado</h4>
                    <p className="text-muted-foreground">{ticket.status}</p>
                </div>
                 <div>
                    <h4 className="font-semibold text-sm mb-1">Ubicación</h4>
                    <p className="text-muted-foreground">{ticket.location}</p>
                </div>
            </div>
             <Separator />
             <div className="grid grid-cols-2 gap-4">
                <div>
                    <h4 className="font-semibold text-sm mb-1">Costo de Reparación</h4>
                    <p className="text-muted-foreground">{currencySymbol}{ticket.repairCost.toFixed(2)}</p>
                </div>
                 <div>
                    <h4 className="font-semibold text-sm mb-1">Estado del Pago</h4>
                    <p className="text-muted-foreground">{ticket.paymentStatus}</p>
                </div>
                {ticket.paymentStatus === 'ABONADO' && ticket.depositAmount && (
                    <div>
                        <h4 className="font-semibold text-sm mb-1">Abono</h4>
                        <p className="text-muted-foreground">{currencySymbol}{ticket.depositAmount.toFixed(2)}</p>
                    </div>
                )}
            </div>

          </div>
          <DialogFooter>
            <Button onClick={() => onOpenChange(false)}>Cerrar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }
  