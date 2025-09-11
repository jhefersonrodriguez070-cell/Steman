
"use client";

import { useMemo, useContext, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SettingsContext, Sale } from '@/context/settings-context';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { productCategories } from '@/lib/data';
import { CurrencyContext } from '@/context/currency-context';

type ProductSales = {
    productId: string;
    productName: string;
    quantity: number;
    total: number;
}

const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

export default function TopSellingProducts() {
    const { sales, getProductCategory } = useContext(SettingsContext);
    const { currencySymbol } = useContext(CurrencyContext);
    const [filterMonth, setFilterMonth] = useState<string>("all");
    const [filterCategory, setFilterCategory] = useState<string>("all");

    const availableMonths = useMemo(() => {
        const months = new Set<string>();
        sales.forEach(sale => {
            const monthIndex = new Date(sale.date).getMonth();
            months.add(monthIndex.toString());
        });
        return Array.from(months)
            .map(m => ({ value: m, label: monthNames[parseInt(m)] }))
            .sort((a,b) => parseInt(a.value) - parseInt(b.value));
    }, [sales]);


    const topProducts = useMemo(() => {
        const filteredSales = sales.filter(sale => {
            const saleDate = new Date(sale.date);
            const monthMatch = filterMonth === 'all' || saleDate.getMonth().toString() === filterMonth;
            
            if (!monthMatch) return false;

            if (filterCategory !== 'all') {
                 const category = getProductCategory(sale.productId);
                 return category === filterCategory;
            }
            return true;
        });
        
        const productSales: Record<string, ProductSales> = {};

        filteredSales.forEach((sale: Sale) => {
            if (!productSales[sale.productId]) {
                productSales[sale.productId] = {
                    productId: sale.productId,
                    productName: sale.productName,
                    quantity: 0,
                    total: 0,
                };
            }
            productSales[sale.productId].quantity += sale.quantity;
            productSales[sale.productId].total += sale.total;
        });

        return Object.values(productSales).sort((a, b) => b.quantity - a.quantity);
    }, [sales, filterMonth, filterCategory, getProductCategory]);
    

    return (
        <Card>
            <CardHeader>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <CardTitle>Refacciones con Más Ventas</CardTitle>
                        <CardDescription>Clasificadas por unidades vendidas.</CardDescription>
                    </div>
                    <div className="flex gap-2">
                        <Select value={filterMonth} onValueChange={setFilterMonth}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Filtrar por mes" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todos los meses</SelectItem>
                                {availableMonths.map(month => (
                                    <SelectItem key={month.value} value={month.value}>{month.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select value={filterCategory} onValueChange={setFilterCategory}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Filtrar por categoría" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todas las categorías</SelectItem>
                                {productCategories.map(cat => (
                                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Producto</TableHead>
                            <TableHead className="text-right">Unidades Vendidas</TableHead>
                            <TableHead className="text-right">Ingreso Total</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {topProducts.slice(0, 10).map(product => (
                            <TableRow key={product.productId}>
                                <TableCell>
                                    <div className="font-medium">{product.productName}</div>
                                    <div className="text-sm text-muted-foreground">{product.productId}</div>
                                </TableCell>
                                <TableCell className="text-right font-bold">{product.quantity}</TableCell>
                                <TableCell className="text-right">{currencySymbol}{product.total.toFixed(2)}</TableCell>
                            </TableRow>
                        ))}
                         {topProducts.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={3} className="text-center text-muted-foreground h-24">
                                    No hay datos de ventas para los filtros seleccionados.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
