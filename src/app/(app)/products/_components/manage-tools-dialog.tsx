
"use client";

import { useState, useContext } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { CurrencyContext } from "@/context/currency-context";
import { PlusCircle, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToolsContext, Tool, toolTypes, initialTools } from "@/context/tools-context";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface ManageToolsDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function ManageToolsDialog({ isOpen, onOpenChange }: ManageToolsDialogProps) {
  const { tools, addTool, removeTool } = useContext(ToolsContext);
  const { currencySymbol } = useContext(CurrencyContext);
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [cost, setCost] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [toolToDelete, setToolToDelete] = useState<Tool | null>(null);

  const handleAddTool = () => {
    const costValue = parseFloat(cost);
    if (!name.trim() || !type || isNaN(costValue) || !purchaseDate || quantity <= 0) {
      toast({
        title: "Error",
        description: "Por favor, completa todos los campos requeridos.",
        variant: "destructive",
      });
      return;
    }
    
    const newTool: Tool = {
      id: `tool-${Date.now()}`,
      name,
      type: type as any,
      cost: costValue,
      purchaseDate,
      quantity,
    };

    addTool(newTool);
    toast({ title: "Éxito", description: `"${name}" ha sido añadido a tus equipos.`});

    // Reset form
    setName("");
    setType("");
    setCost("");
    setPurchaseDate("");
    setQuantity(1);
  };
  
  const confirmDeleteTool = (tool: Tool) => {
    setToolToDelete(tool);
  }

  const handleDeleteTool = () => {
    if (toolToDelete) {
      removeTool(toolToDelete.id);
      toast({ title: "Eliminado", description: `"${toolToDelete.name}" ha sido eliminado.` });
      setToolToDelete(null);
    }
  }


  return (
    <>
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Gestión de Equipos de Trabajo</DialogTitle>
          <DialogDescription>
            Añade y gestiona herramientas, máquinas y consumibles de tu taller.
          </DialogDescription>
        </DialogHeader>
        <div className="grid md:grid-cols-2 gap-8 py-4">
            {/* Add new tool */}
            <div className="space-y-4 p-4 rounded-lg border">
                <h3 className="font-semibold">Añadir Nuevo Equipo</h3>
                <div className="space-y-2">
                    <Label htmlFor="tool-name">Nombre del Equipo</Label>
                    <Input id="tool-name" value={name} onChange={e => setName(e.target.value)} placeholder="Ej: Estación de Calor Baku" />
                </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="tool-type">Tipo</Label>
                         <Select value={type} onValueChange={setType}>
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar tipo" />
                            </SelectTrigger>
                            <SelectContent>
                                {toolTypes.map(type => (
                                    <SelectItem key={type} value={type}>{type}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="tool-cost">Coste ({currencySymbol})</Label>
                        <Input id="tool-cost" type="number" value={cost} onChange={e => setCost(e.target.value)} placeholder="Ej: 150.00" />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="tool-purchase-date">Fecha de Compra</Label>
                        <Input id="tool-purchase-date" type="date" value={purchaseDate} onChange={e => setPurchaseDate(e.target.value)} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="tool-quantity">Cantidad</Label>
                        <Input id="tool-quantity" type="number" value={quantity} onChange={e => setQuantity(parseInt(e.target.value) || 1)} min="1" />
                    </div>
                </div>
                <Button onClick={handleAddTool} className="w-full">
                    <PlusCircle className="mr-2 h-4 w-4" /> Añadir Equipo
                </Button>
            </div>

            {/* List of tools */}
            <div className="space-y-4 p-4 rounded-lg border">
                 <h3 className="font-semibold">Listado de Equipos</h3>
                 <ScrollArea className="h-80">
                     <div className="space-y-3 p-1">
                        {tools.length > 0 ? tools.map(tool => (
                             <div key={tool.id} className="flex justify-between items-center text-sm bg-secondary/20 p-3 rounded-md">
                                <div>
                                    <p className="font-medium">{tool.name}</p>
                                    <p className="text-xs text-muted-foreground">{tool.type} - Comprado: {formatDate(tool.purchaseDate)}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Badge variant="outline">x{tool.quantity}</Badge>
                                    <span className="font-semibold">{currencySymbol}{tool.cost.toFixed(2)}</span>
                                     <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => confirmDeleteTool(tool)}>
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                </div>
                             </div>
                        )) : (
                            <p className="text-sm text-muted-foreground text-center py-8">No has añadido ningún equipo.</p>
                        )}
                     </div>
                 </ScrollArea>
            </div>
        </div>
      </DialogContent>
    </Dialog>

    <AlertDialog open={!!toolToDelete} onOpenChange={(open) => !open && setToolToDelete(null)}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>¿Estás seguro de eliminar este equipo?</AlertDialogTitle>
                <AlertDialogDescription>
                    Esta acción no se puede deshacer. Esto eliminará permanentemente
                    <span className="font-bold"> {toolToDelete?.name}</span> de tu lista de equipos.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setToolToDelete(null)}>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteTool}>Eliminar</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
