import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Lock, Unlock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface VaultPinDialogProps {
  open: boolean;
  onClose: () => void;
  mode: "set" | "unlock";
  onSuccess: (pin: string) => void;
  storedPin?: string;
}

const VaultPinDialog = ({ open, onClose, mode, onSuccess, storedPin }: VaultPinDialogProps) => {
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === "set") {
      if (pin.length < 4) {
        toast({
          title: "Invalid PIN",
          description: "PIN must be at least 4 digits",
          variant: "destructive",
        });
        return;
      }

      if (pin !== confirmPin) {
        toast({
          title: "PINs don't match",
          description: "Please make sure both PINs match",
          variant: "destructive",
        });
        return;
      }

      onSuccess(pin);
      setPin("");
      setConfirmPin("");
      onClose();
    } else {
      // Unlock mode
      if (pin === storedPin) {
        onSuccess(pin);
        setPin("");
        onClose();
      } else {
        toast({
          title: "Incorrect PIN",
          description: "Please try again",
          variant: "destructive",
        });
        setPin("");
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {mode === "set" ? (
              <>
                <Lock className="w-5 h-5 text-primary" />
                Secure This Memory
              </>
            ) : (
              <>
                <Unlock className="w-5 h-5 text-primary" />
                Enter PIN to Unlock
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            {mode === "set"
              ? "Set a PIN to lock this memory in your private vault"
              : "Enter the PIN to access this protected memory"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="pin">
              {mode === "set" ? "Create PIN" : "Enter PIN"}
            </Label>
            <Input
              id="pin"
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="Enter 4+ digit PIN"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
              maxLength={10}
              required
            />
          </div>

          {mode === "set" && (
            <div className="space-y-2">
              <Label htmlFor="confirm-pin">Confirm PIN</Label>
              <Input
                id="confirm-pin"
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="Re-enter PIN"
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
                maxLength={10}
                required
              />
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="submit" className="flex-1">
              {mode === "set" ? "Set PIN" : "Unlock"}
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </form>

        {mode === "set" && (
          <p className="text-xs text-muted-foreground">
            ⚠️ Important: Remember your PIN. It cannot be recovered if lost.
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default VaultPinDialog;
