"use client";

import { Menu } from "lucide-react";
import { useState } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function AdminMobileSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Open admin navigation"
        >
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="w-64 border-white/10 bg-primary-900 p-0 text-white [&>button]:text-white"
      >
        <SheetTitle className="sr-only">Admin navigation</SheetTitle>
        <div className="border-b border-white/10 px-6 py-6">
          <p className="text-3xl font-bold tracking-tight text-secondary-400">GSO</p>
          <p className="mt-1 text-sm text-white/70">Content dashboard</p>
        </div>
        <AdminNav onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
