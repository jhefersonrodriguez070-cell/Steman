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
import { Wrench, PackageX, DollarSign, ArrowUpRight, Smartphone } from "lucide-react";
import { repairTickets, products } from "@/lib/data";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { useEffect, useState } from "react";

const chartConfig = {
  sales: {
    label: "Ventas",
    color: "hsl(var(--primary))",
  },
};

export default function DashboardPage() {
    const [salesData, setSalesData] = useState([]);

    useEffect(() => {
        setSalesData([
            { date: "Ene", sales: Math.floor(Math.random() * 2000) + 1000 },
            { date: "Feb", sales: Math.floor(Math.random() * 2000) + 1000 },
            { date: "Mar", sales: Math.floor(Math.random() * 2000) + 1000 },
            { date: "Abr", sales: Math.floor(Math.random() * 2000) + 1000 },
            { date: "May", sales: Math.floor(Math.random() * 2000) + 1000 },
            { date: "Jun", sales: Math.floor(Math.random() * 2000) + 1000 },
          ]);
    }, []);

  const activeRepairs = repairTickets.filter(
    (t) => t.status === "En Progreso"
  ).length;
  const lowStockItems = products.filter((p) => p.stock < 10).length;
  const totalSales = salesData.reduce((acc, curr) => acc + curr.sales, 0);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Un resumen de la actividad de tu taller de reparación.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ventas Totales (6 meses)</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalSales.toLocaleString('es-ES', {minimumFractionDigits: 2})}</div>
            <p className="text-xs text-muted-foreground">
              Basado en datos generados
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
            <p className="text-xs text-muted-foreground">Tickets actualmente en progreso</p>
          </CardContent>
        </Card>
        <Card>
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
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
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
                {repairTickets.slice(0, 5).map((ticket) => (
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

        <Card>
          <CardHeader>
            <CardTitle>Rendimiento de Ventas</CardTitle>
            <CardDescription>
              Resumen de ventas de los últimos 6 meses.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesData} margin={{ top: 20, right: 20, left: -10, bottom: 0}}>
                  <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                  <YAxis tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(value) => `$${value / 1000}k`}/>
                  <Tooltip cursor={false} content={<ChartTooltipContent />} />
                  <Bar dataKey="sales" fill="var(--color-sales)" radius={8} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
