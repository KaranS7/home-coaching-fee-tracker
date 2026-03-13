import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertCircle,
  IndianRupee,
  Loader2,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  useAllPendingFees,
  useDashboardStats,
  useRecordPayment,
} from "../hooks/useQueries";
import { MONTHS } from "../utils/months";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: pending, isLoading: pendingLoading } = useAllPendingFees();
  const recordPayment = useRecordPayment();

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
      toast.success("Payment recorded!");
    } catch {
      toast.error("Failed to record payment");
    }
  };

  const statCards = [
    {
      label: "Total Students",
      value: stats ? Number(stats.totalStudents).toString() : "—",
      icon: Users,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Due This Month",
      value: stats
        ? `₹${Number(stats.totalDueThisMonth).toLocaleString("en-IN")}`
        : "—",
      icon: TrendingDown,
      color: "bg-red-50 text-red-600",
    },
    {
      label: "Collected",
      value: stats
        ? `₹${Number(stats.totalCollectedThisMonth).toLocaleString("en-IN")}`
        : "—",
      icon: TrendingUp,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "Pending",
      value: stats ? Number(stats.pendingCount).toString() : "—",
      icon: AlertCircle,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="p-4 space-y-6" data-ocid="dashboard.section">
      <div>
        <h2 className="text-xl font-display font-700 text-foreground">
          Overview
        </h2>
        <p className="text-sm text-muted-foreground">This month's summary</p>
      </div>

      {/* Stats Grid */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 gap-3"
      >
        {statCards.map((s) => (
          <motion.div key={s.label} variants={item} data-ocid="dashboard.card">
            <Card className="shadow-card border-border">
              <CardContent className="p-4">
                {statsLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-8 w-16" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                ) : (
                  <>
                    <div
                      className={`inline-flex p-2 rounded-lg mb-2 ${s.color}`}
                    >
                      <s.icon className="w-4 h-4" />
                    </div>
                    <div className="text-2xl font-display font-700 text-foreground">
                      {s.value}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {s.label}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Pending Fees */}
      <div>
        <h3 className="text-base font-display font-600 text-foreground mb-3">
          Pending Fees
        </h3>
        {pendingLoading ? (
          <div className="space-y-3" data-ocid="dashboard.loading_state">
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : !pending || pending.length === 0 ? (
          <div
            className="text-center py-10 text-muted-foreground text-sm"
            data-ocid="pending.empty_state"
          >
            <TrendingUp className="w-10 h-10 mx-auto mb-2 text-success" />
            <p className="font-medium">All fees collected!</p>
            <p>No pending dues at the moment.</p>
          </div>
        ) : (
          <div className="space-y-3" data-ocid="pending.list">
            {pending.map(({ student, feeRecord }, idx) => {
              const remaining =
                Number(feeRecord.dueAmount) - Number(feeRecord.paidAmount);
              const monthName =
                MONTHS[Number(feeRecord.month) - 1] ?? "Unknown";
              return (
                <motion.div
                  key={feeRecord.id.toString()}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  data-ocid={`pending.item.${idx + 1}`}
                >
                  <Card className="shadow-card border-border">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-foreground truncate">
                            {student.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {monthName} {Number(feeRecord.year)} ·{" "}
                            {student.subject}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <IndianRupee className="w-3 h-3 text-destructive" />
                            <span className="text-sm font-600 text-destructive">
                              {remaining.toLocaleString("en-IN")} due
                            </span>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          onClick={() =>
                            handleQuickPay(
                              feeRecord.id,
                              feeRecord.dueAmount,
                              feeRecord.paidAmount,
                              student.id,
                            )
                          }
                          disabled={recordPayment.isPending}
                          className="shrink-0 h-9 text-xs"
                          data-ocid={`pending.item.button.${idx + 1}`}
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
      </div>
    </div>
  );
}
