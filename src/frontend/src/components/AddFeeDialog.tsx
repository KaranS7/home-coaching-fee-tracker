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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAddFeeRecord } from "../hooks/useQueries";
import { MONTHS } from "../utils/months";

interface AddFeeDialogProps {
  open: boolean;
  onClose: () => void;
  studentId: bigint;
  defaultAmount: number;
}

export function AddFeeDialog({
  open,
  onClose,
  studentId,
  defaultAmount,
}: AddFeeDialogProps) {
  const now = new Date();
  const [month, setMonth] = useState((now.getMonth() + 1).toString());
  const [year, setYear] = useState(now.getFullYear().toString());
  const [amount, setAmount] = useState(defaultAmount.toString());
  const addFeeRecord = useAddFeeRecord();

  const handleSubmit = async () => {
    const amt = Number.parseInt(amount, 10);
    if (Number.isNaN(amt) || amt <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    try {
      await addFeeRecord.mutateAsync({
        studentId,
        month: BigInt(Number.parseInt(month, 10)),
        year: BigInt(Number.parseInt(year, 10)),
        dueAmount: BigInt(amt),
      });
      toast.success("Fee record added!");
      onClose();
    } catch {
      toast.error("Failed to add fee record");
    }
  };

  const years = [
    now.getFullYear() - 1,
    now.getFullYear(),
    now.getFullYear() + 1,
  ];

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="mx-4 rounded-2xl" data-ocid="fee.record.dialog">
        <DialogHeader>
          <DialogTitle className="font-display">Add Fee Record</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Month</Label>
              <Select value={month} onValueChange={setMonth}>
                <SelectTrigger data-ocid="fee.record.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MONTHS.map((m, i) => (
                    <SelectItem key={m} value={(i + 1).toString()}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Year</Label>
              <Select value={year} onValueChange={setYear}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((y) => (
                    <SelectItem key={y} value={y.toString()}>
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="fee-amount">Due Amount (₹)</Label>
            <Input
              id="fee-amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="h-12 text-lg"
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            data-ocid="fee.record.cancel_button"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={addFeeRecord.isPending}
            data-ocid="fee.record.submit_button"
          >
            {addFeeRecord.isPending ? (
              <Loader2 className="mr-2 w-4 h-4 animate-spin" />
            ) : null}
            Add Record
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
