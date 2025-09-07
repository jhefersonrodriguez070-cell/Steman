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
import { Printer } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface BarcodeDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  products: Product[];
}

export function BarcodeDialog({ isOpen, onOpenChange, products }: BarcodeDialogProps) {

  const handlePrint = () => {
    // This is a placeholder. In a real app, this would trigger a
    // more sophisticated printing layout.
    window.print();
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Generar Códigos de Barras</DialogTitle>
          <DialogDescription>
            Listado de productos para la impresión de etiquetas y códigos de barras.
          </DialogDescription>
        </DialogHeader>
        <div className="printable-barcodes">
          <ScrollArea className="h-96">
            <div className="grid grid-cols-1 gap-4 p-4">
              {products.map((product) => (
                <div key={product.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="text-sm font-semibold">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.category} - ID: {product.id}</p>
                  </div>
                  <div className="text-center">
                    {/* Placeholder for actual barcode component */}
                    <div className="h-12 w-32 bg-gray-200 flex items-center justify-center">
                        <p className="text-xs text-gray-500">Código de Barras</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
        <DialogFooter>
          <Button onClick={handlePrint} variant="outline">
            <Printer className="mr-2 h-4 w-4"/>
            Imprimir Códigos
          </Button>
        </DialogFooter>
        <style jsx global>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    .printable-barcodes, .printable-barcodes * {
                        visibility: visible;
                    }
                    .printable-barcodes {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                    }
                }
            `}</style>
      </DialogContent>
    </Dialog>
  );
}
