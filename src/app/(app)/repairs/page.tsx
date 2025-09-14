
"use client";

import { useState, useMemo, useContext } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { RepairTicket } from "@/lib/data";
import { Search, PlusCircle, MoreHorizontal, Trash2, ShieldCheck, ShieldAlert, Copy, Truck, Archive, History } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { NewRepairOrderDialog } from "./_components/new-repair-order-dialog";
import { ViewRepairOrderDialog } from "./_components/view-repair-order-dialog";
import { CurrencyContext } from "@/context/currency-context";
import { RepairsContext } from "@/context/repairs-context";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select";
import { WarrantyDialog } from "./_components/warranty-dialog";
import { ManageWarrantyDialog } from "./_components/manage-warranty-dialog";
import { useToast } from "@/hooks/use-toast";
import { PickupDialog } from "./_components/pickup-dialog";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";

export default function RepairsPage() {
  const { tickets, addTicket, updateTicket, deleteTicket, recordWarrantyCost, historicalTickets, archiveDeliveredTickets } = useContext(RepairsContext);
  const [isNewOrderDialogOpen, setIsNewOrderDialogOpen] = useState(false);
  const [isViewOrderDialogOpen, setIsViewOrderDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isWarrantyDialogOpen, setIsWarrantyDialogOpen] = useState(false);
  const [isManageWarrantyDialogOpen, setIsManageWarrantyDialogOpen] = useState(false);
  const [isPickupDialogOpen, setIsPickupDialogOpen] = useState(false);
  const [ticketToDelete, setTicketToDelete] = useState<RepairTicket | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<RepairTicket | null>(null);
  const [ticketToEdit, setTicketToEdit] = useState<RepairTicket | null>(null);
  const [ticketForWarranty, setTicketForWarranty] = useState<RepairTicket | null>(null);
  const [ticketForPickup, setTicketForPickup] = useState<RepairTicket | null>(null);
  const [filterMonth, setFilterMonth] = useState<string>("all");
  const { currencySymbol } = useContext(CurrencyContext);
  const { toast } = useToast();

  const handleSaveTicket = (ticket: RepairTicket) => {
    const existingIndex = tickets.findIndex(t => t.id === ticket.id);
    if (existingIndex > -1) {
      updateTicket(ticket);
    } else {
      addTicket(ticket);
    }
  };

  const handleEdit = (ticket: RepairTicket) => {
    setTicketToEdit(ticket);
    setIsNewOrderDialogOpen(true);
  };
  
  const handleViewDetails = (ticket: RepairTicket) => {
    setSelectedTicket(ticket);
    setIsViewOrderDialogOpen(true);
  }

  const confirmDelete = (ticket: RepairTicket) => {
    setTicketToDelete(ticket);
    setIsDeleteDialogOpen(true);
  }

  const handleDeleteTicket = () => {
    if (ticketToDelete) {
      deleteTicket(ticketToDelete.id);
      setIsDeleteDialogOpen(false);
      setTicketToDelete(null);
    }
  }

  const handleManageWarranty = (ticket: RepairTicket) => {
    setTicketForWarranty(ticket);
    setIsManageWarrantyDialogOpen(true);
  }

  const handlePickup = (ticket: RepairTicket) => {
    setTicketForPickup(ticket);
    setIsPickupDialogOpen(true);
  }

  const handleCopyToClipboard = (id: string) => {
    navigator.clipboard.writeText(id);
    toast({
      title: "ID Copiado",
      description: `El ID de la orden "${id}" ha sido copiado al portapapeles.`,
    })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Pendiente": return <Badge variant="outline">{status}</Badge>;
      case "En Progreso": return <Badge variant="default">{status}</Badge>;
      case "En Revisión": return <Badge variant="secondary">{status}</Badge>;
      case "Completado": return <Badge variant="secondary" className="bg-green-600 text-white">{status}</Badge>;
      case "Cancelado": return <Badge variant="destructive">{status}</Badge>;
      case "Entregado": return <Badge variant="secondary" className="bg-blue-600 text-white">{status}</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

  const simpleFormatDate = (dateString: string) => {
    const date = new Date(dateString);
    const adjustedDate = new Date(date.valueOf() + date.getTimezoneOffset() * 60 * 1000);
    return new Intl.DateTimeFormat('es-ES', { year: 'numeric', month: 'numeric', day: 'numeric' }).format(adjustedDate);
  };

  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    tickets.forEach(ticket => {
        const date = new Date(ticket.createdAt);
        if (!isNaN(date.getTime())) {
             const monthIndex = date.getUTCMonth();
             months.add(`${monthIndex}`);
        }
    });
    return Array.from(months).map(m => ({ value: m, label: monthNames[parseInt(m)]})).sort((a,b) => parseInt(a.value) - parseInt(b.value));
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const filtered = (filterMonth === 'all')
      ? tickets
      : tickets.filter(ticket => {
          const date = new Date(ticket.createdAt);
          return !isNaN(date.getTime()) && date.getUTCMonth().toString() === filterMonth;
        });

    return filtered.sort((a, b) => {
      const aCompleted = a.status === 'Completado' || a.status === 'Entregado';
      const bCompleted = b.status === 'Completado' || b.status === 'Entregado';

      if (aCompleted && !bCompleted) return 1;
      if (!aCompleted && bCompleted) return -1;
      
      // If status is the same, sort by creation date (newest first)
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [tickets, filterMonth]);


  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-headline text-3xl font-bold">
            Órdenes de Reparación
          </h1>
          <p className="text-muted-foreground">
            Crea, rastrea y actualiza las órdenes de trabajo para dispositivos.
          </p>
        </div>
        <div className="flex gap-2">
             <Button variant="outline" onClick={archiveDeliveredTickets}>
                <Archive className="mr-2 h-4 w-4" />
                Archivar Entregadas
            </Button>
            <Button variant="outline" onClick={() => setIsWarrantyDialogOpen(true)}>
                <ShieldCheck className="mr-2 h-4 w-4" />
                Garantía
            </Button>
            <Button onClick={() => { setTicketToEdit(null); setIsNewOrderDialogOpen(true); }}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Nueva Orden
            </Button>
        </div>
      </div>

       <NewRepairOrderDialog 
        isOpen={isNewOrderDialogOpen} 
        onOpenChange={setIsNewOrderDialogOpen}
        onSave={handleSaveTicket}
        ticketToEdit={ticketToEdit}
       />
       <ViewRepairOrderDialog 
        isOpen={isViewOrderDialogOpen}
        onOpenChange={setIsViewOrderDialogOpen}
        ticket={selectedTicket}
       />
        <WarrantyDialog
            isOpen={isWarrantyDialogOpen}
            onOpenChange={setIsWarrantyDialogOpen}
        />
        <ManageWarrantyDialog
            isOpen={isManageWarrantyDialogOpen}
            onOpenChange={setIsManageWarrantyDialogOpen}
            ticket={ticketForWarranty}
            onSave={recordWarrantyCost}
        />
        <PickupDialog 
            isOpen={isPickupDialogOpen}
            onOpenChange={setIsPickupDialogOpen}
            ticket={ticketForPickup}
        />
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                <AlertDialogDescription>
                    Esta acción no se puede deshacer. Esto eliminará permanentemente la orden de reparación
                    <span className="font-bold"> #{ticketToDelete?.id}</span>.
                </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteTicket}>Eliminar</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>


      <Card>
        <CardHeader>
            <div className="flex items-center gap-4">
                <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar por cliente, dispositivo o ID..." className="pl-10" />
                </div>
                <Select value={filterMonth} onValueChange={setFilterMonth}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filtrar por mes" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todos los meses</SelectItem>
                        {availableMonths.map(month => (
                             <SelectItem key={month.value} value={month.value}>{month.label}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="py-2">Orden</TableHead>
                <TableHead className="py-2">Cliente</TableHead>
                <TableHead className="py-2">Dispositivo</TableHead>
                <TableHead className="py-2">Técnico</TableHead>
                <TableHead className="py-2">Estado</TableHead>
                <TableHead className="py-2">Estado de Valor</TableHead>
                <TableHead className="py-2">Fecha</TableHead>
                <TableHead className="py-2">Coste</TableHead>
                <TableHead className="py-2">Ubicación</TableHead>
                <TableHead className="py-2">Abono</TableHead>
                <TableHead className="py-2 text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTickets.slice(0, 15).map((ticket) => (
                <TableRow key={ticket.id}>
                  <TableCell className="font-medium py-1.5">
                    <div className="flex items-center gap-2">
                      <span>{ticket.id}</span>
                      <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => handleCopyToClipboard(ticket.id)}>
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="py-1.5">{ticket.customer}</TableCell>
                  <TableCell className="py-1.5">{ticket.device}</TableCell>
                  <TableCell className="py-1.5">{ticket.technician}</TableCell>
                  <TableCell className="py-1.5">{getStatusBadge(ticket.status)}</TableCell>
                  <TableCell className="py-1.5"><Badge variant="outline">{ticket.paymentStatus}</Badge></TableCell>
                  <TableCell className="py-1.5">{simpleFormatDate(ticket.createdAt)}</TableCell>
                  <TableCell className="py-1.5">{currencySymbol}{ticket.repairCost.toFixed(2)}</TableCell>
                  <TableCell className="py-1.5">{ticket.location}</TableCell>
                  <TableCell className="py-1.5">{ticket.depositAmount ? `${currencySymbol}${ticket.depositAmount.toFixed(2)}` : 'N/A'}</TableCell>
                  <TableCell className="text-right py-1.5">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleViewDetails(ticket)}>Ver Detalles</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEdit(ticket)}>Editar Orden</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handlePickup(ticket)} disabled={ticket.status === 'Entregado'}>
                            <Truck className="mr-2 h-4 w-4" />
                            Registrar Recogida
                        </DropdownMenuItem>
                        {ticket.paymentStatus === 'GARANTIA' && (
                            <DropdownMenuItem onClick={() => handleManageWarranty(ticket)} className="text-amber-600 focus:text-amber-700">
                                <ShieldAlert className="mr-2 h-4 w-4" />
                                Gestión de Garantía
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive" onClick={() => confirmDelete(ticket)}>
                           <Trash2 className="mr-2 h-4 w-4" />
                           Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <Separator className="my-8" />
      
      <Collapsible>
        <CollapsibleTrigger asChild>
            <Button variant="outline" className="w-full">
                <History className="mr-2 h-4 w-4" />
                Ver Registro Histórico ({historicalTickets.length} órdenes)
            </Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
             <Card className="mt-4">
                <CardHeader>
                    <h2 className="text-xl font-bold">Registro Histórico</h2>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                        <TableRow>
                            <TableHead>Orden</TableHead>
                            <TableHead>Cliente</TableHead>
                            <TableHead>Dispositivo</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead>Fecha Salida</TableHead>
                            <TableHead>Coste</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                        {historicalTickets.map((ticket) => (
                            <TableRow key={ticket.id}>
                            <TableCell className="font-medium">{ticket.id}</TableCell>
                            <TableCell>{ticket.customer}</TableCell>
                            <TableCell>{ticket.device}</TableCell>
                            <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                            <TableCell>{ticket.departureDate ? formatDate(ticket.departureDate) : 'N/A'}</TableCell>
                            <TableCell>{currencySymbol}{ticket.repairCost.toFixed(2)}</TableCell>
                            <TableCell className="text-right">
                                <Button variant="ghost" size="sm" onClick={() => handleViewDetails(ticket)}>Ver</Button>
                            </TableCell>
                            </TableRow>
                        ))}
                        </TableBody>
                    </Table>
                    {historicalTickets.length === 0 && (
                        <p className="text-center text-muted-foreground py-8">El registro histórico está vacío.</p>
                    )}
                </CardContent>
             </Card>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

