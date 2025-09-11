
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
import { useToast } from "@/hooks/use-toast";
import { CurrencyContext } from "@/context/currency-context";
import { SettingsContext, Sale } from "@/context/settings-context";
import { ProductsContext, Product } from "@/context/products-context";
import { Separator } from "@/components/ui/separator";
import { PackagePlus, ShoppingCart, PlusCircle, Search, Trash2, List } from "lucide-react";
import { BrowseStockDialog } from "./browse-stock-dialog";
import { WorkflowContext } from "@/context/workflow-context";

interface ManagePartsDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  processId: string | null;
}

type StockPart = {
    product: Product;
    quantity: number;
}

export function ManagePartsDialog({ isOpen, onOpenChange, processId }: ManagePartsDialogProps) {
  const { toast } = useToast();
  const { currencySymbol } = useContext(CurrencyContext);
  const { addCommitment, addSale } = useContext(SettingsContext);
  const { getProductById, deductStock } = useContext(ProductsContext);
  const { addUsedPartsToProcess } = useContext(WorkflowContext);

  // For parts to buy
  const [partToBuyName, setPartToBuyName] = useState("");
  const [partToBuyCost, setPartToBuyCost] = useState("");

  // For parts from stock
  const [partIdSearch, setPartIdSearch] = useState("");
  const [foundProduct, setFoundProduct] = useState<Product | null>(null);
  const [stockQuantity, setStockQuantity] = useState(1);
  const [partsFromStock, setPartsFromStock] = useState<StockPart[]>([]);
  const [isBrowseStockOpen, setIsBrowseStockOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) {
        setPartToBuyName("");
        setPartToBuyCost("");
        setPartIdSearch("");
        setFoundProduct(null);
        setStockQuantity(1);
        setPartsFromStock([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (partIdSearch) {
      handleSearchProduct();
    }
  }, [partIdSearch]);

  const handleAddCommitment = () => {
    const cost = parseFloat(partToBuyCost);
    if (partToBuyName.trim() && !isNaN(cost) && cost > 0) {
      addCommitment({
        id: `comm-${Date.now()}`,
        name: `Compra Repuesto: ${partToBuyName.trim()}`,
        amount: cost,
      });
      toast({ title: "Compromiso Añadido", description: "Se ha registrado el repuesto a comprar." });
      setPartToBuyName("");
      setPartToBuyCost("");
    } else {
      toast({ title: "Error", description: "Introduce un nombre y coste válidos.", variant: "destructive" });
    }
  };

  const handleSearchProduct = () => {
    if (!partIdSearch) return;
    const product = getProductById(partIdSearch);
    if (product) {
        setFoundProduct(product);
    } else {
        toast({ title: "No Encontrado", description: "No se encontró ningún producto con ese ID.", variant: "destructive" });
        setFoundProduct(null);
    }
  }

  const handleAddPartFromStock = () => {
    if (!foundProduct || stockQuantity <= 0) return;
    if (stockQuantity > foundProduct.stock) {
        toast({ title: "Stock Insuficiente", description: `Solo hay ${foundProduct.stock} unidades disponibles.`, variant: "destructive"});
        return;
    }

    setPartsFromStock(prev => {
        const existing = prev.find(p => p.product.id === foundProduct.id);
        if (existing) {
            return prev.map(p => p.product.id === foundProduct.id ? { ...p, quantity: p.quantity + stockQuantity } : p);
        }
        return [...prev, { product: foundProduct, quantity: stockQuantity }];
    });
    
    setFoundProduct(null);
    setPartIdSearch("");
    setStockQuantity(1);
  }

  const handleRemovePartFromStock = (productId: string) => {
    setPartsFromStock(prev => prev.filter(p => p.product.id !== productId));
  }

  const handleConfirmUsage = () => {
    if (partsFromStock.length === 0) {
        onOpenChange(false);
        return;
    }
    if (!processId) return;

    let success = true;
    const usedPartsForContext = [];

    for (const part of partsFromStock) {
        const deducted = deductStock(part.product.id, part.quantity);
        if (deducted) {
            const sale: Sale = {
                id: `sale-${Date.now()}-${part.product.id}`,
                productId: part.product.id,
                productName: part.product.name,
                quantity: part.quantity,
                total: part.product.price * part.quantity,
                date: new Date().toISOString(),
            };
            addSale(sale);
            usedPartsForContext.push({
                productId: part.product.id,
                productName: part.product.name,
                quantity: part.quantity,
            });
        } else {
            success = false;
        }
    }

    if (success) {
        addUsedPartsToProcess(processId, usedPartsForContext);
        toast({ title: "Éxito", description: "El stock ha sido actualizado y la venta registrada." });
    } else {
        toast({ title: "Error", description: "No se pudo actualizar el stock para algunos productos.", variant: "destructive" });
    }

    onOpenChange(false);
  }

  const handleProductSelect = (productId: string) => {
    setPartIdSearch(productId);
    setIsBrowseStockOpen(false);
  }


  if (!processId) return null;

  return (
    <>
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Gestionar Repuestos para Orden #{processId}</DialogTitle>
          <DialogDescription>
            Añade repuestos desde tu stock o regístralos como un compromiso de pago si necesitas comprarlos.
          </DialogDescription>
        </DialogHeader>
        <div className="grid md:grid-cols-2 gap-8 py-4">
            {/* Parte para comprar */}
            <div className="space-y-4 p-4 rounded-lg border">
                <h3 className="font-semibold flex items-center gap-2"><ShoppingCart className="h-5 w-5 text-amber-500" /> Repuestos a Comprar</h3>
                <div className="space-y-2">
                    <Label htmlFor="part-buy-name">Nombre del Repuesto</Label>
                    <Input id="part-buy-name" value={partToBuyName} onChange={e => setPartToBuyName(e.target.value)} placeholder="Ej: Batería iPhone 15" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="part-buy-cost">Coste Estimado ({currencySymbol})</Label>
                    <Input id="part-buy-cost" type="number" value={partToBuyCost} onChange={e => setPartToBuyCost(e.target.value)} placeholder="Ej: 45.50" />
                </div>
                <Button onClick={handleAddCommitment} className="w-full">
                    <PlusCircle className="mr-2 h-4 w-4" /> Añadir como Compromiso de Pago
                </Button>
            </div>

            {/* Parte desde stock */}
            <div className="space-y-4 p-4 rounded-lg border">
                 <h3 className="font-semibold flex items-center gap-2"><PackagePlus className="h-5 w-5 text-green-500"/> Usar Repuestos del Stock</h3>
                 <div className="flex items-center gap-2">
                     <Input value={partIdSearch} onChange={e => setPartIdSearch(e.target.value)} placeholder="Buscar por ID de producto..." />
                     <Button size="icon" variant="outline" onClick={handleSearchProduct}><Search className="h-4 w-4"/></Button>
                     <Button size="icon" variant="outline" onClick={() => setIsBrowseStockOpen(true)}><List className="h-4 w-4"/></Button>
                 </div>
                 {foundProduct && (
                     <div className="p-3 bg-muted/50 rounded-md space-y-3">
                         <p className="font-medium text-sm">{foundProduct.name}</p>
                         <p className="text-xs">Disponibles: {foundProduct.stock} | Precio Venta: {currencySymbol}{foundProduct.price.toFixed(2)}</p>
                         <div className="flex items-center gap-2">
                             <Label htmlFor="stock-qty">Cantidad:</Label>
                             <Input id="stock-qty" type="number" value={stockQuantity} onChange={e => setStockQuantity(parseInt(e.target.value) || 1)} className="w-20 h-8" min="1" max={foundProduct.stock} />
                             <Button size="sm" onClick={handleAddPartFromStock}>Añadir</Button>
                         </div>
                     </div>
                 )}
                 <Separator />
                 <div className="space-y-2">
                    <Label>Repuestos a utilizar:</Label>
                    {partsFromStock.length > 0 ? (
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                            {partsFromStock.map(p => (
                                <div key={p.product.id} className="flex justify-between items-center text-sm bg-secondary/20 p-2 rounded-md">
                                    <span>{p.product.name} (x{p.quantity})</span>
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium">{currencySymbol}{(p.product.price * p.quantity).toFixed(2)}</span>
                                        <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => handleRemovePartFromStock(p.product.id)}>
                                            <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : <p className="text-sm text-muted-foreground text-center py-2">Ningún repuesto añadido.</p>}
                 </div>
            </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleConfirmUsage}>Confirmar Uso y Descontar Stock</Button>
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

    