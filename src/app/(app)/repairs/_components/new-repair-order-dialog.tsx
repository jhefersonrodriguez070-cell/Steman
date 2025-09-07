"use client";

import { useState, useContext, useEffect } from "react";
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
import { Switch } from "@/components/ui/switch";
import {
  commonFailures,
  phoneBrands,
  phoneColors,
  repairStatuses,
  paymentStatuses,
  deviceLocations,
  RepairTicket,
} from "@/lib/data";
import { PlusCircle, Save } from "lucide-react";
import { Combobox } from "./combobox";
import { CurrencyContext } from "@/context/currency-context";
import { generateUniqueId } from "@/lib/utils";
import { SettingsContext } from "@/context/settings-context";

const formSchema = z.object({
  customerName: z.string().min(1, "El nombre del cliente es requerido."),
  failures: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "Debes seleccionar al menos una falla.",
  }),
  brand: z.string().min(1, "La marca es requerida."),
  model: z.string().min(1, "El modelo es requerido."),
  color: z.string().min(1, "El color es requerido."),
  technician: z.string().min(1, "El técnico es requerido."),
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
  onSave: (data: RepairTicket) => void;
  ticketToEdit?: RepairTicket | null;
}

export function NewRepairOrderDialog({
  isOpen,
  onOpenChange,
  onSave,
  ticketToEdit,
}: NewRepairOrderDialogProps) {
  const [autoClose, setAutoClose] = useState(true);
  const { currencySymbol } = useContext(CurrencyContext);
  const { technicians } = useContext(SettingsContext);

  const isEditing = !!ticketToEdit;

  const form = useForm<NewRepairOrderFormValues>({
    resolver: zodResolver(formSchema),
  });
  
  const paymentStatus = form.watch("paymentStatus");

  useEffect(() => {
    if (isOpen) {
        if (ticketToEdit) {
            form.reset({
                customerName: ticketToEdit.customer,
                failures: ticketToEdit.issue.split(', '),
                brand: ticketToEdit.device.split(' ')[0],
                model: ticketToEdit.device.split(' ').slice(1).join(' '),
                color: ticketToEdit.color,
                technician: ticketToEdit.technician,
                status: ticketToEdit.status,
                paymentStatus: ticketToEdit.paymentStatus,
                repairCost: ticketToEdit.repairCost,
                depositAmount: ticketToEdit.depositAmount,
                location: ticketToEdit.location,
            });
        } else {
            form.reset({
                customerName: "",
                failures: [],
                brand: "",
                model: "",
                color: "",
                technician: 'Sin Asignar',
                status: "En cola de espera",
                paymentStatus: "PENDIENTE",
                repairCost: 0,
                depositAmount: undefined,
                location: "NO UBICADO",
            });
        }
    }
  }, [isOpen, ticketToEdit, form]);


  function onSubmit(data: NewRepairOrderFormValues) {
    const newTicket: RepairTicket = {
      id: ticketToEdit ? ticketToEdit.id : generateUniqueId().toString(),
      customer: data.customerName,
      device: `${data.brand} ${data.model}`,
      technician: data.technician,
      status: data.status as any,
      createdAt: ticketToEdit ? ticketToEdit.createdAt : new Date().toISOString().split('T')[0],
      issue: data.failures.join(', '),
      color: data.color,
      repairCost: data.repairCost,
      location: data.location,
      paymentStatus: data.paymentStatus as any,
      depositAmount: data.depositAmount,
    };
    onSave(newTicket);
    if (!isEditing && autoClose) {
      onOpenChange(false);
    } else if (isEditing) {
      onOpenChange(false);
    }
    form.reset();
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Orden de Reparación' : 'Crear Nueva Orden de Reparación'}</DialogTitle>
          <DialogDescription>
           {isEditing ? 'Modifica los detalles de la orden existente.' : 'Completa los detalles para registrar una nueva orden de trabajo.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <ScrollArea className="h-[60vh] pr-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 p-1">
                {/* Columna 1 */}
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

                  <FormField
                    control={form.control}
                    name="brand"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Marca</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecciona una marca" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {phoneBrands.map((brand) => (
                              <SelectItem key={brand} value={brand}>
                                {brand}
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
                    name="model"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Modelo</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Ej: iPhone 13 Pro"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="technician"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Técnico Asignado</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar técnico" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                            {technicians.map(name => (
                                <SelectItem key={name} value={name}>{name}</SelectItem>
                            ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>

                {/* Columna 2 */}
                <div className="space-y-6">
                 
                    <FormField
                    control={form.control}
                    name="failures"
                    render={() => (
                      <FormItem>
                        <FormLabel>Falla(s) del Equipo</FormLabel>
                        <FormDescription>
                          Selecciona una o varias fallas comunes.
                        </FormDescription>
                        <ScrollArea className="h-40 rounded-md border">
                        <div className="grid grid-cols-2 gap-4 p-4">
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
                                        checked={field.value?.includes(
                                          item.id
                                        )}
                                        onCheckedChange={(checked) => {
                                          return checked
                                            ? field.onChange([
                                                ...(field.value || []),
                                                item.id,
                                              ])
                                            : field.onChange(
                                                (field.value || []).filter(
                                                  (value) => value !== item.id
                                                )
                                              );
                                        }}
                                      />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      {item.label}
                                    </FormLabel>
                                  </FormItem>
                                );
                              }}
                            />
                          ))}
                        </div>
                        </ScrollArea>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="color"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Color</FormLabel>
                        <Combobox
                          options={phoneColors.map((color) => ({
                            label: color,
                            value: color,
                          }))}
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


                   <FormField
                    control={form.control}
                    name="repairCost"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Coste de Reparación ({currencySymbol})</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="Ej: 85.50" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                  
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Estado de la Orden</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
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
                                value={field.value}
                                className="flex flex-wrap gap-x-4 gap-y-2"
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
                                <FormLabel>Monto del Abono ({currencySymbol})</FormLabel>
                                <FormControl>
                                    <Input type="number" placeholder="0.00" {...field} value={field.value ?? ""} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    )}

                    <FormField
                        control={form.control}
                        name="location"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Ubicación del Equipo</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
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
                {!isEditing && (
                    <div className="flex items-center space-x-2">
                        <Switch
                        id="auto-close"
                        checked={autoClose}
                        onCheckedChange={setAutoClose}
                        />
                        <Label htmlFor="auto-close">Cerrar al guardar</Label>
                    </div>
                )}
              <Button type="submit">
                {isEditing ? <Save className="mr-2 h-4 w-4" /> : <PlusCircle className="mr-2 h-4 w-4" />}
                {isEditing ? 'Modificar Orden' : 'Agregar Nueva Orden'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}