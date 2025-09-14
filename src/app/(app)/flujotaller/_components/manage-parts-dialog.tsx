
"use client";

import { useState, useContext, useEffect, useMemo } from "react";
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
import { useToast } from "@/hooks/use-toast";
import { CurrencyContext } from "@/context/currency-context";
import { SettingsContext, Sale } from "@/context/settings-context";
import { ProductsContext, Product } from "@/context/products-context";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Package, ShoppingCart, PlusCircle, Search, Trash2, List } from "lucide-react";
import { BrowseStockDialog } from "./browse-stock-dialog";
import { WorkflowContext } from "@/context/workflow-context";

interface ManagePartsDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  processId: string | null;
}

type Part = {
    type: 'stock' | 'buy';
    id: string;
    name: string;
    quantity: number;
    cost: number; // For 'buy' it's the purchase cost, for 'stock' it's the sale price
    stockProduct?: Product;
}

export function ManagePartsDialog({ isOpen, onOpenChange, processId }: ManagePartsDialogProps) {
  const { toast } = useToast();
  const { currencySymbol } = useContext(CurrencyContext);
  const { addCommitment, addSale } = useContext(SettingsContext);
  const { getProductById, deductStock } = useContext(ProductsContext);
  const { addUsedPartsToProcess } = useContext(WorkflowContext);

  const [parts, setParts] = useState<Part[]>([]);
  const [isBrowseStockOpen, setIsBrowseStockOpen] = useState(false);

  // States for adding parts
  const [partToBuyName, setPartToBuyName] = useState("");
  const [partToBuyCost, setPartToBuyCost] = useState("");
  const [partIdSearch, setPartIdSearch] = useState("");

  useEffect(() => {
    if (!isOpen) {
        setParts([]);
        setPartToBuyName("");
        setPartToBuyCost("");
        setPartIdSearch("");
    }
  }, [isOpen]);

  useEffect(() => {
    if (partIdSearch) {
      const product = getProductById(partIdSearch);
      if (product) {
          handleAddPartFromStock(product, 1);
          setPartIdSearch("");
      }
    }
  }, [partIdSearch, getProductById]);


  const handleAddPartToBuy = () => {
    const cost = parseFloat(partToBuyCost);
    if (partToBuyName.trim() && !isNaN(cost) && cost > 0) {
        const newPart: Part = {
            type: 'buy',
            id: `buy-${Date.now()}`,
            name: partToBuyName.trim(),
            quantity: 1,
            cost: cost,
        };
        setParts(prev => [...prev, newPart]);
        setPartToBuyName("");
        setPartToBuyCost("");
    } else {
        toast({ title: "Error", description: "Introduce un nombre y coste válidos.", variant: "destructive" });
    }
  }

  const handleAddPartFromStock = (product: Product, quantity: number) => {
    if (product.stock < quantity) {
        toast({ title: "Stock Insuficiente", description: `Solo hay ${product.stock} unidades disponibles.`, variant: "destructive"});
        return;
    }
    setParts(prev => {
        const existingIndex = prev.findIndex(p => p.type === 'stock' && p.id === product.id);
        if (existingIndex > -1) {
            const existingPart = prev[existingIndex];
            if (existingPart.quantity + quantity > product.stock) {
                 toast({ title: "Stock Insuficiente", description: `No puedes añadir más de ${product.stock} unidades.`, variant: "destructive"});
                 return prev;
            }
            const updatedParts = [...prev];
            updatedParts[existingIndex] = { ...existingPart, quantity: existingPart.quantity + quantity };
            return updatedParts;
        } else {
            const newPart: Part = {
                type: 'stock',
                id: product.id,
                name: product.name,
                quantity,
                cost: product.price,
                stockProduct: product
            };
            return [...prev, newPart];
        }
    });
  };

  const handleRemovePart = (partId: string) => {
    setParts(prev => prev.filter(p => p.id !== partId));
  }

  const handleConfirm = () => {
    if (parts.length === 0) {
        onOpenChange(false);
        return;
    }
    if (!processId) return;

    const partsFromStock = parts.filter(p => p.type === 'stock');
    const partsToBuy = parts.filter(p => p.type === 'buy');
    
    let stockSuccess = true;
    const usedPartsForContext = [];

    // Process parts from stock
    for (const part of partsFromStock) {
        if (part.stockProduct) {
            const deducted = deductStock(part.id, part.quantity);
            if (deducted) {
                addSale({
                    id: `sale-${Date.now()}-${part.id}`,
                    productId: part.id,
                    productName: part.name,
                    quantity: part.quantity,
                    total: part.cost * part.quantity,
                    date: new Date().toISOString(),
                });
                usedPartsForContext.push({
                    productId: part.id,
                    productName: part.name,
                    quantity: part.quantity,
                });
            } else {
                stockSuccess = false;
            }
        }
    }
    
    // Process parts to buy
    for (const part of partsToBuy) {
        addCommitment({
            id: `comm-${Date.now()}-${part.name}`,
            name: `Compra Repuesto (Orden #${processId}): ${part.name}`,
            amount: part.cost,
        });
    }
    
    if (usedPartsForContext.length > 0) {
        addUsedPartsToProcess(processId, usedPartsForContext);
    }

    if (stockSuccess) {
        toast({ title: "Éxito", description: "Las operaciones de stock y compromisos se han registrado." });
    } else {
        toast({ title: "Error Parcial", description: "No se pudo actualizar el stock para algunos productos. Los compromisos sí fueron registrados.", variant: "destructive" });
    }

    onOpenChange(false);
  }

  const handleProductSelect = (productId: string) => {
    const product = getProductById(productId);
    if(product) {
        handleAddPartFromStock(product, 1);
    }
    setIsBrowseStockOpen(false);
  }

  const totals = useMemo(() => {
    return parts.reduce((acc, part) => {
        if (part.type === 'stock') {
            acc.stock += part.cost * part.quantity;
        } else {
            acc.buy += part.cost * part.quantity;
        }
        return acc;
    }, { stock: 0, buy: 0 });
  }, [parts]);


  if (!processId) return null;

  return (
    <>
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Gestionar Repuestos para Orden #{processId}</DialogTitle>
          <DialogDescription>
            Añade repuestos desde tu stock o regístralos como un compromiso de pago si necesitas comprarlos.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid md:grid-cols-2 gap-8 py-4">
            {/* Add parts section */}
            <div className="space-y-6">
                <div className="space-y-4 p-4 rounded-lg border">
                    <h3 className="font-semibold flex items-center gap-2"><Package className="h-5 w-5 text-green-500"/> Añadir desde Stock</h3>
                     <div className="flex items-center gap-2">
                        <Input value={partIdSearch} onChange={e => setPartIdSearch(e.target.value)} placeholder="Buscar por ID de producto..." />
                        <Button size="icon" variant="outline" onClick={() => {
                            const product = getProductById(partIdSearch);
                            if(product) handleAddPartFromStock(product, 1);
                            else toast({ title: "No encontrado", description: "Producto no encontrado.", variant: "destructive"});
                            setPartIdSearch("");
                        }}><Search className="h-4 w-4"/></Button>
                        <Button size="icon" variant="outline" onClick={() => setIsBrowseStockOpen(true)}><List className="h-4 w-4"/></Button>
                     </div>
                </div>
                <div className="space-y-4 p-4 rounded-lg border">
                    <h3 className="font-semibold flex items-center gap-2"><ShoppingCart className="h-5 w-5 text-amber-500" /> Añadir Repuesto a Comprar</h3>
                    <div className="space-y-2">
                        <Label htmlFor="part-buy-name">Nombre del Repuesto</Label>
                        <Input id="part-buy-name" value={partToBuyName} onChange={e => setPartToBuyName(e.target.value)} placeholder="Ej: Batería iPhone 15" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="part-buy-cost">Coste Estimado ({currencySymbol})</Label>
                        <Input id="part-buy-cost" type="number" value={partToBuyCost} onChange={e => setPartToBuyCost(e.target.value)} placeholder="Ej: 45.50" />
                    </div>
                    <Button onClick={handleAddPartToBuy} className="w-full">
                        <PlusCircle className="mr-2 h-4 w-4" /> Añadir a la lista
                    </Button>
                </div>
            </div>
            
            {/* Parts list */}
            <div className="space-y-4 p-4 rounded-lg border">
                <h3 className="font-semibold">Repuestos para la Orden</h3>
                <ScrollArea className="h-72">
                    {parts.length > 0 ? (
                        <div className="space-y-2 pr-4">
                            {parts.map(part => (
                                <div key={part.id} className="flex justify-between items-center text-sm bg-secondary/20 p-2 rounded-md">
                                    <div className="flex items-center gap-2">
                                        {part.type === 'stock' ? <Package className="h-4 w-4 text-green-600"/> : <ShoppingCart className="h-4 w-4 text-amber-600"/>}
                                        <span>{part.name} (x{part.quantity})</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium">{currencySymbol}{(part.cost * part.quantity).toFixed(2)}</span>
                                        <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => handleRemovePart(part.id)}>
                                            <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
                            <p>No hay repuestos añadidos.</p>
                        </div>
                    )}
                </ScrollArea>
                <Separator />
                <div className="space-y-2 text-sm font-medium">
                     <div className="flex justify-between">
                        <span>Total de Venta (desde Stock):</span>
                        <span className="text-green-600">{currencySymbol}{totals.stock.toFixed(2)}</span>
                    </div>
                     <div className="flex justify-between">
                        <span>Total de Compra (Compromisos):</span>
                        <span className="text-amber-600">{currencySymbol}{totals.buy.toFixed(2)}</span>
                    </div>
                </div>
            </div>

        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleConfirm} disabled={parts.length === 0}>Confirmar y Procesar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    <BrowseStockDialog 
        isOpen={isBrowseStockOpen}
        onOpenChange={setIsBrowseStockOpen}
        onProductSelect={handleProductSelect}
    />
    </>
  );
}

    

    