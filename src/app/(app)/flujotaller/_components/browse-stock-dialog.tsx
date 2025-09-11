
"use client";

import { useState, useContext, useMemo } from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ProductsContext, Product } from "@/context/products-context";
import { CurrencyContext } from "@/context/currency-context";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface BrowseStockDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onProductSelect: (productId: string) => void;
}

export function BrowseStockDialog({ isOpen, onOpenChange, onProductSelect }: BrowseStockDialogProps) {
  const { products } = useContext(ProductsContext);
  const { currencySymbol } = useContext(CurrencyContext);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const term = searchTerm.toLowerCase();
      return (
        product.name.toLowerCase().includes(term) ||
        product.id.toLowerCase().includes(term)
      );
    });
  }, [products, searchTerm]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Explorar Stock de Repuestos</DialogTitle>
          <DialogDescription>
            Busca y selecciona un repuesto de tu inventario.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                    placeholder="Buscar por nombre o ID..." 
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <ScrollArea className="h-96">
                <div className="space-y-3 p-1">
                    {filteredProducts.map(product => (
                        <div key={product.id} className="flex items-center gap-4 rounded-md border p-3">
                            <Image 
                                src={product.imageUrl}
                                alt={product.name}
                                width={60}
                                height={60}
                                className="h-16 w-16 rounded-md object-cover"
                            />
                            <div className="flex-1">
                                <p className="font-semibold">{product.name}</p>
                                <p className="text-sm text-muted-foreground">ID: {product.id}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <Badge variant="secondary">Stock: {product.stock}</Badge>
                                    <Badge variant="outline">
                                        {currencySymbol}{product.price.toFixed(2)}
                                    </Badge>
                                </div>
                            </div>
                            <Button size="sm" onClick={() => onProductSelect(product.id)} disabled={product.stock === 0}>
                                {product.stock > 0 ? "Seleccionar" : "Agotado"}
                            </Button>
                        </div>
                    ))}
                </div>
            </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
