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
import { Wrench, PackageX, DollarSign, ArrowUpRight, BarChart3 } from "lucide-react";
import { initialRepairTickets, products } from "@/lib/data";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useEffect, useState, useContext } from "react";
import { CurrencyContext } from "@/context/currency-context";

export default function DashboardPage() {
    const [monthlySales, setMonthlySales] = useState(0);
    const { currency } = useContext(CurrencyContext);

    useEffect(() => {
        // Simulate fetching last month's sales data
        setMonthlySales(Math.floor(Math.random() * 5000) + 2500);
    }, []);

  const activeRepairs = initialRepairTickets.filter(
    (t) => t.status === "En Progreso"
  ).length;
  const lowStockItems = products.filter((p) => p.stock < 10).length;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold">Inicio</h1>
        <p className="text-muted-foreground">
          Un resumen de la actividad de tu taller de reparación.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ventas del Mes</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currency}{monthlySales.toLocaleString('es-ES', {minimumFractionDigits: 2})}</div>
            <p className="text-xs text-muted-foreground">
              Ventas generadas en el último mes
            </p>
          </CardContent>
        </Card>
        <Card className="lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reparaciones Activas</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeRepairs}</div>
            <p className="text-xs text-muted-foreground">Tickets actualmente en progreso</p>
          </CardContent>
        </Card>
        <Card className="lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Items con Bajo Stock
            </CardTitle>
            <PackageX className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockItems}</div>
            <p className="text-xs text-muted-foreground">
              Menos de 10 unidades restantes
            </p>
          </CardContent>
        </Card>
        <Card className="lg:col-span-1 flex flex-col justify-center items-center">
            <CardContent className="text-center">
                <Link href="/reports" passHref>
                    <Button variant="outline" size="lg" className="h-24 w-48 flex-col gap-2">
                        <BarChart3 className="h-8 w-8" />
                        <span className="text-base">Rendimiento de Ventas</span>
                    </Button>
                </Link>
            </CardContent>
        </Card>
      </div>

      <div className="grid gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Reparaciones Recientes</CardTitle>
            <CardDescription>
              Últimas 5 órdenes de reparación abiertas.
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
                {initialRepairTickets.slice(0, 5).map((ticket) => (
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
