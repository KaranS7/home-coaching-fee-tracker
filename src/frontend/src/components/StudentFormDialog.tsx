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
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Student } from "../backend.d.ts";
import { useAddStudent, useUpdateStudent } from "../hooks/useQueries";

interface StudentFormDialogProps {
  open: boolean;
  onClose: () => void;
  student?: Student | null;
}

export function StudentFormDialog({
  open,
  onClose,
  student,
}: StudentFormDialogProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [monthlyFee, setMonthlyFee] = useState("");

  const addStudent = useAddStudent();
  const updateStudent = useUpdateStudent();
  const isPending = addStudent.isPending || updateStudent.isPending;

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally re-run when open changes to reset form
  useEffect(() => {
    if (student) {
      setName(student.name);
      setPhone(student.phone);
      setSubject(student.subject);
      setMonthlyFee(Number(student.monthlyFee).toString());
    } else {
      setName("");
      setPhone("");
      setSubject("");
      setMonthlyFee("");
    }
  }, [student, open]);

  const handleSubmit = async () => {
    if (!name.trim() || !subject.trim()) {
      toast.error("Name and subject are required");
      return;
    }
    const fee = Number.parseInt(monthlyFee, 10);
    if (Number.isNaN(fee) || fee <= 0) {
      toast.error("Enter a valid monthly fee");
      return;
    }
    try {
      if (student) {
        await updateStudent.mutateAsync({
          id: student.id,
          name,
          phone,
          subject,
          monthlyFee: BigInt(fee),
        });
        toast.success("Student updated!");
      } else {
        await addStudent.mutateAsync({
          name,
          phone,
          subject,
          monthlyFee: BigInt(fee),
        });
        toast.success("Student added!");
      }
      onClose();
    } catch {
      toast.error("Something went wrong");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="mx-4 rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display">
            {student ? "Edit Student" : "Add New Student"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="s-name">Full Name *</Label>
            <Input
              id="s-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              className="h-11"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="s-phone">Phone Number</Label>
            <Input
              id="s-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 9876543210"
              className="h-11"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="s-subject">Subject *</Label>
            <Input
              id="s-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Mathematics"
              className="h-11"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="s-fee">Monthly Fee (₹) *</Label>
            <Input
              id="s-fee"
              type="number"
              value={monthlyFee}
              onChange={(e) => setMonthlyFee(e.target.value)}
              placeholder="e.g. 2000"
              className="h-11 text-lg"
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending ? (
              <Loader2 className="mr-2 w-4 h-4 animate-spin" />
            ) : null}
            {student ? "Save Changes" : "Add Student"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
