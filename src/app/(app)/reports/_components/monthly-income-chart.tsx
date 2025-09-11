
"use client";

import { useMemo, useContext, useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { SettingsContext, Sale } from '@/context/settings-context';
import { RepairsContext } from '@/context/repairs-context';
import { CurrencyContext } from '@/context/currency-context';
import { RepairTicket } from '@/lib/data';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

const chartConfig = {
  sales: { label: "Ventas", color: "hsl(var(--chart-1))" },
  repairs: { label: "Reparaciones", color: "hsl(var(--chart-2))" },
};

type MonthlyData = {
    month: string;
    sales: number;
    repairs: number;
}

export default function MonthlyIncomeChart() {
    const { sales } = useContext(SettingsContext);
    const { tickets } = useContext(RepairsContext);
    const { currencySymbol } = useContext(CurrencyContext);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
    
    const availableYears = useMemo(() => {
        const years = new Set<string>();
        sales.forEach(sale => years.add(new Date(sale.date).getFullYear().toString()));
        tickets.forEach(ticket => {
            if (ticket.departureDate) years.add(new Date(ticket.departureDate).getFullYear().toString());
            else if (ticket.createdAt) years.add(new Date(ticket.createdAt).getFullYear().toString());
        });
        return Array.from(years).sort((a, b) => parseInt(b) - parseInt(a));
    }, [sales, tickets]);

    const monthlyIncome: MonthlyData[] = useMemo(() => {
        const data: MonthlyData[] = Array(12).fill(null).map((_, i) => ({
            month: monthNames[i],
            sales: 0,
            repairs: 0,
        }));

        sales.forEach((sale: Sale) => {
            const saleDate = new Date(sale.date);
            if (saleDate.getFullYear().toString() === selectedYear) {
                const month = saleDate.getMonth();
                data[month].sales += sale.total;
            }
        });

        tickets.forEach((ticket: RepairTicket) => {
            if (ticket.paymentStatus === 'PAGADO') {
                const ticketDate = ticket.departureDate ? new Date(ticket.departureDate) : new Date(ticket.createdAt);
                 if (ticketDate.getFullYear().toString() === selectedYear) {
                    const month = ticketDate.getMonth();
                    data[month].repairs += ticket.repairCost;
                }
            } else if (ticket.paymentStatus === 'ABONADO' && ticket.depositAmount) {
                 const ticketDate = new Date(ticket.createdAt);
                 if (ticketDate.getFullYear().toString() === selectedYear) {
                    const month = ticketDate.getMonth();
                    data[month].repairs += ticket.depositAmount;
                }
            }
        });

        return data;

    }, [sales, tickets, selectedYear]);

    return (
        <Card>
            <CardHeader>
                <div className='flex justify-between items-center'>
                    <div>
                        <CardTitle>Ingresos Netos Mensuales</CardTitle>
                        <CardDescription>Ventas vs. Reparaciones para {selectedYear}</CardDescription>
                    </div>
                     <Select value={selectedYear} onValueChange={setSelectedYear}>
                        <SelectTrigger className="w-[120px]">
                            <SelectValue placeholder="Año" />
                        </SelectTrigger>
                        <SelectContent>
                            {availableYears.map(year => (
                                <SelectItem key={year} value={year}>{year}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-72 w-full">
                    <ResponsiveContainer>
                        <BarChart data={monthlyIncome} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                            <XAxis dataKey="month" />
                            <YAxis tickFormatter={(value) => `${currencySymbol}${value / 1000}k`} />
                            <Tooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                            <Bar dataKey="sales" fill="var(--color-sales)" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="repairs" fill="var(--color-repairs)" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
