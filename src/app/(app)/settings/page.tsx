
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

const colorThemes = [
    { 
        name: 'Default', 
        id: 'default',
        colors: {
            '--background': '197 80% 96%',
            '--foreground': '224 71% 4%',
            '--card': '0 0% 100%',
            '--primary': '0 80% 72%',
            '--accent': '51 100% 50%',
        }
    },
    { 
        name: 'Forest', 
        id: 'forest',
        colors: {
            '--background': '120 25% 15%',
            '--foreground': '120 10% 95%',
            '--card': '120 25% 20%',
            '--primary': '140 60% 55%',
            '--accent': '100 50% 60%',
        }
    },
    { 
        name: 'Ocean', 
        id: 'ocean',
        colors: {
            '--background': '210 40% 10%',
            '--foreground': '210 30% 90%',
            '--card': '210 40% 15%',
            '--primary': '200 80% 60%',
            '--accent': '180 70% 50%',
        }
    },
     { 
        name: 'Sunset', 
        id: 'sunset',
        colors: {
            '--background': '20 15% 10%',
            '--foreground': '20 10% 90%',
            '--card': '20 15% 15%',
            '--primary': '30 90% 60%',
            '--accent': '10 80% 55%',
        }
    },
    { 
        name: 'Classic Dark', 
        id: 'classic-dark',
        colors: {
            '--background': '222 47% 11%',
            '--foreground': '210 40% 98%',
            '--card': '222 47% 13%',
            '--primary': '0 80% 72%',
            '--accent': '217 33% 17%',
        }
    },
];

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

  const applyTheme = (theme: typeof colorThemes[0]) => {
     const root = document.documentElement;
     Object.entries(theme.colors).forEach(([key, value]) => {
       root.style.setProperty(key, `hsl(${value})`);
     });

      const newColors = {
        '--background': theme.colors['--background'],
        '--foreground': theme.colors['--foreground'],
        '--card': theme.colors['--card'],
        '--card-foreground': theme.colors['--foreground'],
        '--popover': theme.colors['--card'],
        '--popover-foreground': theme.colors['--foreground'],
        '--primary': theme.colors['--primary'],
        '--primary-foreground': '0 85% 20%',
        '--secondary': '60 100% 25%',
        '--secondary-foreground': '60 40% 95%',
        '--muted': '197 50% 90%',
        '--muted-foreground': '197 20% 45%',
        '--accent': theme.colors['--accent'],
        '--accent-foreground': '51 100% 10%',
      };
      
      Object.entries(newColors).forEach(([key, value]) => {
          root.style.setProperty(key, value);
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
            <CardTitle>Moneda</CardTitle>
            <CardDescription>
                Selecciona la moneda principal para todas las transacciones y reportes.
            </CardDescription>
            </CardHeader>
            <CardContent className="flex items-center gap-4">
            <Coins className="h-8 w-8 text-muted-foreground" />
            <div className="w-64">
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
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Parámetros de Gestión</CardTitle>
                <CardDescription>Define objetivos y otros parámetros para el taller.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-2">
                    <Label htmlFor="dailyGoal">Meta de Ingresos Diarios</Label>
                    <div className="flex items-center gap-2">
                         <Input 
                            id="dailyGoal" 
                            type="number" 
                            value={dailyGoal}
                            onChange={(e) => setDailyGoal(parseFloat(e.target.value) || 0)}
                         />
                    </div>
                </div>
            </CardContent>
        </Card>
      </div>

       <Separator />

       <div className="grid md:grid-cols-2 gap-8">
            <Card>
                <CardHeader>
                <CardTitle>Ajustes de Flujo y Venta</CardTitle>
                <CardDescription>
                    Parámetros para el flujo de trabajo y el punto de venta.
                </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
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
                    <Separator />
                    <div className="space-y-4">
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
                <div className="space-y-2 rounded-md border p-4 h-32 overflow-y-auto">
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

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Paleta de Colores</CardTitle>
          <CardDescription>
            Elige un tema de color para la interfaz de la aplicación.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {colorThemes.map((theme) => (
               <Dialog key={theme.name}>
                <DialogTrigger asChild>
                    <button className="w-full rounded-lg border-2 border-transparent hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/50 transition-all">
                        <div className="h-24 w-full rounded-md p-2 flex flex-col justify-between" style={{ backgroundColor: `hsl(${theme.colors['--background']})` }}>
                            <div className="flex justify-between items-start">
                                <div className="w-8 h-8 rounded-full border-2 border-white/50 shadow-md" style={{ backgroundColor: `hsl(${theme.colors['--primary']})`}}></div>
                                <Palette className="h-5 w-5 text-white/80" />
                            </div>
                            <span className="font-semibold text-white/90 text-sm self-start">{theme.name}</span>
                        </div>
                    </button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl">
                    <DialogHeader>
                        <DialogTitle>Personalizar Tema: {theme.name}</DialogTitle>
                        <DialogDescription>Ajusta los colores a tu gusto. Los cambios se previsualizarán aquí.</DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
                        <div className="p-4 rounded-lg border bg-background flex flex-col gap-4" style={Object.fromEntries(Object.entries(theme.colors).map(([key, value]) => [key, `hsl(${value})`])) as React.CSSProperties}>
                            <div className="flex justify-between items-center p-3 rounded-md bg-card">
                                <h3 className="font-bold text-card-foreground">Ventana de Ejemplo</h3>
                                <div className="flex gap-2">
                                     <div className="w-4 h-4 rounded-full bg-muted"></div>
                                     <div className="w-4 h-4 rounded-full bg-accent"></div>
                                </div>
                            </div>
                            <p className="text-sm text-muted-foreground px-2">Este es un texto de ejemplo.</p>
                            <div className="flex gap-2 p-2">
                                <Button style={{ backgroundColor: `hsl(${theme.colors['--primary']})`}}>Botón Primario</Button>
                                <Button variant="secondary">Botón Secundario</Button>
                            </div>
                        </div>
                        <div className="space-y-4">
                             <p className="text-muted-foreground">Esta función de personalización detallada de colores se implementará en una futura actualización.</p>
                        </div>
                    </div>
                     <DialogFooter>
                        <Button onClick={() => applyTheme(theme)}>Aplicar Tema {theme.name}</Button>
                    </DialogFooter>
                </DialogContent>
               </Dialog>
            ))}
          </div>
        </CardContent>
      </Card>

       <div className="mt-4 flex justify-end">
        <Button size="lg" onClick={handleSaveChanges}>
          <Save className="mr-2 h-5 w-5" />
          Guardar Cambios Generales
        </Button>
      </div>

    </div>
  )
}
