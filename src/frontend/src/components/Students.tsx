import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { GraduationCap, IndianRupee, Phone, Plus, Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Student } from "../backend.d.ts";
import { useListStudents } from "../hooks/useQueries";
import { StudentDetail } from "./StudentDetail";
import { StudentFormDialog } from "./StudentFormDialog";

export function Students() {
  const { data: students, isLoading } = useListStudents();
  const [search, setSearch] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  if (selectedStudent) {
    return (
      <StudentDetail
        student={selectedStudent}
        onBack={() => setSelectedStudent(null)}
      />
    );
  }

  const filtered = (students ?? []).filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-display font-700">Students</h2>
          <p className="text-sm text-muted-foreground">
            {students ? `${students.length} enrolled` : ""}
          </p>
        </div>
        <Button
          onClick={() => setShowAddDialog(true)}
          size="sm"
          className="h-10 gap-1.5"
          data-ocid="students.add_button"
        >
          <Plus className="w-4 h-4" />
          Add
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search students..."
          className="pl-9 h-11"
          data-ocid="students.search_input"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="text-center py-12 text-muted-foreground"
          data-ocid="students.empty_state"
        >
          <GraduationCap className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">
            {search ? "No students found" : "No students yet"}
          </p>
          <p className="text-sm">
            {search
              ? "Try a different name"
              : "Add your first student to get started"}
          </p>
        </div>
      ) : (
        <AnimatePresence>
          <div className="space-y-3" data-ocid="students.list">
            {filtered.map((student, idx) => (
              <motion.div
                key={student.id.toString()}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ delay: idx * 0.04 }}
                data-ocid={`students.item.${idx + 1}`}
              >
                <Card
                  className="shadow-card cursor-pointer active:scale-[0.98] transition-transform"
                  onClick={() => setSelectedStudent(student)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <span className="text-sm font-bold text-primary">
                          {student.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-foreground truncate">
                          {student.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {student.subject}
                        </p>
                        <div className="flex items-center gap-3 mt-1.5">
                          {student.phone && (
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Phone className="w-3 h-3" />
                              {student.phone}
                            </span>
                          )}
                          <span className="flex items-center gap-1 text-xs font-semibold text-primary">
                            <IndianRupee className="w-3 h-3" />
                            {Number(student.monthlyFee).toLocaleString("en-IN")}
                            /mo
                          </span>
                        </div>
                      </div>
                      <div
                        className="text-muted-foreground/40"
                        aria-hidden="true"
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-hidden="true"
                        >
                          <title>chevron right</title>
                          <path
                            d="M6 4l4 4-4 4"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}

      <StudentFormDialog
        open={showAddDialog}
        onClose={() => setShowAddDialog(false)}
      />
    </div>
  );
}
