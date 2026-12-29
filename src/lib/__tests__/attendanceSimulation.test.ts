import { calculateAbsenceSimulation, calculateSimulatedSubject, countTodayAttendance, toAttendanceShape } from "../attendanceSimulation";
import { gpaFromTotals, parseSemesterNumber, resultTotals, subjectTotals } from "../cgpa";

const cse = toAttendanceShape({
  subject_code: "CSE 201",
  subject_name: "Data Structures",
  present: "30",
  classes_conducted: "40",
  absent: "10",
  od_ml_taken: "0",
  present_percentage: "0",
  od_ml_percentage: "0",
  attendance_percentage: "75",
});

const mat = toAttendanceShape({
  subject_code: "MAT 112",
  subject_name: "Linear Algebra",
  present: "18",
  classes_conducted: "20",
  absent: "2",
  od_ml_taken: "0",
  present_percentage: "0",
  od_ml_percentage: "0",
  attendance_percentage: "90",
});

const timetable = [
  { day: "Monday", subjects: ["CSE 201(CR-101)", "", "MAT 112(CR-102)", "CSE 201(CR-101)"] },
  { day: "Tuesday", subjects: ["MAT 112(CR-102)"] },
];

describe("attendance simulation", () => {
  it("projects percentages, bunks and required classes", () => {
    const absent = calculateSimulatedSubject(cse, 2);
    expect(absent.simulatedConducted).toBe(42);
    expect(absent.simulatedPercentage).toBe(71.43);
    expect(absent.classesNeeded).toBe(6);
    expect(absent.status).toBe("danger");

    const present = calculateSimulatedSubject(mat, 0, 4);
    expect(present.simulatedPercentage).toBe(91.67);
    expect(present.remainingBunks).toBe(5);
  });

  it("maps selected dates to timetable classes", () => {
    const summary = calculateAbsenceSimulation([cse, mat], timetable, {
      "2026-12-07": "absent",
      "2026-12-08": "present",
    });
    expect(summary.totalMissedClasses).toBe(3);
    expect(summary.totalAttendedClasses).toBe(1);
    const cseResult = summary.subjects.find(s => s.subject_code === "CSE 201")!;
    const matResult = summary.subjects.find(s => s.subject_code === "MAT 112")!;
    expect(cseResult.missedClasses).toBe(2);
    expect(matResult.missedClasses).toBe(1);
    expect(matResult.attendedClasses).toBe(1);
  });

  it("matches today's records to subjects", () => {
    const counts = countTodayAttendance(
      [
        { subject: "CSE 201 - Data Structures", status: "P" },
        { subject: "MAT112", status: "A" },
        { subject: "Unknown", status: "P" },
      ],
      [cse, mat]
    );
    expect(counts.get("CSE 201")).toEqual({ p: 1, a: 0 });
    expect(counts.get("MAT 112")).toEqual({ p: 0, a: 1 });
    expect(counts.size).toBe(2);
  });
});

describe("cgpa", () => {
  it("weights by credits and excludes the current semester", () => {
    const rows = [
      { semester: "I", credit: "4", grade_points: "10" },
      { semester: "I", credit: "1", grade_points: "5" },
      { semester: "II", credit: "3", grade_points: "8" },
      { semester: "III", credit: "3", grade_points: "6" },
    ];
    expect(parseSemesterNumber("III Semester")).toBe(3);
    expect(parseSemesterNumber("4")).toBe(4);
    const prev = resultTotals(rows, 3);
    expect(prev).toEqual({ credits: 8, gradePoints: 69 });
    const current = subjectTotals([
      { credits: 4, grade: "O" },
      { credits: "2", grade: "B" },
      { credits: 3, grade: "" },
    ]);
    expect(gpaFromTotals(current)).toBe("8.67");
    expect(gpaFromTotals({
      credits: prev.credits + current.credits,
      gradePoints: prev.gradePoints + current.gradePoints,
    })).toBe("8.64");
  });

  it("rounds half up to two decimals instead of using toFixed", () => {
    expect((1.005).toFixed(2)).toBe("1.00");
    expect(gpaFromTotals({ credits: 1, gradePoints: 1.005 })).toBe("1.01");
    expect(gpaFromTotals({ credits: 0, gradePoints: 0 })).toBeNull();
  });

  it("ignores rows without grade points and includes the selected semester when cumulative", () => {
    const rows = [
      { semester: "1", credit: "4", grade_points: "9" },
      { semester: "2", credit: "3", grade_points: "7" },
      { semester: "2", credit: "2", grade_points: "" },
      { semester: "3", credit: "3", grade_points: "10" },
    ];
    expect(resultTotals(rows, parseSemesterNumber("2") + 1)).toEqual({ credits: 7, gradePoints: 57 });
    expect(gpaFromTotals(resultTotals(rows.filter(r => r.semester === "2")))).toBe("7.00");
  });
});