"use client"

import Link from "next/link"
import {
  Shield,
  Users,
  Ticket,
  Sparkles,
  ImageIcon,
  BarChart3,
  Palette,
  DollarSign,
  Banknote,
  Aperture,
  Gift,
  Trash2,
  UserPlus,
  LayoutDashboard,
  Home,
  Briefcase,
  Wallet,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/ui/sidebar"

const NAV_ITEMS: { value: string; label: string; icon: React.ElementType }[] = [
  { value: "overview", label: "Dashboard", icon: LayoutDashboard },
  { value: "users", label: "Usuários", icon: Users },
  { value: "employees", label: "Funcionários", icon: Briefcase },
  { value: "rifas", label: "Rifas", icon: Ticket },
  { value: "raspadinhas", label: "Raspadinhas", icon: Sparkles },
  { value: "banners", label: "Banners", icon: ImageIcon },
  { value: "themes", label: "Temas", icon: Palette },
  { value: "withdrawals", label: "Saques", icon: DollarSign },
  { value: "deposits", label: "Depósitos", icon: Banknote },
  { value: "finance", label: "Processo Financeiro", icon: Wallet },
  { value: "promotions", label: "Promoções", icon: Gift },
  { value: "wheel", label: "Roleta", icon: Aperture },
  { value: "reports", label: "Relatórios", icon: BarChart3 },
  { value: "balance", label: "Saldo/Bônus", icon: DollarSign },
  { value: "ltv", label: "LTV", icon: BarChart3 },
  { value: "affiliates", label: "Afiliados", icon: UserPlus },
  { value: "data", label: "Dados", icon: Trash2 },
]

export interface AdminSidebarProps {
  activeTab: string
  onTabChange: (value: string) => void
  pendingWithdrawals?: number
  username?: string
}

export default function AdminSidebar({
  activeTab,
  onTabChange,
  pendingWithdrawals = 0,
  username,
}: AdminSidebarProps) {
  return (
    <Sidebar collapsible="icon" side="left" className="admin-nav-sidebar border-r-2 border-amber-500/20">
      <SidebarHeader className="border-b border-amber-500/20 p-3">
        <div className="flex items-center gap-2">
          <SidebarTrigger className="size-8 text-amber-400 hover:bg-amber-500/20 hover:text-amber-300" />
          <div className="flex items-center gap-2 overflow-hidden group-data-[collapsible=icon]:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
              <Shield className="h-4 w-4 shrink-0" />
            </div>
            <span className="admin-nav-brand font-bold text-amber-400 truncate">Admin</span>
          </div>
        </div>
        {username && (
          <p className="text-xs text-muted-foreground mt-1.5 truncate group-data-[collapsible=icon]:hidden pl-10">
            {username}
          </p>
        )}
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">Navegação</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon
                const isWithdrawals = item.value === "withdrawals"
                const showBadge = isWithdrawals && pendingWithdrawals > 0
                return (
                  <SidebarMenuItem key={item.value}>
                    <SidebarMenuButton
                      tooltip={item.label}
                      isActive={activeTab === item.value}
                      onClick={() => onTabChange(item.value)}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                      {showBadge && (
                        <SidebarMenuBadge className="bg-destructive/90 text-destructive-foreground">
                          {pendingWithdrawals}
                        </SidebarMenuBadge>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-amber-500/20 p-2 group-data-[collapsible=icon]:hidden">
        <Link
          href="/"
          className="admin-nav-footer-link flex items-center gap-2 rounded-lg p-2.5 text-sm font-medium text-sidebar-foreground transition-colors"
        >
          <Home className="h-4 w-4 text-amber-400/80" />
          Voltar ao site
        </Link>
      </SidebarFooter>
    </Sidebar>
  )
}
