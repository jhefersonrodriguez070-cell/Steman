
"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Wrench, PackageX, DollarSign, ArrowUpRight, BarChart3, Target, Edit, CheckCircle2, AlertCircle, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useEffect, useState, useContext } from "react";
import { CurrencyContext } from "@/context/currency-context";
import { RepairsContext } from "@/context/repairs-context";
import { SettingsContext } from "@/context/settings-context";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

export default function DashboardPage() {
    const { currencySymbol } = useContext(CurrencyContext);
    const { tickets } = useContext(RepairsContext);
    const { dailyGoal, setDailyGoal } = useContext(SettingsContext);
    const [isGoalDialogOpen, setIsGoalDialogOpen] = useState(false);
    const [isResultsDialogOpen, setIsResultsDialogOpen] = useState(false);
    const [newGoal, setNewGoal] = useState(dailyGoal.toString());
    const { toast } = useToast();

    const activeRepairs = tickets.filter(
        (t) => t.status === "En Progreso" || t.status === "En Revisión" || t.status === "En reparación"
    ).length;
    
    const today = new Date().toISOString().split('T')[0];
    const todaysTickets = tickets.filter(t => t.createdAt === today);

    const dailySales = todaysTickets.reduce((acc, ticket) => {
         if (ticket.paymentStatus === 'PAGADO') {
            return acc + ticket.repairCost;
        }
        return acc;
    }, 0);

    const totalIncome = tickets.reduce((acc, ticket) => {
        if(ticket.paymentStatus === 'PAGADO') return acc + ticket.repairCost;
        if(ticket.paymentStatus === 'ABONADO' && ticket.depositAmount) return acc + ticket.depositAmount;
        return acc;
    }, 0)

    const totalWarrantyCosts = tickets.reduce((acc, ticket) => {
        if (ticket.paymentStatus === 'GARANTIA' && ticket.warrantyCost) {
            return acc + ticket.warrantyCost;
        }
        return acc;
    }, 0);

    const netTotal = totalIncome - totalWarrantyCosts;

    const repairIncomes = tickets.filter(t => t.paymentStatus === 'PAGADO' || t.paymentStatus === 'ABONADO');
    const warrantyExpenses = tickets.filter(t => t.paymentStatus === 'GARANTIA' && t.warrantyCost && t.warrantyCost > 0);


    const handleSaveGoal = () => {
        const goal = parseFloat(newGoal);
        if(!isNaN(goal) && goal >= 0) {
            setDailyGoal(goal);
            toast({
                title: "Éxito",
                description: "Meta diaria actualizada.",
            });
            setIsGoalDialogOpen(false);
        } else {
            toast({
                title: "Error",
                description: "Por favor, introduce un número válido.",
                variant: "destructive",
            });
        }
    }
    
    const getWeeklyStats = () => {
        const now = new Date();
        const firstDayOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
        const lastDayOfWeek = new Date(now.setDate(now.getDate() - now.getDay() + 6));
        
        firstDayOfWeek.setHours(0,0,0,0);
        lastDayOfWeek.setHours(23,59,59,999);

        const weeklyTickets = tickets.filter(ticket => {
            const ticketDate = new Date(ticket.createdAt);
            return ticketDate >= firstDayOfWeek && ticketDate <= lastDayOfWeek;
        });

        const completed = weeklyTickets.filter(t => t.status === 'Completado').length;
        const pending = weeklyTickets.filter(t => t.status !== 'Completado' && t.status !== 'Cancelado').length;
        
        return { completed, pending };
    }

    const weeklyStats = getWeeklyStats();

    return (
        <div className="flex flex-col gap-8">
        <div>
            <h1 className="font-headline text-3xl font-bold">Inicio</h1>
            <p className="text-muted-foreground">
            Un resumen de la actividad de tu taller de reparación.
            </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ventas del Día</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{currencySymbol}{dailySales.toLocaleString('es-ES', {minimumFractionDigits: 2})}</div>
                <p className="text-xs text-muted-foreground">
                Ventas de órdenes pagadas hoy
                </p>
            </CardContent>
            </Card>
            <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Reparaciones Activas</CardTitle>
                <Wrench className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{activeRepairs}</div>
                <p className="text-xs text-muted-foreground">Tickets actualmente en progreso o revisión</p>
            </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Resumen Semanal</CardTitle>
                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                   <div className="space-y-2">
                     <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-green-500"/>
                        <div>
                            <p className="text-lg font-bold">{weeklyStats.completed}</p>
                            <p className="text-xs text-muted-foreground">Completadas</p>
                        </div>
                     </div>
                      <div className="flex items-center gap-2">
                        <AlertCircle className="h-5 w-5 text-amber-500"/>
                        <div>
                            <p className="text-lg font-bold">{weeklyStats.pending}</p>
                            <p className="text-xs text-muted-foreground">Pendientes</p>
                        </div>
                     </div>
                   </div>
                </CardContent>
            </Card>
            <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Ingresado</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{currencySymbol}{netTotal.toLocaleString('es-ES', {minimumFractionDigits: 2})}</div>
                 <div className="text-xs text-destructive">
                    (-{currencySymbol}{totalWarrantyCosts.toLocaleString('es-ES', {minimumFractionDigits: 2})} en egresos)
                 </div>
                <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>Meta: {currencySymbol}{dailyGoal.toLocaleString('es-ES', {minimumFractionDigits: 2})}</span>
                     <Dialog open={isGoalDialogOpen} onOpenChange={setIsGoalDialogOpen}>
                        <DialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-5 w-5">
                                <Edit className="h-3 w-3"/>
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                            <DialogTitle>Establecer Meta Diaria</DialogTitle>
                            <DialogDescription>
                                Define tu objetivo de ingresos diarios para el seguimiento.
                            </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="goal" className="text-right">
                                        Meta
                                    </Label>
                                    <Input
                                    id="goal"
                                    type="number"
                                    value={newGoal}
                                    onChange={(e) => setNewGoal(e.target.value)}
                                    className="col-span-3"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                            <Button onClick={handleSaveGoal}>Guardar Meta</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
                 <Dialog open={isResultsDialogOpen} onOpenChange={setIsResultsDialogOpen}>
                    <DialogTrigger asChild>
                         <Button variant="outline" size="sm" className="mt-4 w-full">
                            <Wallet className="mr-2 h-4 w-4" />
                            Ver Resultado
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-xl">
                        <DialogHeader>
                            <DialogTitle>Resultado Financiero</DialogTitle>
                            <DialogDescription>Desglose de ingresos y egresos del taller.</DialogDescription>
                        </DialogHeader>
                        <div className="py-4 space-y-6">
                           
                            <div>
                                <h3 className="font-semibold mb-2 flex items-center gap-2 text-green-600"><TrendingUp className="h-5 w-5"/>Ingresos por Reparaciones</h3>
                                <ScrollArea className="h-40 rounded-md border">
                                    <div className="p-4 space-y-2">
                                    {repairIncomes.length > 0 ? repairIncomes.map(ticket => (
                                        <div key={ticket.id} className="flex justify-between text-sm">
                                            <span>Orden #{ticket.id} ({ticket.customer})</span>
                                            <span className="font-medium">{currencySymbol}{ticket.paymentStatus === 'PAGADO' ? ticket.repairCost.toFixed(2) : ticket.depositAmount?.toFixed(2)}</span>
                                        </div>
                                    )) : <p className="text-sm text-muted-foreground">No hay ingresos por reparaciones.</p>}
                                    </div>
                                </ScrollArea>
                                <div className="flex justify-between font-bold text-sm mt-2 pr-2">
                                    <span>Total Reparaciones:</span>
                                    <span>{currencySymbol}{totalIncome.toFixed(2)}</span>
                                </div>
                            </div>

                            <Separator/>

                            <div>
                                <h3 className="font-semibold mb-2 flex items-center gap-2 text-destructive"><TrendingDown className="h-5 w-5"/>Egresos Totales (Garantías)</h3>
                                <ScrollArea className="h-40 rounded-md border">
                                    <div className="p-4 space-y-2">
                                    {warrantyExpenses.length > 0 ? warrantyExpenses.map(ticket => (
                                        <div key={ticket.id} className="flex justify-between text-sm">
                                            <span>Garantía Orden #{ticket.id}</span>
                                            <span className="font-medium">-{currencySymbol}{ticket.warrantyCost?.toFixed(2)}</span>
                                        </div>
                                    )) : <p className="text-sm text-muted-foreground">No hay egresos registrados.</p>}
                                    </div>
                                </ScrollArea>
                                <div className="flex justify-between font-bold text-sm mt-2 pr-2">
                                    <span>Total Egresos:</span>
                                    <span>-{currencySymbol}{totalWarrantyCosts.toFixed(2)}</span>
                                </div>
                            </div>
                           
                        </div>
                    </DialogContent>
                 </Dialog>
            </CardContent>
            </Card>
        </div>

        <div className="grid gap-8">
            <Card>
            <CardHeader>
                <CardTitle>Reparaciones Recientes</CardTitle>
                <CardDescription>
                Últimas 6 órdenes de reparación abiertas.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Dispositivo</TableHead>
                    <TableHead className="text-right">Estado</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {tickets.slice(0, 6).map((ticket) => (
                    <TableRow key={ticket.id}>
                        <TableCell>
                        <div className="font-medium">{ticket.customer}</div>
                        <div className="text-sm text-muted-foreground">
                            {ticket.id}
                        </div>
                        </TableCell>
                        <TableCell>{ticket.device}</TableCell>
                        <TableCell className="text-right">
                        <Badge
                            variant={
                            ticket.status === "Completado"
                                ? "secondary"
                                : ticket.status === "En Progreso"
                                ? "default"
                                : "outline"
                            }
                        >
                            {ticket.status}
                        </Badge>
                        </TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
                <div className="mt-4 flex items-center justify-end">
                    <Link href="/repairs" passHref>
                        <Button variant="outline" size="sm">
                            Ver todas las reparaciones
                            <ArrowUpRight className="ml-2 h-4 w-4" />
                        </Button>
                    </Link>
                </div>
            </CardContent>
            </Card>
        </div>
        </div>
    );
}

    