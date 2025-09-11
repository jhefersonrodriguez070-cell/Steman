
"use client";

import { useState, useMemo, useContext } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { es } from 'date-fns/locale';
import { SettingsContext, Sale } from '@/context/settings-context';
import { RepairsContext } from '@/context/repairs-context';
import { CurrencyContext } from '@/context/currency-context';
import { RepairTicket } from '@/lib/data';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';

type DailyIncome = {
    [date: string]: {
        total: number;
        sales: number;
        repairs: number;
    }
}

export default function DailyIncomeCalendar() {
  const { sales } = useContext(SettingsContext);
  const { tickets } = useContext(RepairsContext);
  const { currencySymbol } = useContext(CurrencyContext);
  const [selectedDay, setSelectedDay] = useState<Date | undefined>(undefined);

  const dailyIncomeData = useMemo(() => {
    const income: DailyIncome = {};

    sales.forEach((sale: Sale) => {
        const date = new Date(sale.date).toISOString().split('T')[0];
        if (!income[date]) income[date] = { total: 0, sales: 0, repairs: 0 };
        income[date].sales += sale.total;
        income[date].total += sale.total;
    });

    tickets.forEach((ticket: RepairTicket) => {
        const date = ticket.departureDate ? new Date(ticket.departureDate).toISOString().split('T')[0] : null;
        if(date && ticket.paymentStatus === 'PAGADO') {
             if (!income[date]) income[date] = { total: 0, sales: 0, repairs: 0 };
             income[date].repairs += ticket.repairCost;
             income[date].total += ticket.repairCost;
        } else if (ticket.paymentStatus === 'ABONADO' && ticket.depositAmount) {
            const depositDate = new Date(ticket.createdAt).toISOString().split('T')[0];
             if (!income[depositDate]) income[depositDate] = { total: 0, sales: 0, repairs: 0 };
             income[depositDate].repairs += ticket.depositAmount;
             income[depositDate].total += ticket.depositAmount;
        }
    });

    return income;
  }, [sales, tickets]);

  const DayWithIncome = ({ date, ...props }: { date: Date } & any) => {
    const { displayMonth, ...restProps } = props;
    const dateString = date.toISOString().split('T')[0];
    const income = dailyIncomeData[dateString]?.total || 0;
    
    const incomeLevel = () => {
        if (income === 0) return 'bg-transparent';
        if (income < 50) return 'bg-green-200/50';
        if (income < 150) return 'bg-green-300/60';
        if (income < 300) return 'bg-green-400/70';
        return 'bg-green-500/80';
    }

    const dayData = dailyIncomeData[dateString];

    return (
        <Popover>
            <PopoverTrigger asChild disabled={!dayData}>
                <div 
                    {...restProps}
                    className={`relative ${props.className} ${incomeLevel()} rounded-md`}
                >
                    {props.children}
                    {income > 0 && <span className="absolute bottom-1 right-1 text-[9px] font-bold text-green-900/80">{currencySymbol}{income.toFixed(0)}</span>}
                </div>
            </PopoverTrigger>
            {dayData && (
                 <PopoverContent className="w-60">
                    <div className="space-y-2">
                        <h4 className="font-medium leading-none">Ingresos del Día</h4>
                        <p className="text-sm text-muted-foreground">{date.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        <Separator />
                        <div className="flex justify-between text-sm">
                            <span>Ventas:</span>
                            <span className="font-semibold">{currencySymbol}{dayData.sales.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span>Reparaciones:</span>
                            <span className="font-semibold">{currencySymbol}{dayData.repairs.toFixed(2)}</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between font-bold">
                            <span>Total:</span>
                            <span>{currencySymbol}{dayData.total.toFixed(2)}</span>
                        </div>
                    </div>
                </PopoverContent>
            )}
        </Popover>
    );
  };


  return (
    <Card>
      <CardHeader>
        <CardTitle>Calendario de Ingresos Diarios</CardTitle>
      </CardHeader>
      <CardContent className="flex justify-center">
        <Calendar
          mode="single"
          selected={selectedDay}
          onSelect={setSelectedDay}
          locale={es}
          className="p-0"
          components={{
            Day: DayWithIncome,
          }}
          classNames={{
            day: "h-16 w-16 text-base",
            head_cell: "w-16",
          }}
        />
      </CardContent>
    </Card>
  );
}
