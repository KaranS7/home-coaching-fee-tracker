import List "mo:core/List";
import Int "mo:core/Int";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Kept for upgrade compatibility with previous version
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type UserProfile = { name : Text };
  let userProfiles = Map.empty<Principal, UserProfile>();

  type Student = {
    id : Nat;
    name : Text;
    phone : Text;
    subject : Text;
    monthlyFee : Nat;
    createdAt : Int;
  };

  module Student {
    public func compare(student1 : Student, student2 : Student) : Order.Order {
      Nat.compare(student1.id, student2.id);
    };
  };

  type FeeRecord = {
    id : Nat;
    studentId : Nat;
    month : Nat;
    year : Nat;
    dueAmount : Nat;
    paidAmount : Nat;
    txRef : Text;
    paidAt : Int;
    status : Text;
    createdAt : Int;
  };

  let students = Map.empty<Nat, Student>();
  let feeRecords = Map.empty<Nat, FeeRecord>();
  var nextStudentId = 1;
  var nextFeeRecordId = 1;

  func requireAuth(caller : Principal) {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Please log in");
    };
  };

  public shared ({ caller }) func addStudent(name : Text, phone : Text, subject : Text, monthlyFee : Nat) : async Student {
    requireAuth(caller);
    let student : Student = {
      id = nextStudentId;
      name;
      phone;
      subject;
      monthlyFee;
      createdAt = Time.now();
    };
    students.add(nextStudentId, student);
    nextStudentId += 1;
    student;
  };

  public shared ({ caller }) func updateStudent(id : Nat, name : Text, phone : Text, subject : Text, monthlyFee : Nat) : async Bool {
    requireAuth(caller);
    switch (students.get(id)) {
      case (?student) {
        let updatedStudent : Student = {
          id;
          name;
          phone;
          subject;
          monthlyFee;
          createdAt = student.createdAt;
        };
        students.add(id, updatedStudent);
        true;
      };
      case (null) { false };
    };
  };

  public shared ({ caller }) func removeStudent(id : Nat) : async Bool {
    requireAuth(caller);
    switch (students.get(id)) {
      case (null) { false };
      case (?_) {
        students.remove(id);
        feeRecords.remove(id);
        true;
      };
    };
  };

  public query ({ caller }) func listStudents() : async [Student] {
    requireAuth(caller);
    students.values().toArray().sort();
  };

  public query ({ caller }) func getStudent(id : Nat) : async ?Student {
    requireAuth(caller);
    students.get(id);
  };

  public shared ({ caller }) func addFeeRecord(studentId : Nat, month : Nat, year : Nat, dueAmount : Nat) : async FeeRecord {
    requireAuth(caller);
    let feeRecord : FeeRecord = {
      id = nextFeeRecordId;
      studentId;
      month;
      year;
      dueAmount;
      paidAmount = 0;
      txRef = "";
      paidAt = 0;
      status = "unpaid";
      createdAt = Time.now();
    };
    feeRecords.add(nextFeeRecordId, feeRecord);
    nextFeeRecordId += 1;
    feeRecord;
  };

  public shared ({ caller }) func recordPayment(feeRecordId : Nat, paidAmount : Nat, txRef : Text) : async Bool {
    requireAuth(caller);
    switch (feeRecords.get(feeRecordId)) {
      case (null) { false };
      case (?existingRecord) {
        let newTotalPaid = existingRecord.paidAmount + paidAmount;
        let newStatus = if (newTotalPaid >= existingRecord.dueAmount) {
          "paid";
        } else if (newTotalPaid > 0) {
          "partial";
        } else { existingRecord.status };
        let updatedRecord : FeeRecord = {
          id = feeRecordId;
          studentId = existingRecord.studentId;
          month = existingRecord.month;
          year = existingRecord.year;
          dueAmount = existingRecord.dueAmount;
          paidAmount = newTotalPaid;
          txRef = txRef;
          paidAt = Time.now();
          status = newStatus;
          createdAt = existingRecord.createdAt;
        };
        feeRecords.add(feeRecordId, updatedRecord);
        true;
      };
    };
  };

  public query ({ caller }) func getFeeRecords(studentId : Nat) : async [FeeRecord] {
    requireAuth(caller);
    feeRecords.values().toArray().filter(
      func(record) { record.studentId == studentId }
    );
  };

  public query ({ caller }) func getAllPendingFees() : async [{ student : Student; feeRecord : FeeRecord }] {
    requireAuth(caller);
    let pendingFees = List.empty<{ student : Student; feeRecord : FeeRecord }>();
    for (record in feeRecords.values()) {
      if (record.status == "unpaid" or record.status == "partial") {
        switch (students.get(record.studentId)) {
          case (?student) {
            pendingFees.add({ student; feeRecord = record });
          };
          case (null) {};
        };
      };
    };
    pendingFees.toArray();
  };

  public query ({ caller }) func getDashboardStats() : async {
    totalStudents : Nat;
    totalDueThisMonth : Nat;
    totalCollectedThisMonth : Nat;
    pendingCount : Nat;
  } {
    requireAuth(caller);

    let month = 1;
    let year = 2024;
    let totalStudents = students.size();

    var totalDueThisMonth : Nat = 0;
    var totalCollectedThisMonth : Nat = 0;
    var pendingCount : Nat = 0;

    for (record in feeRecords.values()) {
      if (record.month == month and record.year == year) {
        totalDueThisMonth += record.dueAmount;
        totalCollectedThisMonth += record.paidAmount;
        if (record.status == "unpaid" or record.status == "partial") {
          pendingCount += 1;
        };
      };
    };

    {
      totalStudents;
      totalDueThisMonth;
      totalCollectedThisMonth;
      pendingCount;
    };
  };
};
