
"use client";

import { useState, useContext, useEffect } from "react";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ProductsContext, Product } from "@/context/products-context";
import { Search, PlusCircle, MinusCircle, X, Percent, Receipt, FileText, Barcode } from "lucide-react";
import { CurrencyContext } from "@/context/currency-context";
import { SettingsContext } from "@/context/settings-context";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { SaleInvoiceDialog } from "./_components/sale-invoice-dialog";

type CartItem = {
  product: Product;
  quantity: number;
};

export default function PosPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const { currencySymbol } = useContext(CurrencyContext);
  const { products, deductStock, getProductById } = useContext(ProductsContext);
  const { addSale, enableTax, taxPercentage, enableDiscount } = useContext(SettingsContext);
  const { toast } = useToast();
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);
  const [barcodeSearch, setBarcodeSearch] = useState("");

  useEffect(() => {
    if (barcodeSearch) {
      const product = getProductById(barcodeSearch);
      if (product) {
        addToCart(product);
        toast({ title: "Añadido", description: `${product.name} añadido al carrito.` });
      } else {
        toast({ title: "No encontrado", description: "No se encontró ningún producto con ese ID.", variant: "destructive" });
      }
      setBarcodeSearch("");
    }
  }, [barcodeSearch, getProductById]);


  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      toast({ title: "Sin Stock", description: "Este producto está agotado.", variant: "destructive" });
      return;
    }
    setCart((prevCart) => {
      const existingItem = prevCart.find(
        (item) => item.product.id === product.id
      );
      if (existingItem) {
        if (existingItem.quantity < product.stock) {
          return prevCart.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        } else {
            toast({ title: "Límite de Stock", description: `No puedes añadir más de ${product.stock} unidades.`, variant: "destructive"});
            return prevCart;
        }
      }
      return [...prevCart, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    const productInCart = cart.find(item => item.product.id === productId)?.product;
    if (productInCart && newQuantity > productInCart.stock) {
        toast({ title: "Stock Insuficiente", description: `Solo hay ${productInCart.stock} unidades disponibles.`, variant: "destructive" });
        return;
    }

    if (newQuantity <= 0) {
      setCart((prevCart) =>
        prevCart.filter((item) => item.product.id !== productId)
      );
    } else {
      setCart((prevCart) =>
        prevCart.map((item) =>
          item.product.id === productId ? { ...item, quantity: newQuantity } : item
        )
      );
    }
  };

  const subtotal = cart.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );
  const tax = enableTax ? subtotal * (taxPercentage / 100) : 0;
  const total = subtotal + tax;

  const handleFinalizeSale = () => {
    let allSucceeded = true;
    cart.forEach(item => {
      const success = deductStock(item.product.id, item.quantity);
      if(success) {
        addSale({
          id: `sale-${Date.now()}-${item.product.id}`,
          productId: item.product.id,
          productName: item.product.name,
          quantity: item.quantity,
          total: item.product.price * item.quantity,
          date: new Date().toISOString()
        })
      } else {
        allSucceeded = false;
      }
    });

    if (allSucceeded) {
      toast({ title: "Venta Finalizada", description: "El stock ha sido actualizado correctamente." });
      setCart([]);
    } else {
      toast({ title: "Error en Venta", description: "No se pudo procesar la venta para algunos artículos por falta de stock.", variant: "destructive" });
    }
  }

  const handleBarcodeSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const code = formData.get('barcode') as string;
    if (code) {
        setBarcodeSearch(code);
    }
  }

  return (
    <>
    <div className="flex flex-col gap-4 h-[calc(100vh-8rem)]">
        <div className="flex-shrink-0">
          <h1 className="font-headline text-3xl font-bold">Punto de Venta</h1>
          <p className="text-muted-foreground">
            Gestiona transacciones de venta de repuestos y accesorios.
          </p>
        </div>
        <div className="grid flex-1 grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="flex items-center gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Buscar repuesto por nombre..." className="pl-10" />
                </div>
                 <form onSubmit={handleBarcodeSubmit} className="relative w-72">
                    <Barcode className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input name="barcode" placeholder="Escanear código de barras..." className="pl-10" value={barcodeSearch} onChange={(e) => setBarcodeSearch(e.target.value)} />
                </form>
            </div>
            <ScrollArea className="flex-1 rounded-md border">
            <div className="grid grid-cols-2 gap-4 p-4 md:grid-cols-3 lg:grid-cols-4">
                {products.map((product) => (
                <Card key={product.id} className="cursor-pointer transition-all hover:shadow-md flex flex-col" onClick={() => addToCart(product)}>
                    <div className="relative">
                        <Image
                        src={product.imageUrl}
                        alt={product.name}
                        width={150}
                        height={100}
                        data-ai-hint={product.aiHint}
                        className="h-24 w-full rounded-t-lg object-cover"
                        />
                        <Badge variant={product.stock > 0 ? 'secondary' : 'destructive'} className="absolute top-1 right-1">Stock: {product.stock}</Badge>
                    </div>
                    <div className="p-2 flex-1 flex flex-col justify-between">
                        <p className="text-xs font-medium truncate">{product.name}</p>
                        <p className="text-sm font-semibold text-primary">{currencySymbol}{product.price.toFixed(2)}</p>
                    </div>
                </Card>
                ))}
            </div>
            </ScrollArea>
        </div>

        <Card className="flex flex-col">
            <CardHeader>
            <CardTitle>Carrito de Compra</CardTitle>
            <CardDescription>
                {cart.length} item(s) en el carrito
            </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 p-0">
            <ScrollArea className="h-full px-6">
                {cart.length === 0 ? (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                    El carrito está vacío
                </div>
                ) : (
                <div className="flex flex-col gap-4">
                    {cart.map((item) => (
                    <div key={item.product.id} className="flex items-center gap-4">
                        <Image
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        width={64}
                        height={64}
                        data-ai-hint={item.product.aiHint}
                        className="h-16 w-16 rounded-md object-cover"
                        />
                        <div className="flex-1">
                        <p className="font-medium">{item.product.name}</p>
                        <div className="flex items-center gap-2">
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.product.id, item.quantity - 1)}>
                                <MinusCircle className="h-4 w-4"/>
                            </Button>
                            <span className="w-4 text-center">{item.quantity}</span>
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.product.id, item.quantity + 1)}>
                                <PlusCircle className="h-4 w-4"/>
                            </Button>
                        </div>
                        </div>
                        <div className="text-right">
                        <p className="font-semibold">
                            {currencySymbol}{(item.product.price * item.quantity).toFixed(2)}
                        </p>
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground" onClick={() => updateQuantity(item.product.id, 0)}>
                            <X className="h-4 w-4"/>
                        </Button>
                        </div>
                    </div>
                    ))}
                </div>
                )}
            </ScrollArea>
            </CardContent>
            <CardFooter className="flex-col gap-4 p-6">
                {enableDiscount && (
                    <div className="flex w-full items-center gap-2">
                        <Input placeholder="Código de descuento" className="flex-1" />
                        <Button variant="outline">
                            <Percent className="mr-2 h-4 w-4" />
                            Aplicar
                        </Button>
                    </div>
                )}
                <Separator />
                <div className="w-full space-y-2 text-sm">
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
                    <div className="flex justify-between font-bold text-lg">
                        <span>Total</span>
                        <span>{currencySymbol}{total.toFixed(2)}</span>
                    </div>
                </div>
                <div className="w-full grid grid-cols-2 gap-2">
                    <Button size="lg" disabled={cart.length === 0} onClick={() => setIsInvoiceDialogOpen(true)} variant="outline">
                        <FileText className="mr-2 h-4 w-4" />
                        Factura
                    </Button>
                    <Button size="lg" disabled={cart.length === 0} onClick={handleFinalizeSale}>
                        <Receipt className="mr-2 h-4 w-4" />
                        Finalizar
                    </Button>
                </div>
            </CardFooter>
        </Card>
        </div>
    </div>
    <SaleInvoiceDialog 
        isOpen={isInvoiceDialogOpen}
        onOpenChange={setIsInvoiceDialogOpen}
        cart={cart}
        subtotal={subtotal}
        tax={tax}
        total={total}
        taxPercentage={taxPercentage}
        enableTax={enableTax}
    />
    </>
  );
}

