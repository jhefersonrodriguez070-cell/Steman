"use client"

import { useContext } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Upload, Palette, Coins, Save } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CurrencyContext, currencies } from "@/context/currency-context"
import { useToast } from "@/hooks/use-toast"

const colors = [
    { name: 'Default', bg: 'bg-sky-200', primary: 'bg-rose-400' },
    { name: 'Forest', bg: 'bg-emerald-900', primary: 'bg-amber-400' },
    { name: 'Ocean', bg: 'bg-blue-800', primary: 'bg-cyan-300' },
    { name: 'Sunset', bg: 'bg-indigo-900', primary: 'bg-orange-400' },
    { name: 'Classic', bg: 'bg-gray-800', primary: 'bg-white' },
];

export default function SettingsPage() {
  const { currency, setCurrency } = useContext(CurrencyContext);
  const { toast } = useToast();

  const handleSaveChanges = () => {
    // Here you would typically save the settings to a backend or localStorage
    toast({
        title: "¡Éxito!",
        description: "Cambios aplicados correctamente!",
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
          <CardTitle>Logo del Taller</CardTitle>
          <CardDescription>
            Sube el logo de tu negocio. Se mostrará en la cabecera y en los documentos.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-4">
          <div className="w-24 h-24 bg-muted rounded-md flex items-center justify-center">
            <span className="text-muted-foreground text-xs">Logo</span>
          </div>
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Cambiar Logo
          </Button>
        </CardContent>
      </Card>
      
      <Separator />

       <Card>
        <CardHeader>
          <CardTitle>Moneda del Taller</CardTitle>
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
            {colors.map((color) => (
              <div key={color.name}>
                <button className="w-full rounded-lg border-2 border-transparent focus:border-primary focus:ring-2 focus:ring-primary/50 transition-all">
                  <div className="h-24 w-full rounded-md p-2 flex flex-col justify-between" style={{ backgroundColor: `var(--background-hsl)`}}>
                     <div className="flex justify-between items-start">
                        <div className={`w-8 h-8 rounded-full ${color.primary} border-2 border-white/50 shadow-md`}></div>
                        <Palette className="h-5 w-5 text-white/80" />
                     </div>
                     <span className="font-semibold text-white/90 text-sm self-start">{color.name}</span>
                  </div>
                </button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

       <div className="mt-4 flex justify-end">
        <Button size="lg" onClick={handleSaveChanges}>
          <Save className="mr-2 h-5 w-5" />
          Guardar Cambios
        </Button>
      </div>

    </div>
  )
}
