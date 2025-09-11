
"use client";

import Image from "next/image";
import { useContext, useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, PlusCircle, Copy, AlertTriangle, HardHat } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CurrencyContext } from "@/context/currency-context";
import { ProductsContext, Product } from "@/context/products-context";
import { NewProductDialog } from "./_components/new-product-dialog";
import { ViewProductDialog } from "./_components/view-product-dialog";
import { BarcodeDialog } from "./_components/barcode-dialog";
import { useToast } from "@/hooks/use-toast";
import { productCategories } from "@/lib/data";
import { cn } from "@/lib/utils";
import { LowStockDialog } from "./_components/low-stock-dialog";
import { ManageToolsDialog } from "./_components/manage-tools-dialog";

export default function ProductsPage() {
  const { currencySymbol } = useContext(CurrencyContext);
  const { products, addProduct, updateProduct } = useContext(ProductsContext);
  const [isNewProductDialogOpen, setIsNewProductDialogOpen] = useState(false);
  const [isViewProductDialogOpen, setIsViewProductDialogOpen] = useState(false);
  const [isBarcodeDialogOpen, setIsBarcodeDialogOpen] = useState(false);
  const [isLowStockDialogOpen, setIsLowStockDialogOpen] = useState(false);
  const [isManageToolsOpen, setIsManageToolsOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const { toast } = useToast();

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        if (selectedCategory === "all") return true;
        return product.category === selectedCategory;
      })
      .filter((product) => {
        const term = searchTerm.toLowerCase();
        return (
          product.name.toLowerCase().includes(term) ||
          product.id.toLowerCase().includes(term)
        );
      });
  }, [products, searchTerm, selectedCategory]);
  
  const lowStockProducts = useMemo(() => {
    return products.filter(p => p.stock <= 10);
  }, [products]);


  const getStockBadgeVariant = (stock: number): "destructive" | "secondary" | "default" => {
    if (stock === 0) return "destructive";
    if (stock < 10) return "secondary"; // Will look orange/yellow
    return "default"; // Will look green
  };

  const getStockLabel = (stock: number) => {
    if (stock === 0) return "Agotado";
    if (stock < 10) return "Bajo Stock";
    return "En Stock";
  };

  const handleViewDetails = (product: Product) => {
    setSelectedProduct(product);
    setIsViewProductDialogOpen(true);
  }

  const handleCopyToClipboard = (id: string) => {
    const numericId = id.split('-')[1] || id;
    navigator.clipboard.writeText(numericId);
    toast({
      title: "ID Copiado",
      description: `El ID "${numericId}" ha sido copiado al portapapeles.`,
    })
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-headline text-3xl font-bold">
            Catálogo de Repuestos
          </h1>
          <p className="text-muted-foreground">
            Explora y gestiona el inventario de repuestos para celulares.
          </p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" onClick={() => setIsLowStockDialogOpen(true)}>
                <AlertTriangle className="mr-2 h-4 w-4" />
                Stock Bajo ({lowStockProducts.length})
            </Button>
           <Button variant="outline" onClick={() => setIsManageToolsOpen(true)}>
                <HardHat className="mr-2 h-4 w-4" />
                Equipos de Trabajo
            </Button>
           <Button variant="outline" onClick={() => setIsBarcodeDialogOpen(true)}>
                Código de barras
            </Button>
           <Button onClick={() => setIsNewProductDialogOpen(true)}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Añadir Repuesto
            </Button>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar por nombre o ID..." 
            className="pl-10" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Categoría" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                {productCategories.map(category => (
                    <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
            </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredProducts.map((product) => (
          <Card key={product.id} className="flex flex-col overflow-hidden transition-all hover:shadow-lg">
            <CardHeader className="p-0">
              <Image
                src={product.imageUrl}
                alt={product.name}
                width={400}
                height={300}
                data-ai-hint={product.aiHint}
                className="h-48 w-full object-cover"
              />
            </CardHeader>
            <CardContent className="flex-1 p-4">
              <div className="flex items-start justify-between">
                <CardTitle className="text-base font-semibold leading-tight pr-2">{product.name}</CardTitle>
                <Badge 
                  className={cn(
                    getStockBadgeVariant(product.stock) === 'default' && 'bg-green-600/90 text-white',
                    getStockBadgeVariant(product.stock) === 'secondary' && 'bg-amber-500/90 text-white',
                  )}
                >
                    {getStockLabel(product.stock)} ({product.stock})
                </Badge>
              </div>
              <CardDescription className="mt-1 text-xs">
                {product.description}
              </CardDescription>
            </CardContent>
            <CardFooter className="flex items-center justify-between p-4 pt-0">
              <div>
                  <p className="text-lg font-bold text-green-600">{currencySymbol}{product.price.toFixed(2)}</p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <span>ID: {product.id}</span>
                    <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => handleCopyToClipboard(product.id)}>
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
              </div>
              <Button variant="outline" size="sm" onClick={() => handleViewDetails(product)}>
                Ver Detalles
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
      <NewProductDialog 
        isOpen={isNewProductDialogOpen}
        onOpenChange={setIsNewProductDialogOpen}
        onSave={addProduct}
      />
      <ViewProductDialog
        isOpen={isViewProductDialogOpen}
        onOpenChange={setIsViewProductDialogOpen}
        product={selectedProduct}
        onUpdate={updateProduct}
      />
      <BarcodeDialog
        isOpen={isBarcodeDialogOpen}
        onOpenChange={setIsBarcodeDialogOpen}
        products={products}
      />
      <LowStockDialog
        isOpen={isLowStockDialogOpen}
        onOpenChange={setIsLowStockDialogOpen}
        products={lowStockProducts}
      />
       <ManageToolsDialog
        isOpen={isManageToolsOpen}
        onOpenChange={setIsManageToolsOpen}
      />
    </div>
  );
}
