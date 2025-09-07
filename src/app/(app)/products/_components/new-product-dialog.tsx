
"use client";

import { useState, useContext, useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle, Upload } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { productCategories } from "@/lib/data";
import { Product } from "@/context/products-context";
import { generateUniqueId } from "@/lib/utils";
import Image from "next/image";
import { CurrencyContext } from "@/context/currency-context";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";

const formSchema = z.object({
  category: z.string().min(1, "La categoría es requerida."),
  name: z.string().min(1, "El nombre de la refacción es requerido."),
  description: z.string().optional(),
  stock: z.coerce.number().min(0, "El stock debe ser un número positivo."),
  invoicePrice: z.coerce.number().min(0, "El precio de factura debe ser un número positivo."),
  price: z.coerce.number().min(0, "El precio de venta debe ser un número positivo."),
  location: z.string().min(1, "La ubicación es requerida."),
  imageUrl: z.string().optional(),
  purchaseLink: z.string().url("Debe ser un enlace válido.").optional().or(z.literal('')),
});

type NewProductFormValues = z.infer<typeof formSchema>;

interface NewProductDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (product: Product) => void;
}

export function NewProductDialog({ isOpen, onOpenChange, onSave }: NewProductDialogProps) {
  const form = useForm<NewProductFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      category: "",
      name: "",
      description: "",
      stock: 0,
      invoicePrice: 0,
      price: 0,
      location: "",
      purchaseLink: "",
    },
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { currencySymbol } = useContext(CurrencyContext);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        form.setValue("imageUrl", reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  function onSubmit(data: NewProductFormValues) {
    const newProduct: Product = {
      id: `prod-${generateUniqueId()}`,
      aiHint: "", // Can be added later
      createdAt: new Date().toISOString(),
      ...data,
      description: data.description ?? '',
      imageUrl: imagePreview || 'https://picsum.photos/400/300',
    };
    onSave(newProduct);
    onOpenChange(false);
    form.reset();
    setImagePreview(null);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Añadir Nuevo Repuesto</DialogTitle>
          <DialogDescription>
            Completa la información para agregar una nueva refacción al catálogo.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <ScrollArea className="h-[60vh] pr-4">
              <div className="space-y-4">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-32 h-32 bg-muted rounded-md flex items-center justify-center overflow-hidden">
                        {imagePreview ? (
                            <Image src={imagePreview} alt="Vista previa" width={128} height={128} className="object-cover h-full w-full" />
                        ) : (
                            <span className="text-xs text-muted-foreground">Foto</span>
                        )}
                    </div>
                    <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                        <Upload className="mr-2 h-4 w-4"/>
                        Subir Foto
                    </Button>
                    <Input type="file" ref={fileInputRef} onChange={handleImageChange} className="hidden" accept="image/*" />
                </div>

                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Categoría</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona una categoría" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {productCategories.map((cat) => (
                            <SelectItem key={cat} value={cat}>
                              {cat}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre de la Refacción</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej: Pantalla iPhone 14 Pro" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Detalles (Opcional)</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Ej: Pantalla de reemplazo OLED, calidad original..." {...field} />
                      </FormControl>
                       <FormDescription>
                        Esta descripción se mostrará en la tarjeta del producto.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="stock"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Stock Disponible</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="invoicePrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Precio Factura ({currencySymbol})</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Precio Venta ({currencySymbol})</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                 <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ubicación de Refacción</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej: Estante B-5" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="purchaseLink"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Link de Compra (Opcional)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </ScrollArea>
            <DialogFooter>
              <Button type="submit">
                <PlusCircle className="mr-2 h-4 w-4" />
                Agregar
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
