
import type { ReactNode } from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <>
        <AppSidebar />
        <SidebarInset>
          <div className="flex flex-col h-screen">
            <Header />
            <div className="flex-1 overflow-y-auto overflow-x-auto">
              <main>{children}</main>
            </div>
          </div>
        </SidebarInset>
      </>
    </SidebarProvider>
  );
}
