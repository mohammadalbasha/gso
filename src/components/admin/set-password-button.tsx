"use client";

import { KeyRound } from "lucide-react";
import { useFormStatus } from "react-dom";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function ConfirmButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      <KeyRound />
      {pending ? "Saving…" : "Update password"}
    </Button>
  );
}

export function SetPasswordButton({
  action,
  userId,
  email,
}: Readonly<{
  action: (formData: FormData) => Promise<void>;
  userId: string;
  email: string;
}>) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="outline">
          <KeyRound />
          Password
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Update password</AlertDialogTitle>
          <AlertDialogDescription>
            Set a new password for{" "}
            <span className="font-medium text-gray-900">{email}</span>.
            They can sign in with it immediately.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <form action={action} className="grid gap-4">
          <input type="hidden" name="user_id" value={userId} />
          <div className="grid gap-2">
            <Label htmlFor={`password-${userId}`}>New password</Label>
            <Input
              id={`password-${userId}`}
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel type="button">Cancel</AlertDialogCancel>
            <ConfirmButton />
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
