
"use client";

import {
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
  SidebarPinButton,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Wrench,
  PackageSearch,
  Store,
  BarChart3,
  CircleHelp,
  Settings,
  Bot,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/flujotaller", label: "Flujo de trabajo", icon: Bot },
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/products", label: "Productos", icon: PackageSearch },
  { href: "/repairs", label: "Reparaciones", icon: Wrench },
  { href: "/pos", label: "Punto de Venta", icon: Store },
  { href: "/reports", label: "Informes", icon: BarChart3 },
];

const secondaryNavItems = [
    { href: "/settings", label: "Ajustes", icon: Settings },
]

export default function AppSidebar() {
  const pathname = usePathname();
  const { isMobile, state } = useSidebar();

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <Wrench className="h-8 w-8 text-primary" />
          <div className={cn("flex flex-col", state === 'collapsed' && 'hidden')}>
            <h2 className="font-headline text-lg font-semibold">FlujoTaller</h2>
            <p className="text-xs text-muted-foreground">Taller Mecánico</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="p-2">
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.label}>
              <Link href={item.href} passHref legacyBehavior>
                 <SidebarMenuButton
                    as="a"
                    isActive={pathname === item.href}
                    tooltip={item.label}
                  >
                    <item.icon />
                    <span className={cn(state === 'collapsed' && 'hidden')}>{item.label}</span>
                  </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>

      <div className="mt-auto p-2">
        <SidebarMenu>
            {secondaryNavItems.map((item) => (
                <SidebarMenuItem key={item.label}>
                    <Link href={item.href} passHref legacyBehavior>
                        <SidebarMenuButton
                          as="a"
                          isActive={pathname === item.href}
                          tooltip={item.label}
                        >
                          <item.icon />
                          <span className={cn(state === 'collapsed' && 'hidden')}>{item.label}</span>
                        </SidebarMenuButton>
                    </Link>
                </SidebarMenuItem>
            ))}
           <SidebarMenuItem>
                <SidebarMenuButton tooltip="Ayuda">
                    <CircleHelp />
                    <span className={cn(state === 'collapsed' && 'hidden')}>Ayuda</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
             {!isMobile && (
              <div className={cn("pt-2", state === 'collapsed' && "flex justify-center")}>
                <SidebarPinButton />
              </div>
            )}
        </SidebarMenu>
      </div>
    </>
  );
}

    