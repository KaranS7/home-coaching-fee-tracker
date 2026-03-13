import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, MessageSquare } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { FeeRecord } from "../backend.d.ts";
import { useRecordPayment } from "../hooks/useQueries";
import { MONTHS } from "../utils/months";

interface PaymentDialogProps {
  open: boolean;
  onClose: () => void;
  feeRecord: FeeRecord;
  studentId: bigint;
}

export function PaymentDialog({
  open,
  onClose,
  feeRecord,
  studentId,
}: PaymentDialogProps) {
  const remaining = Number(feeRecord.dueAmount) - Number(feeRecord.paidAmount);
  const [amount, setAmount] = useState(remaining.toString());
  const [txRef, setTxRef] = useState("");
  const recordPayment = useRecordPayment();

  const handleSubmit = async () => {
    const paid = Number.parseInt(amount, 10);
    if (Number.isNaN(paid) || paid <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    try {
      await recordPayment.mutateAsync({
        feeRecordId: feeRecord.id,
        paidAmount: BigInt(paid),
        txRef,
        studentId,
      });
      toast.success("Payment recorded successfully!");
      onClose();
    } catch {
      toast.error("Failed to record payment");
    }
  };

  const monthName = MONTHS[Number(feeRecord.month) - 1] ?? "Unknown";

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="mx-4 rounded-2xl" data-ocid="payment.dialog">
        <DialogHeader>
          <DialogTitle className="font-display">Record Payment</DialogTitle>
          <p className="text-sm text-muted-foreground">
            {monthName} {Number(feeRecord.year)} · Due ₹
            {Number(feeRecord.dueAmount).toLocaleString("en-IN")}
          </p>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="pay-amount">Amount Paid (₹)</Label>
            <Input
              id="pay-amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="h-12 text-lg"
              data-ocid="payment.input"
            />
            <p className="text-xs text-muted-foreground">
              Remaining: ₹{remaining.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tx-ref" className="flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" />
              Transaction ID / Reference (optional)
            </Label>
            <Textarea
              id="tx-ref"
              value={txRef}
              onChange={(e) => setTxRef(e.target.value)}
              placeholder="Paste UPI transaction ID or bank reference here..."
              className="resize-none min-h-20"
              data-ocid="payment.textarea"
            />
            <p className="text-xs text-muted-foreground leading-relaxed">
              📱 Open your SMS app, copy the UPI transaction ID or bank
              reference number, and paste it here.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            data-ocid="payment.cancel_button"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={recordPayment.isPending}
            data-ocid="payment.submit_button"
          >
            {recordPayment.isPending ? (
              <Loader2 className="mr-2 w-4 h-4 animate-spin" />
            ) : null}
            Confirm Payment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
