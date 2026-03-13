import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  BookOpen,
  IndianRupee,
  Loader2,
  Pencil,
  Phone,
  Plus,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { FeeRecord, Student } from "../backend.d.ts";
import { useFeeRecords, useRemoveStudent } from "../hooks/useQueries";
import { MONTHS } from "../utils/months";
import { AddFeeDialog } from "./AddFeeDialog";
import { PaymentDialog } from "./PaymentDialog";
import { StudentFormDialog } from "./StudentFormDialog";

interface StudentDetailProps {
  student: Student;
  onBack: () => void;
}

function StatusBadge({ status }: { status: string }) {
  if (status === "paid")
    return <Badge className="status-paid text-xs">Paid</Badge>;
  if (status === "partial")
    return <Badge className="status-partial text-xs">Partial</Badge>;
  return <Badge className="status-unpaid text-xs">Unpaid</Badge>;
}

export function StudentDetail({ student, onBack }: StudentDetailProps) {
  const { data: feeRecords, isLoading } = useFeeRecords(student.id);
  const removeStudent = useRemoveStudent();

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showAddFee, setShowAddFee] = useState(false);
  const [payingRecord, setPayingRecord] = useState<FeeRecord | null>(null);

  const handleDelete = async () => {
    try {
      await removeStudent.mutateAsync(student.id);
      toast.success("Student removed");
      onBack();
    } catch {
      toast.error("Failed to remove student");
    }
  };

  const sortedRecords = feeRecords
    ? [...feeRecords].sort((a, b) => {
        const yearDiff = Number(b.year) - Number(a.year);
        if (yearDiff !== 0) return yearDiff;
        return Number(b.month) - Number(a.month);
      })
    : [];

  return (
    <div data-ocid="student.detail.panel">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background border-b border-border">
        <div className="flex items-center gap-3 p-4">
          <button
            type="button"
            onClick={onBack}
            className="p-2 -ml-2 rounded-xl hover:bg-muted transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h2 className="font-display font-700 text-foreground truncate">
              {student.name}
            </h2>
            <p className="text-xs text-muted-foreground">{student.subject}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowEditDialog(true)}
            data-ocid="student.edit_button"
          >
            <Pencil className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowDeleteConfirm(true)}
            className="text-destructive hover:text-destructive"
            data-ocid="student.delete_button"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="p-4 space-y-5">
        {/* Info Card */}
        <Card className="shadow-card">
          <CardContent className="p-4 grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
              <span className="text-sm truncate">{student.phone || "—"}</span>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-muted-foreground shrink-0" />
              <span className="text-sm truncate">{student.subject}</span>
            </div>
            <div className="col-span-2 flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-muted-foreground shrink-0" />
              <span className="text-sm font-semibold">
                ₹{Number(student.monthlyFee).toLocaleString("en-IN")} / month
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Fee Records */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-600 text-foreground">
              Fee Records
            </h3>
            <Button
              size="sm"
              onClick={() => setShowAddFee(true)}
              className="h-9 gap-1.5"
              data-ocid="student.add_button"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Record
            </Button>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-24 w-full rounded-xl" />
              ))}
            </div>
          ) : sortedRecords.length === 0 ? (
            <div
              className="text-center py-10 text-muted-foreground text-sm"
              data-ocid="fee.empty_state"
            >
              <IndianRupee className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p>No fee records yet.</p>
              <p>Add a record to start tracking.</p>
            </div>
          ) : (
            <div className="space-y-3" data-ocid="fee.list">
              {sortedRecords.map((record, idx) => {
                const monthName = MONTHS[Number(record.month) - 1] ?? "Unknown";
                const remaining =
                  Number(record.dueAmount) - Number(record.paidAmount);
                const canPay = record.status !== "paid";
                return (
                  <motion.div
                    key={record.id.toString()}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    data-ocid={`fee.item.${idx + 1}`}
                  >
                    <Card className="shadow-card">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div>
                            <p className="font-semibold text-sm">
                              {monthName} {Number(record.year)}
                            </p>
                            <div className="flex gap-3 text-xs text-muted-foreground mt-0.5">
                              <span>
                                Due ₹
                                {Number(record.dueAmount).toLocaleString(
                                  "en-IN",
                                )}
                              </span>
                              <span>·</span>
                              <span>
                                Paid ₹
                                {Number(record.paidAmount).toLocaleString(
                                  "en-IN",
                                )}
                              </span>
                            </div>
                          </div>
                          <StatusBadge status={record.status} />
                        </div>
                        {record.txRef && (
                          <p className="text-xs text-muted-foreground bg-muted rounded-lg px-2 py-1 truncate mb-2">
                            Ref: {record.txRef}
                          </p>
                        )}
                        {canPay && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setPayingRecord(record)}
                            className="w-full h-9 mt-1"
                            data-ocid={`fee.item.button.${idx + 1}`}
                          >
                            Record Payment · ₹
                            {remaining.toLocaleString("en-IN")} remaining
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Dialogs */}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent className="mx-4 rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Student?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove {student.name} and all their fee records
              permanently.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="student.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="student.delete.confirm_button"
            >
              {removeStudent.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <StudentFormDialog
        open={showEditDialog}
        onClose={() => setShowEditDialog(false)}
        student={student}
      />

      <AddFeeDialog
        open={showAddFee}
        onClose={() => setShowAddFee(false)}
        studentId={student.id}
        defaultAmount={Number(student.monthlyFee)}
      />

      {payingRecord && (
        <PaymentDialog
          open={!!payingRecord}
          onClose={() => setPayingRecord(null)}
          feeRecord={payingRecord}
          studentId={student.id}
        />
      )}
    </div>
  );
}
