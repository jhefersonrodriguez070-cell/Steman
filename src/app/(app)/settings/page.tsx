
"use client"

import { useState, useContext, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Upload, Palette, Coins, Save, UserPlus, Trash2, Edit, Check, Settings as SettingsIcon, Workflow } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CurrencyContext, currencies } from "@/context/currency-context"
import { useToast } from "@/hooks/use-toast"
import { Input } from "@/components/ui/input"
import { WorkshopContext } from "@/context/workshop-context"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { SettingsContext } from "@/context/settings-context"
import { Switch } from "@/components/ui/switch"

export default function SettingsPage() {
  const { currency, setCurrency } = useContext(CurrencyContext);
  const { workshopInfo, setWorkshopInfo, isEditing, setIsEditing } = useContext(WorkshopContext);
  const { 
    technicians, setTechnicians, 
    dailyGoal, setDailyGoal, 
    workflowProcessLimit, setWorkflowProcessLimit,
    enableTax, setEnableTax,
    taxPercentage, setTaxPercentage,
    enableDiscount, setEnableDiscount,
  } = useContext(SettingsContext);
  const { toast } = useToast();
  const [newTechnician, setNewTechnician] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddTechnician = () => {
    if (newTechnician.trim() && !technicians.includes(newTechnician.trim())) {
      const updatedTechnicians = [...technicians, newTechnician.trim()];
      setTechnicians(updatedTechnicians);
      setNewTechnician("");
    }
  };

  const handleRemoveTechnician = (techToRemove: string) => {
    const updatedTechnicians = technicians.filter(tech => tech !== techToRemove);
    setTechnicians(updatedTechnicians);
  };
  
  const handleWorkshopInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setWorkshopInfo(prev => ({ ...prev, [name]: value }));
  }

  const handleLogoUploadClick = () => {
    if (isEditing) {
        fileInputRef.current?.click();
    }
  }

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setWorkshopInfo(prev => ({...prev, logo: reader.result as string}));
      }
      reader.readAsDataURL(file);
    }
  }

  const handleApplyWorkshopChanges = () => {
    setIsEditing(false);
    toast({
        title: "¡Éxito!",
        description: "Datos del taller actualizados.",
    });
  }

  const handleSaveChanges = () => {
    toast({
        title: "¡Éxito!",
        description: "Cambios guardados correctamente!",
    })
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold">Ajustes</h1>
        <p className="text-muted-foreground">
          Personaliza la apariencia y configuración de tu taller.
        </p>
      </div>

       <Card>
        <CardHeader>
          <CardTitle>Datos del Taller</CardTitle>
          <CardDescription>
            Información que aparecerá en tus facturas y documentos.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
                <div className={cn("w-24 h-24 bg-muted rounded-md flex items-center justify-center overflow-hidden transition-all", isEditing && "ring-2 ring-primary ring-offset-2")}>
                    {workshopInfo.logo ? <img src={workshopInfo.logo} alt="Logo" className="object-cover h-full w-full" /> : <span className="text-muted-foreground text-xs">Logo</span>}
                </div>
                <Button variant="outline" onClick={handleLogoUploadClick} disabled={!isEditing}>
                    <Upload className="mr-2 h-4 w-4" />
                    Cambiar Logo
                </Button>
                <input type="file" ref={fileInputRef} onChange={handleLogoFileChange} className="hidden" accept="image/*" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Nombre del Taller</Label>
                    <Input id="name" name="name" value={workshopInfo.name} onChange={handleWorkshopInfoChange} placeholder="Ej: TecnoTaller" disabled={!isEditing} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="ownerName">Nombre del Responsable</Label>
                    <Input id="ownerName" name="ownerName" value={workshopInfo.ownerName} onChange={handleWorkshopInfoChange} placeholder="Ej: Juan Pérez" disabled={!isEditing}/>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="phone">Teléfono</Label>
                    <Input id="phone" name="phone" value={workshopInfo.phone} onChange={handleWorkshopInfoChange} placeholder="Ej: 911-234-5678" disabled={!isEditing}/>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="address">Dirección y Ciudad</Label>
                    <Input id="address" name="address" value={workshopInfo.address} onChange={handleWorkshopInfoChange} placeholder="Ej: Calle Ficticia 123, Ciudad" disabled={!isEditing}/>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="socialMedia">Email o Red Social</Label>
                    <Input id="socialMedia" name="socialMedia" value={workshopInfo.socialMedia} onChange={handleWorkshopInfoChange} placeholder="Ej: hola@tecnotaller.es" disabled={!isEditing}/>
                </div>
            </div>
        </CardContent>
        <CardFooter>
            {isEditing ? (
                <Button onClick={handleApplyWorkshopChanges}>
                    <Check className="mr-2 h-4 w-4" />
                    Aplicar Cambios
                </Button>
            ) : (
                <Button onClick={() => setIsEditing(true)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Editar Datos
                </Button>
            )}
        </CardFooter>
      </Card>
      
      <Separator />

      <div className="grid md:grid-cols-2 gap-8">
            <Card>
                <CardHeader>
                <CardTitle>Ajustes Generales y de Venta</CardTitle>
                <CardDescription>
                    Parámetros para la moneda, metas, flujo de trabajo y el punto de venta.
                </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center gap-4">
                        <Coins className="h-8 w-8 text-muted-foreground" />
                        <div className="w-64">
                             <Label>Moneda Principal</Label>
                            <Select value={currency} onValueChange={setCurrency}>
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar moneda" />
                            </SelectTrigger>
                            <SelectContent>
                                {Object.entries(currencies).map(([key, value]) => (
                                <SelectItem key={key} value={key}>
                                    {value.name} ({key})
                                </SelectItem>
                                ))}
                            </SelectContent>
                            </Select>
                        </div>
                    </div>
                     <Separator />
                    <div className="space-y-2">
                        <Label htmlFor="dailyGoal">Meta de Ingresos Diarios</Label>
                        <Input 
                            id="dailyGoal" 
                            type="number" 
                            value={dailyGoal}
                            onChange={(e) => setDailyGoal(parseFloat(e.target.value) || 0)}
                            className="w-48"
                        />
                    </div>
                    <Separator />
                    <div className="space-y-4">
                        <div className="flex items-start gap-4">
                            <Workflow className="h-8 w-8 text-muted-foreground mt-2" />
                            <div className="space-y-2 flex-1">
                                <Label htmlFor="workflowLimit">Límite de procesos activos</Label>
                                <Input 
                                    id="workflowLimit"
                                    type="number"
                                    min="1"
                                    value={workflowProcessLimit}
                                    onChange={(e) => setWorkflowProcessLimit(parseInt(e.target.value) || 1)}
                                    className="w-32"
                                />
                            </div>
                        </div>
                         <div className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                            <div className="space-y-0.5">
                                <Label>Habilitar campo de descuento en POS</Label>
                            </div>
                            <Switch
                                checked={enableDiscount}
                                onCheckedChange={setEnableDiscount}
                            />
                        </div>
                         <div className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                            <div className="space-y-0.5">
                                <Label>Habilitar impuestos en POS</Label>
                            </div>
                            <Switch
                                checked={enableTax}
                                onCheckedChange={setEnableTax}
                            />
                        </div>
                        {enableTax && (
                            <div className="space-y-2 pl-4">
                                <Label htmlFor="taxPercentage">Porcentaje de Impuesto (%)</Label>
                                <Input 
                                    id="taxPercentage"
                                    type="number"
                                    value={taxPercentage}
                                    onChange={(e) => setTaxPercentage(parseFloat(e.target.value) || 0)}
                                    className="w-32"
                                />
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                <CardTitle>Gestión de Técnicos</CardTitle>
                <CardDescription>Añade o elimina técnicos de la lista disponible.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                    <Input 
                    placeholder="Nombre del nuevo técnico" 
                    value={newTechnician}
                    onChange={(e) => setNewTechnician(e.target.value)}
                    />
                    <Button onClick={handleAddTechnician}>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Añadir
                    </Button>
                </div>
                <div className="space-y-2 rounded-md border p-4 h-64 overflow-y-auto">
                    <h4 className="font-medium text-sm">Técnicos Actuales</h4>
                    {technicians.length > 0 ? (
                    <ul className="space-y-2">
                        {technicians.map(tech => (
                        <li key={tech} className="flex items-center justify-between">
                            <span>{tech}</span>
                            <Button variant="ghost" size="icon" onClick={() => handleRemoveTechnician(tech)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                        </li>
                        ))}
                    </ul>
                    ) : (
                    <p className="text-sm text-muted-foreground">No hay técnicos añadidos.</p>
                    )}
                </div>
                </CardContent>
            </Card>
       </div>

       <div className="mt-4 flex justify-end">
        <Button size="lg" onClick={handleSaveChanges}>
          <Save className="mr-2 h-5 w-5" />
          Guardar Cambios Generales
        </Button>
      </div>

    </div>
  )
}

    