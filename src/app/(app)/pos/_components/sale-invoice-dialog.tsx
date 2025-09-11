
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
import { Separator } from "@/components/ui/separator";
import { CurrencyContext } from "@/context/currency-context";
import { useContext, useState } from "react";
import { Smartphone, Printer } from "lucide-react";
import { WorkshopContext } from "@/context/workshop-context";
import { Product } from "@/context/products-context";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type CartItem = {
    product: Product;
    quantity: number;
};

interface SaleInvoiceDialogProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    cart: CartItem[];
    subtotal: number;
    tax: number;
    total: number;
    taxPercentage: number;
    enableTax: boolean;
}
  
export function SaleInvoiceDialog({ isOpen, onOpenChange, cart, subtotal, tax, total, taxPercentage, enableTax }: SaleInvoiceDialogProps) {
    const { currencySymbol } = useContext(CurrencyContext);
    const { workshopInfo } = useContext(WorkshopContext);
    const [clientName, setClientName] = useState("Cliente General");
    const [clientId, setClientId] = useState("");


    if (cart.length === 0) return null;

    const handlePrint = () => {
        window.print();
    }

    return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader className="sr-only print:hidden">
             <DialogTitle>Factura de Venta</DialogTitle>
             <DialogDescription>
                Detalles de la factura para la venta actual.
             </DialogDescription>
          </DialogHeader>
          <div className="printable-area p-8" id="invoice-to-print">
            <header className="flex justify-between items-start mb-8">
              <div>
                <h1 className="text-4xl font-bold text-gray-800">FACTURA</h1>
                <p className="text-gray-500">Nº: VENTA-{Date.now()}</p>
              </div>
              <div className="text-right">
                 {workshopInfo.logo ? (
                   <img src={workshopInfo.logo} alt="Logo del taller" className="h-16 w-auto object-contain" />
                 ) : (
                   <Smartphone className="h-10 w-10 text-primary mb-2" />
                 )}
              </div>
            </header>

            <div className="grid grid-cols-2 gap-8 mb-8">
                <div>
                    <h2 className="font-semibold text-gray-700 mb-2 border-b pb-1">DATOS DEL CLIENTE</h2>
                    <div className="space-y-2 print:hidden">
                        <Label htmlFor="client-name">Nombre Cliente</Label>
                        <Input id="client-name" value={clientName} onChange={e => setClientName(e.target.value)} />
                        <Label htmlFor="client-id">Cédula/ID</Label>
                        <Input id="client-id" value={clientId} onChange={e => setClientId(e.target.value)} />
                    </div>
                    <div className="hidden print:block">
                        <p className="font-bold">{clientName || 'Cliente General'}</p>
                        {clientId && <p>C.C/ID: {clientId}</p>}
                    </div>
                </div>
                 <div>
                    <h2 className="font-semibold text-gray-700 mb-2 border-b pb-1">DATOS DE LA EMPRESA</h2>
                    <p className="font-bold">{workshopInfo.name}</p>
                    <p>{workshopInfo.socialMedia}</p>
                    <p>{workshopInfo.phone}</p>
                    <p>{workshopInfo.address}</p>
                </div>
            </div>

            <table className="w-full mb-8">
                <thead>
                    <tr className="bg-gray-100">
                        <th className="text-left p-2 font-semibold text-gray-600">Detalle</th>
                        <th className="text-center p-2 font-semibold text-gray-600">Cantidad</th>
                        <th className="text-right p-2 font-semibold text-gray-600">Precio Unitario</th>
                        <th className="text-right p-2 font-semibold text-gray-600">Total</th>
                    </tr>
                </thead>
                <tbody>
                    {cart.map(item => (
                         <tr key={item.product.id}>
                            <td className="p-2 border-b align-top">
                               <p className="font-medium">{item.product.name}</p>
                               <p className="text-muted-foreground text-sm">ID: {item.product.id}</p>
                            </td>
                            <td className="text-center p-2 border-b align-top">{item.quantity}</td>
                            <td className="text-right p-2 border-b align-top">{currencySymbol}{item.product.price.toFixed(2)}</td>
                            <td className="text-right p-2 border-b align-top">{currencySymbol}{(item.product.price * item.quantity).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            
            <div className="flex justify-end mb-8">
                <div className="w-full max-w-xs space-y-2 text-gray-700">
                    <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>{currencySymbol}{subtotal.toFixed(2)}</span>
                    </div>
                    {enableTax && (
                         <div className="flex justify-between">
                            <span>Impuestos ({taxPercentage}%)</span>
                            <span>{currencySymbol}{tax.toFixed(2)}</span>
                        </div>
                    )}
                    <Separator />
                    <div className="flex justify-between font-bold text-lg text-black">
                        <span>TOTAL</span>
                        <span>{currencySymbol}{total.toFixed(2)}</span>
                    </div>
                </div>
            </div>

            <footer className="text-center text-gray-500 text-xs pt-4 border-t">
                {workshopInfo.name} - {workshopInfo.socialMedia}
            </footer>
          </div>
          <DialogFooter className="non-printable">
            <Button onClick={handlePrint}>
                <Printer className="mr-2 h-4 w-4" />
                Imprimir
            </Button>
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cerrar</Button>
          </DialogFooter>
          <style jsx global>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    .printable-area, .printable-area * {
                        visibility: visible;
                    }
                    .printable-area {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                    }
                    .non-printable, .print\\:hidden {
                        display: none;
                    }
                    .print\\:block {
                        display: block;
                    }
                }
            `}</style>
        </DialogContent>
      </Dialog>
    );
  }
