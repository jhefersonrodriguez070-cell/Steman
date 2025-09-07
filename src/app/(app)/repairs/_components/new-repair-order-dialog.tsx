"use client";

import { useState, useContext } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  commonFailures,
  phoneBrands,
  phoneColors,
  repairStatuses,
  paymentStatuses,
  deviceLocations,
} from "@/lib/data";
import { PlusCircle } from "lucide-react";
import { Combobox } from "./combobox";
import { CurrencyContext } from "@/context/currency-context";

const formSchema = z.object({
  customerName: z.string().min(1, "El nombre del cliente es requerido."),
  failures: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "Debes seleccionar al menos una falla.",
  }),
  brand: z.string().min(1, "La marca es requerida."),
  model: z.string().min(1, "El modelo es requerido."),
  color: z.string().min(1, "El color es requerido."),
  status: z.string().min(1, "El estado es requerido."),
  paymentStatus: z.string().min(1, "El estado de valor es requerido."),
  depositAmount: z.coerce.number().optional(),
  repairCost: z.coerce.number().min(0, "El coste debe ser un número positivo."),
  location: z.string().min(1, "La ubicación es requerida."),
});

type NewRepairOrderFormValues = z.infer<typeof formSchema>;

interface NewRepairOrderDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function NewRepairOrderDialog({
  isOpen,
  onOpenChange,
}: NewRepairOrderDialogProps) {
  const [autoClose, setAutoClose] = useState(true);
  const { currency } = useContext(CurrencyContext);

  const form = useForm<NewRepairOrderFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customerName: "",
      failures: [],
      brand: "",
      model: "",
      color: "",
      status: "En cola de espera",
      paymentStatus: "PENDIENTE",
      repairCost: 0,
      depositAmount: undefined,
      location: "NO UBICADO",
    },
  });

  const paymentStatus = form.watch("paymentStatus");

  function onSubmit(data: NewRepairOrderFormValues) {
    console.log(data);
    if (autoClose) {
      onOpenChange(false);
    }
    form.reset();
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Crear Nueva Orden de Reparación</DialogTitle>
          <DialogDescription>
            Completa los detalles para registrar una nueva orden de trabajo.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <ScrollArea className="h-[60vh] pr-6">
              <div className="space-y-6 p-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-6">
                         <FormField
                            control={form.control}
                            name="customerName"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Nombre del Cliente</FormLabel>
                                <FormControl>
                                    <Input placeholder="Ej: Juan Pérez" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                        <div className="grid grid-cols-2 gap-6">
                             <FormField
                                control={form.control}
                                name="brand"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Marca</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                        <SelectValue placeholder="Selecciona una marca" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {phoneBrands.map((brand) => (
                                        <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                                        ))}
                                    </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="model"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Modelo</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ej: iPhone 13 Pro" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <FormField
                            control={form.control}
                            name="color"
                            render={({ field }) => (
                                <FormItem className="flex flex-col">
                                <FormLabel>Color</FormLabel>
                                 <Combobox
                                    options={phoneColors.map(color => ({label: color, value: color}))}
                                    value={field.value}
                                    onChange={field.onChange}
                                    placeholder="Selecciona o escribe un color..."
                                    searchPlaceholder="Buscar color..."
                                    notFoundMessage="No se encontró el color."
                                />
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                     <FormField
                        control={form.control}
                        name="failures"
                        render={() => (
                            <FormItem>
                            <FormLabel>Falla(s) del Equipo</FormLabel>
                            <FormDescription>Selecciona una o varias fallas comunes.</FormDescription>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 rounded-md border p-4 max-h-60 overflow-y-auto">
                                {commonFailures.map((item) => (
                                <FormField
                                    key={item.id}
                                    control={form.control}
                                    name="failures"
                                    render={({ field }) => {
                                    return (
                                        <FormItem
                                        key={item.id}
                                        className="flex flex-row items-start space-x-3 space-y-0"
                                        >
                                        <FormControl>
                                            <Checkbox
                                                checked={field.value?.includes(item.id)}
                                                onCheckedChange={(checked) => {
                                                return checked
                                                    ? field.onChange([...field.value, item.id])
                                                    : field.onChange(
                                                        field.value?.filter(
                                                        (value) => value !== item.id
                                                        )
                                                    )
                                                }}
                                            />
                                        </FormControl>
                                        <FormLabel className="font-normal">{item.label}</FormLabel>
                                        </FormItem>
                                    )
                                    }}
                                />
                                ))}
                            </div>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                </div>
                
                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormField
                        control={form.control}
                        name="status"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Estado de la Orden</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccionar estado" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                {repairStatuses.map(status => (
                                    <SelectItem key={status} value={status}>{status}</SelectItem>
                                ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="paymentStatus"
                        render={({ field }) => (
                            <FormItem className="space-y-3">
                            <FormLabel>Estado del Valor</FormLabel>
                            <FormControl>
                                <RadioGroup
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                className="flex flex-col space-y-1"
                                >
                                {paymentStatuses.map(status => (
                                <FormItem key={status} className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                        <RadioGroupItem value={status} />
                                    </FormControl>
                                    <FormLabel className="font-normal">{status}</FormLabel>
                                </FormItem>
                                ))}
                                </RadioGroup>
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    {paymentStatus === "ABONADO" && (
                         <FormField
                            control={form.control}
                            name="depositAmount"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Monto del Abono ({currency})</FormLabel>
                                <FormControl>
                                    <Input type="number" placeholder="0.00" {...field} value={field.value ?? ""} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <FormField
                        control={form.control}
                        name="repairCost"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Coste de Reparación ({currency})</FormLabel>
                            <FormControl>
                                <Input type="number" placeholder="Ej: 85.50" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="location"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Ubicación del Equipo</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccionar ubicación" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <ScrollArea className="h-60">
                                        {deviceLocations.map(location => (
                                            <SelectItem key={location} value={location}>{location}</SelectItem>
                                        ))}
                                    </ScrollArea>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
              </div>
            </ScrollArea>
            <DialogFooter className="pt-6 pr-6">
                <div className="flex items-center space-x-2">
                    <Switch id="auto-close" checked={autoClose} onCheckedChange={setAutoClose} />
                    <Label htmlFor="auto-close">Cerrar al guardar</Label>
                </div>
              <Button type="submit">
                <PlusCircle className="mr-2 h-4 w-4" />
                Agregar Nueva Orden
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
