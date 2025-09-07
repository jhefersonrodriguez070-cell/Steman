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
import { Product } from "@/context/products-context";
import { CurrencyContext } from "@/context/currency-context";
import { useContext } from "react";
import Image from "next/image";

interface ViewProductDialogProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    product: Product | null;
}

export function ViewProductDialog({ isOpen, onOpenChange, product }: ViewProductDialogProps) {
    const { currencySymbol } = useContext(CurrencyContext);

    if (!product) return null;

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('es-ES').format(date);
    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{product.name}</DialogTitle>
                    <DialogDescription>ID: {product.id}</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="flex justify-center">
                        <Image
                            src={product.imageUrl}
                            alt={product.name}
                            width={200}
                            height={200}
                            data-ai-hint={product.aiHint}
                            className="rounded-lg object-cover"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                        <div>
                            <p className="font-medium text-muted-foreground">Categoría</p>
                            <p>{product.category}</p>
                        </div>
                        <div>
                            <p className="font-medium text-muted-foreground">Stock</p>
                            <p>{product.stock} unidades</p>
                        </div>
                        <div>
                            <p className="font-medium text-muted-foreground">Precio Factura</p>
                            <p>{currencySymbol}{product.invoicePrice.toFixed(2)}</p>
                        </div>
                        <div>
                            <p className="font-medium text-muted-foreground">Precio Venta</p>
                            <p>{currencySymbol}{product.price.toFixed(2)}</p>
                        </div>
                         <div>
                            <p className="font-medium text-muted-foreground">Ubicación</p>
                            <p>{product.location}</p>
                        </div>
                        <div>
                            <p className="font-medium text-muted-foreground">Fecha de Compra</p>
                            <p>{formatDate(product.createdAt)}</p>
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button onClick={() => onOpenChange(false)}>Cerrar</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
