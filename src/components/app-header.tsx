
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "./ui/button";
import { User, Settings, LogOut, Smartphone, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { useContext } from "react";
import { WorkshopContext } from "@/context/workshop-context";

const navItems = [
    { href: "/", label: "Inicio" },
    { href: "/flujotaller", label: "Flujo de trabajo" },
    { href: "/repairs", label: "Reparaciones" },
    { href: "/products", label: "Productos" },
    { href: "/pos", label: "Punto de Venta" },
    { href: "/reports", label: "Informes" },
  ];

export default function AppHeader() {
  const pathname = usePathname();
  const { workshopInfo } = useContext(WorkshopContext);


  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
      <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-base lg:gap-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-semibold"
        >
          {workshopInfo.logo ? (
            <img src={workshopInfo.logo} alt="Logo" className="h-7 w-7 object-contain" />
          ) : (
            <Smartphone className="h-6 w-6 text-primary" />
          )}
          <span className="font-bold">{workshopInfo.name}</span>
        </Link>
        {navItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={cn(
              "transition-colors hover:text-foreground text-base",
              pathname === item.href
                ? "text-foreground"
                : "text-muted-foreground"
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0 md:hidden">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left">
          <nav className="grid gap-6 text-xl font-medium">
            <Link
              href="#"
              className="flex items-center gap-2 text-lg font-semibold"
            >
              {workshopInfo.logo ? (
                <img src={workshopInfo.logo} alt="Logo" className="h-7 w-7 object-contain" />
              ) : (
                <Smartphone className="h-6 w-6 text-primary" />
              )}
              <span className="font-bold">{workshopInfo.name}</span>
            </Link>
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "hover:text-foreground text-lg",
                  pathname === item.href
                    ? "text-foreground"
                    : "text-muted-foreground"
                )}
              >
                {item.label}
              </Link>
            ))}
             <Link href="/settings" className="text-muted-foreground hover:text-foreground text-lg">Ajustes</Link>
          </nav>
        </SheetContent>
      </Sheet>

      <div className="ml-auto flex items-center gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 rounded-full">
              <Avatar className="h-10 w-10">
                <AvatarImage
                  src="https://picsum.photos/100/100"
                  alt="User"
                  data-ai-hint="person portrait"
                />
                <AvatarFallback>UR</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Mi Cuenta</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <User className="mr-2 h-4 w-4" />
              <span>Perfil</span>
            </DropdownMenuItem>
            <Link href="/settings" passHref>
                <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                <span>Ajustes</span>
                </DropdownMenuItem>
            </Link>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <LogOut className="mr-2 h-4 w-4" />
              <span>Cerrar Sesión</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

    