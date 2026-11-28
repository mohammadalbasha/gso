"use client";

import { Menu } from "lucide-react";
import { useState } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

interface AdminMobileSidebarProps {
  email: string;
  signOutAction: () => Promise<void>;
}

export function AdminMobileSidebar({
  email,
  signOutAction,
}: AdminMobileSidebarProps) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-white hover:bg-white/10 hover:text-white md:hidden"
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
          <p className="text-sm text-white/70">Signed in</p>
          <p className="mt-1 font-medium">{email}</p>
        </div>
        <AdminNav onNavigate={() => setOpen(false)} />
        <form action={signOutAction} className="mt-auto border-t border-white/10 p-3">
          <Button
            type="submit"
            variant="outline"
            className="w-full border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
          >
            Sign out
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
