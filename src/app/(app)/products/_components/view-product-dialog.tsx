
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
import React, { useContext, useEffect, useState } from "react";
import Image from "next/image";
import { Link, Edit, Save, X } from "lucide-react";
import NextLink from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { productCategories } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";


interface ViewProductDialogProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    product: Product | null;
    onUpdate: (product: Product) => void;
}

export function ViewProductDialog({ isOpen, onOpenChange, product, onUpdate }: ViewProductDialogProps) {
    const { currencySymbol } = useContext(CurrencyContext);
    const [isEditing, setIsEditing] = useState(false);
    const [editableProduct, setEditableProduct] = useState<Partial<Product>>({});
    const { toast } = useToast();

    useEffect(() => {
        if (product) {
            setEditableProduct({
                category: product.category,
                location: product.location,
            });
        }
        setIsEditing(false); // Reset editing state when dialog opens or product changes
    }, [product, isOpen]);

    if (!product) return null;

    const handleSave = () => {
        const updatedProduct: Product = {
            ...product,
            ...editableProduct
        };
        onUpdate(updatedProduct);
        setIsEditing(false);
        toast({
            title: "Producto Actualizado",
            description: "Los cambios se han guardado correctamente.",
        });
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const adjustedDate = new Date(date.valueOf() + date.getTimezoneOffset() * 60 * 1000);
        return new Intl.DateTimeFormat('es-ES', { year: 'numeric', month: 'long', day: 'numeric' }).format(adjustedDate);
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setEditableProduct(prev => ({ ...prev, [name]: value }));
    }

    const handleSelectChange = (name: 'category' | 'location', value: string) => {
        setEditableProduct(prev => ({ ...prev, [name]: value }));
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
                            <Label className="font-medium text-muted-foreground">Categoría</Label>
                            {isEditing ? (
                                <Select onValueChange={(value) => handleSelectChange('category', value)} defaultValue={editableProduct.category}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecciona una categoría" />
                                    </SelectTrigger>
                                    <SelectContent>
                                    {productCategories.map((cat) => (
                                        <SelectItem key={cat} value={cat}>
                                        {cat}
                                        </SelectItem>
                                    ))}
                                    </SelectContent>
                                </Select>
                            ) : (
                                <p>{product.category}</p>
                            )}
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
                            <p className="font-semibold text-green-600">{currencySymbol}{product.price.toFixed(2)}</p>
                        </div>
                         <div>
                            <Label className="font-medium text-muted-foreground">Ubicación</Label>
                             {isEditing ? (
                                <Input name="location" value={editableProduct.location || ''} onChange={handleInputChange} />
                             ) : (
                                <p>{product.location}</p>
                             )}
                        </div>
                        <div>
                            <p className="font-medium text-muted-foreground">Fecha de Compra</p>
                            <p>{formatDate(product.createdAt)}</p>
                        </div>
                         {product.purchaseLink && (
                            <div className="col-span-2">
                                <p className="font-medium text-muted-foreground">Link de Compra</p>
                                <NextLink href={product.purchaseLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary hover:underline">
                                    <Link className="h-3 w-3" />
                                    <span className="truncate">{product.purchaseLink}</span>
                                </NextLink>
                            </div>
                        )}
                        {product.description && (
                            <div className="col-span-2">
                                <p className="font-medium text-muted-foreground">Detalles</p>
                                <p className="text-muted-foreground">{product.description}</p>
                            </div>
                        )}
                    </div>
                </div>
                <DialogFooter>
                    {isEditing ? (
                        <>
                         <Button variant="ghost" onClick={() => setIsEditing(false)}>
                            <X className="mr-2 h-4 w-4" />
                            Cancelar
                         </Button>
                         <Button onClick={handleSave}>
                            <Save className="mr-2 h-4 w-4" />
                            Guardar
                         </Button>
                        </>
                    ) : (
                        <>
                        <Button variant="outline" onClick={() => setIsEditing(true)}>
                            <Edit className="mr-2 h-4 w-4"/>
                            Editar
                        </Button>
                        <Button onClick={() => onOpenChange(false)}>Cerrar</Button>
                        </>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

    