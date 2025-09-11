
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Product } from "@/context/products-context";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";

interface LowStockDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  products: Product[];
}

export function LowStockDialog({ isOpen, onOpenChange, products }: LowStockDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Productos con Stock Bajo</DialogTitle>
          <DialogDescription>
            Listado de productos con 10 o menos unidades en stock.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-96">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Producto</TableHead>
                        <TableHead>Categoría</TableHead>
                        <TableHead className="text-right">Stock</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {products.map((product) => (
                        <TableRow key={product.id}>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <Image 
                                        src={product.imageUrl}
                                        alt={product.name}
                                        width={40}
                                        height={40}
                                        className="rounded-md object-cover h-10 w-10"
                                    />
                                    <div>
                                        <p className="font-medium">{product.name}</p>
                                        <p className="text-xs text-muted-foreground">{product.id}</p>
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell>{product.category}</TableCell>
                            <TableCell className="text-right">
                                <Badge variant="destructive">{product.stock}</Badge>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
            {products.length === 0 && <p className="text-center text-muted-foreground p-8">No hay productos con stock bajo.</p>}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
