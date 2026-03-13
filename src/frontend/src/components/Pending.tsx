import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, IndianRupee, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { FeeRecord } from "../backend.d.ts";
import { useAllPendingFees, useRecordPayment } from "../hooks/useQueries";
import { MONTHS } from "../utils/months";
import { PaymentDialog } from "./PaymentDialog";

export function Pending() {
  const { data: pending, isLoading } = useAllPendingFees();
  const recordPayment = useRecordPayment();
  const [payingItem, setPayingItem] = useState<{
    feeRecord: FeeRecord;
    studentId: bigint;
  } | null>(null);

  const handleQuickPay = async (
    feeRecordId: bigint,
    dueAmount: bigint,
    paidAmount: bigint,
    studentId: bigint,
  ) => {
    const remaining = dueAmount - paidAmount;
    try {
      await recordPayment.mutateAsync({
        feeRecordId,
        paidAmount: remaining,
        txRef: "",
        studentId,
      });
      toast.success("Payment marked!");
    } catch {
      toast.error("Failed to record payment");
    }
  };

  return (
    <div className="p-4 space-y-4" data-ocid="pending.page">
      <div>
        <h2 className="text-xl font-display font-700">Pending Fees</h2>
        <p className="text-sm text-muted-foreground">
          {pending ? `${pending.length} outstanding` : ""}
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      ) : !pending || pending.length === 0 ? (
        <div
          className="text-center py-16 text-muted-foreground"
          data-ocid="pending.empty_state"
        >
          <div className="w-16 h-16 rounded-2xl bg-green-100 flex items-center justify-center mx-auto mb-3">
            <IndianRupee className="w-8 h-8 text-green-600" />
          </div>
          <p className="font-semibold text-foreground">All caught up!</p>
          <p className="text-sm">No pending fees at the moment.</p>
        </div>
      ) : (
        <div className="space-y-3" data-ocid="pending.list">
          {pending.map(({ student, feeRecord }, idx) => {
            const remaining =
              Number(feeRecord.dueAmount) - Number(feeRecord.paidAmount);
            const monthName = MONTHS[Number(feeRecord.month) - 1] ?? "Unknown";
            const isPartial = Number(feeRecord.paidAmount) > 0;
            return (
              <motion.div
                key={feeRecord.id.toString()}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                data-ocid={`pending.item.${idx + 1}`}
              >
                <Card className="shadow-card">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-foreground truncate">
                            {student.name}
                          </p>
                          {isPartial && (
                            <Badge className="status-partial text-xs shrink-0">
                              Partial
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {student.subject} · {monthName}{" "}
                          {Number(feeRecord.year)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center mb-3">
                      <div className="bg-muted rounded-lg p-2">
                        <p className="text-xs text-muted-foreground">Due</p>
                        <p className="text-sm font-semibold">
                          ₹{Number(feeRecord.dueAmount).toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div className="bg-green-50 rounded-lg p-2">
                        <p className="text-xs text-muted-foreground">Paid</p>
                        <p className="text-sm font-semibold text-green-700">
                          ₹
                          {Number(feeRecord.paidAmount).toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div className="bg-red-50 rounded-lg p-2">
                        <p className="text-xs text-muted-foreground">Left</p>
                        <p className="text-sm font-semibold text-red-700">
                          ₹{remaining.toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 h-9"
                        onClick={() =>
                          setPayingItem({ feeRecord, studentId: student.id })
                        }
                        data-ocid={`pending.item.button.${idx + 1}`}
                      >
                        Record Payment
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1 h-9"
                        onClick={() =>
                          handleQuickPay(
                            feeRecord.id,
                            feeRecord.dueAmount,
                            feeRecord.paidAmount,
                            student.id,
                          )
                        }
                        disabled={recordPayment.isPending}
                      >
                        {recordPayment.isPending ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          "Mark Paid"
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {payingItem && (
        <PaymentDialog
          open={!!payingItem}
          onClose={() => setPayingItem(null)}
          feeRecord={payingItem.feeRecord}
          studentId={payingItem.studentId}
        />
      )}
    </div>
  );
}
