import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { FeeRecord, Student } from "../backend.d.ts";
import { useActor } from "./useActor";

export function useDashboardStats() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["dashboardStats"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getDashboardStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllPendingFees() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["pendingFees"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPendingFees();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useListStudents() {
  const { actor, isFetching } = useActor();
  return useQuery<Student[]>({
    queryKey: ["students"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listStudents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetStudent(id: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Student | null>({
    queryKey: ["student", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) return null;
      return actor.getStudent(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useFeeRecords(studentId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<FeeRecord[]>({
    queryKey: ["feeRecords", studentId?.toString()],
    queryFn: async () => {
      if (!actor || studentId === null) return [];
      return actor.getFeeRecords(studentId);
    },
    enabled: !!actor && !isFetching && studentId !== null,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isCallerAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddStudent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      phone: string;
      subject: string;
      monthlyFee: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addStudent(
        data.name,
        data.phone,
        data.subject,
        data.monthlyFee,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useUpdateStudent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: bigint;
      name: string;
      phone: string;
      subject: string;
      monthlyFee: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateStudent(
        data.id,
        data.name,
        data.phone,
        data.subject,
        data.monthlyFee,
      );
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({
        queryKey: ["student", variables.id.toString()],
      });
    },
  });
}

export function useRemoveStudent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.removeStudent(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
      queryClient.invalidateQueries({ queryKey: ["pendingFees"] });
    },
  });
}

export function useAddFeeRecord() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      studentId: bigint;
      month: bigint;
      year: bigint;
      dueAmount: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addFeeRecord(
        data.studentId,
        data.month,
        data.year,
        data.dueAmount,
      );
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["feeRecords", variables.studentId.toString()],
      });
      queryClient.invalidateQueries({ queryKey: ["pendingFees"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useRecordPayment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      feeRecordId: bigint;
      paidAmount: bigint;
      txRef: string;
      studentId: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.recordPayment(data.feeRecordId, data.paidAmount, data.txRef);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["feeRecords", variables.studentId.toString()],
      });
      queryClient.invalidateQueries({ queryKey: ["pendingFees"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}
