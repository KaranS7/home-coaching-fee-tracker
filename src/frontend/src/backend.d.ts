import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface FeeRecord {
    id: bigint;
    status: string;
    month: bigint;
    txRef: string;
    studentId: bigint;
    createdAt: bigint;
    year: bigint;
    paidAmount: bigint;
    paidAt: bigint;
    dueAmount: bigint;
}
export interface UserProfile {
    name: string;
}
export interface Student {
    id: bigint;
    subject: string;
    name: string;
    createdAt: bigint;
    phone: string;
    monthlyFee: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addFeeRecord(studentId: bigint, month: bigint, year: bigint, dueAmount: bigint): Promise<FeeRecord>;
    addStudent(name: string, phone: string, subject: string, monthlyFee: bigint): Promise<Student>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllPendingFees(): Promise<Array<{
        feeRecord: FeeRecord;
        student: Student;
    }>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDashboardStats(): Promise<{
        pendingCount: bigint;
        totalCollectedThisMonth: bigint;
        totalStudents: bigint;
        totalDueThisMonth: bigint;
    }>;
    getFeeRecords(studentId: bigint): Promise<Array<FeeRecord>>;
    getStudent(id: bigint): Promise<Student | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listStudents(): Promise<Array<Student>>;
    recordPayment(feeRecordId: bigint, paidAmount: bigint, txRef: string): Promise<boolean>;
    removeStudent(id: bigint): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateStudent(id: bigint, name: string, phone: string, subject: string, monthlyFee: bigint): Promise<boolean>;
}
