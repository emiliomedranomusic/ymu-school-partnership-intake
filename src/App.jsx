import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, FileSpreadsheet, FileText, Download, Save, RotateCcw } from "lucide-react";


const schoolTypeOptions = ["K-5", "K-8", "Middle School", "High School", "Other"];
const regionOptions = ["North", "Central", "South", "West", "Other"];
const offeredPrograms = ["Band", "Orchestra", "Choir", "Guitar", "Music Production", "Drumline", "Modern Band", "Other"];
const goalOptions = ["Build new program", "Expand current program", "Improve retention", "Increase performance opportunities", "Strengthen feeder pattern", "Other"];
const priorityProgramOptions = ["Beginning Band", "Modern Band", "Drumline", "Music Production", "Pitch & Rhythm", "Orchestra", "Guitar", "Other"];
const performanceSpaceOptions = ["Auditorium", "Cafeteria", "Outdoor", "Other"];
const equipmentOptions = ["Percussion", "Brass", "Woodwinds", "Guitar", "Keyboards", "Sound System", "Other"];
const equipmentConditionOptions = ["Excellent", "Good", "Needs Repair", "Limited"];
const preferredProgramTypeOptions = ["In-School", "After-School", "Both"];
const preferredDayOptions = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const schoolCommitmentOptions = ["Classroom space", "Student recruitment support", "Performance opportunities", "Teacher coordination", "Storage space"];
const supportRequestedOptions = ["Teacher", "Instruments", "Curriculum", "Professional Development", "Performances", "Mentorship"];
const schoolEventOptions = ["Fall Concert", "Winter Concert", "Spring Concert", "Assembly", "Community Events"];
const phaseOptions = ["Phase 1", "Phase 2", "Phase 3"];

const blankAssistantPrincipal = () => ({ name: "", email: "", phone: "" });
const blankTeacher = () => ({ program: "", teacherName: "", status: "" });
const blankStudentProgram = () => ({ program: "", estimatedStudents: "" });

/** Rows aligned with School_Intake_Form.pdf: Section | Field | Value */
function buildIntakePdfTableRows(form) {
  const join = (arr) => (arr && arr.length ? arr.join(", ") : "");
  const noneOrJoin = (arr) => (arr && arr.length ? arr.join(", ") : "None");

  const withOther = (arr, other, hasOtherInOptions = true) => {
    const base = join(arr);
    const extra =
      hasOtherInOptions && arr?.includes("Other") && (other || "").trim() ? ` (${other.trim()})` : "";
    if (!base && !extra) return "None";
    return `${base}${extra}` || "None";
  };

  const formatAssistantPrincipals = () => {
    const rows = (form.assistantPrincipals || []).filter((ap) => ap.name || ap.email || ap.phone);
    if (!rows.length) return "None";
    return rows
      .map((ap) => {
        const parts = [ap.name, ap.email, ap.phone].filter((p) => (p || "").trim());
        return parts.join(" · ");
      })
      .join("\n");
  };

  const formatCurrentTeachers = () => {
    const rows = (form.currentTeachers || []).filter((t) => t.program || t.teacherName || t.status);
    if (!rows.length) return "None";
    return rows
      .map((t) => {
        const p = [t.program, t.teacherName, t.status].map((x) => (x || "").trim()).filter(Boolean);
        return p.join(" — ");
      })
      .join("\n");
  };

  const estimateFor = (programLabel) => {
    const list = form.studentPrograms || [];
    const needle = programLabel.toLowerCase();
    const exact = list.find((e) => (e.program || "").trim().toLowerCase() === needle);
    if (exact) return (exact.estimatedStudents || "").trim();
    const loose = list.find((e) => (e.program || "").toLowerCase().includes(needle));
    return (loose?.estimatedStudents || "").trim();
  };

  const schoolTypeDisplay = () => {
    const s = withOther(form.schoolType, form.schoolTypeOther);
    if (s === "None" && (form.schoolTypeOther || "").trim()) return form.schoolTypeOther.trim();
    return s;
  };

  const regionDisplay = () => {
    const s = withOther(form.region, form.regionOther);
    if (s === "None" && (form.regionOther || "").trim()) return form.regionOther.trim();
    return s;
  };

  return [
    ["1. School Information", "School Name", form.schoolName || ""],
    ["1. School Information", "School Address", form.schoolAddress || ""],
    ["1. School Information", "City / Zip Code", form.cityZip || ""],
    ["1. School Information", "School Phone", form.schoolPhoneNumber || ""],
    ["1. School Information", "School Website", form.schoolWebsite || ""],
    ["1. School Information", "School Type", schoolTypeDisplay()],
    ["1. School Information", "Feeder Pattern", form.feederPattern || ""],
    ["1. School Information", "Region", regionDisplay()],
    ["1. School Information", "Title I School", form.titleI || ""],
    ["1. School Information", "Student Population", form.studentPopulation || ""],
    ["1. School Information", "Grades Served", form.gradesServed || ""],

    ["2. School Leadership", "Principal Name", form.principalName || ""],
    ["2. School Leadership", "Principal Email", form.principalEmail || ""],
    ["2. School Leadership", "Principal Phone", form.principalPhone || ""],
    ["2. School Leadership", "Assistant Principals", formatAssistantPrincipals()],
    ["2. School Leadership", "Activities Dir. Name", form.activitiesDirectorName || ""],
    ["2. School Leadership", "Activities Dir. Email", form.activitiesDirectorEmail || ""],
    ["2. School Leadership", "Activities Dir. Phone", form.activitiesDirectorPhone || ""],

    ["3. Current Programming", "Currently Offers Music?", form.currentlyOffersMusic || ""],
    ["3. Current Programming", "Programs Offered", withOther(form.programsOffered, form.programsOfferedOther)],
    ["3. Current Programming", "Current Teachers", formatCurrentTeachers()],

    ["4. Needs & Goals", "Goals", withOther(form.schoolGoals, form.schoolGoalsOther)],
    ["4. Needs & Goals", "Priority Programs", withOther(form.priorityPrograms, form.priorityProgramsOther)],

    ["5. Student Participation", "Beginning Band (Est.)", estimateFor("Beginning Band")],
    ["5. Student Participation", "Modern Band (Est.)", estimateFor("Modern Band")],
    ["5. Student Participation", "Drumline (Est.)", estimateFor("Drumline")],
    ["5. Student Participation", "Music Production (Est.)", estimateFor("Music Production")],
    ["5. Student Participation", "Other (Est.)", estimateFor("Other")],

    ["6. Facilities & Space", "Music Classroom Available", form.musicClassroomAvailable || ""],
    ["6. Facilities & Space", "Band Room", form.bandRoomAvailable || ""],
    ["6. Facilities & Space", "Storage Space", form.storageSpaceAvailable || ""],
    ["6. Facilities & Space", "Performance Space", withOther(form.performanceSpace, form.performanceSpaceOther)],
    ["6. Facilities & Space", "Room Location/Notes", form.roomLocationNotes || ""],

    ["7. Equipment & Inventory", "Current Equipment", withOther(form.currentEquipmentAvailable, form.currentEquipmentOther)],
    ["7. Equipment & Inventory", "Condition of Equipment", noneOrJoin(form.equipmentCondition)],
    ["7. Equipment & Inventory", "Equipment Needs", form.equipmentNeeds || ""],

    ["8. Scheduling", "Preferred Program Type", noneOrJoin(form.preferredProgramType)],
    ["8. Scheduling", "Preferred Days", noneOrJoin(form.preferredDays)],
    ["8. Scheduling", "Preferred Time", form.preferredTime || ""],

    ["9. School Commitments", "School Will Provide", noneOrJoin(form.schoolWillProvide)],
    ["9. School Commitments", "Additional Notes", form.schoolAdditionalNotes || ""],

    ["10. YMU Support Requested", "Support", noneOrJoin(form.supportRequested)],

    ["11. Performance Opps", "School Events Available", noneOrJoin(form.availableSchoolEvents)],

    ["12. Partnership Logistics", "Start Date", form.startDate || ""],
    ["12. Partnership Logistics", "Preferred Launch Timeline", form.preferredLaunchTimeline || ""],
    ["12. Partnership Logistics", "Special Considerations", form.specialConsiderations || ""],

    ["13. Additional Notes", "Notes", form.additionalNotes || ""],

    ["14. Meeting Info", "Date of Meeting", form.meetingDate || ""],
    ["14. Meeting Info", "Participants", form.meetingParticipants || ""],
    ["14. Meeting Info", "Next Steps", form.nextSteps || ""],

    ["15. Internal Use", "Regional Manager", form.regionalManager || ""],
    ["15. Internal Use", "Program Type", form.internalProgramType || ""],
    ["15. Internal Use", "Phase", noneOrJoin(form.phase)],
    ["15. Internal Use", "Priority Level", form.priorityLevel || ""],
  ];
}

const initialState = {
  schoolName: "",
  schoolAddress: "",
  cityZip: "",
  schoolPhoneNumber: "",
  schoolWebsite: "",
  schoolType: [],
  schoolTypeOther: "",
  feederPattern: "",
  region: [],
  regionOther: "",
  titleI: "",
  studentPopulation: "",
  gradesServed: "",

  principalName: "",
  principalEmail: "",
  principalPhone: "",
  assistantPrincipals: [blankAssistantPrincipal()],
  activitiesDirectorName: "",
  activitiesDirectorEmail: "",
  activitiesDirectorPhone: "",

  currentlyOffersMusic: "",
  programsOffered: [],
  programsOfferedOther: "",
  currentTeachers: [blankTeacher()],

  schoolGoals: [],
  schoolGoalsOther: "",
  priorityPrograms: [],
  priorityProgramsOther: "",

  studentPrograms: [
    { program: "Beginning Band", estimatedStudents: "" },
    { program: "Modern Band", estimatedStudents: "" },
    { program: "Drumline", estimatedStudents: "" },
    { program: "Music Production", estimatedStudents: "" },
    { program: "Other", estimatedStudents: "" },
  ],

  musicClassroomAvailable: "",
  bandRoomAvailable: "",
  storageSpaceAvailable: "",
  performanceSpace: [],
  performanceSpaceOther: "",
  roomLocationNotes: "",

  currentEquipmentAvailable: [],
  currentEquipmentOther: "",
  equipmentCondition: [],
  equipmentNeeds: "",

  preferredProgramType: [],
  preferredDays: [],
  preferredTime: "",

  schoolWillProvide: [],
  schoolAdditionalNotes: "",

  supportRequested: [],
  availableSchoolEvents: [],

  startDate: "",
  preferredLaunchTimeline: "",
  specialConsiderations: "",
  additionalNotes: "",

  meetingDate: "",
  meetingParticipants: "",
  nextSteps: "",

  regionalManager: "",
  internalProgramType: "",
  phase: [],
  priorityLevel: "",
};

function App() {
  const [form, setForm] = useState(initialState);
  const [statusMessage, setStatusMessage] = useState("");

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const toggleMulti = (key, value) => {
    setForm((prev) => {
      const current = prev[key] || [];
      const next = current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
      return { ...prev, [key]: next };
    });
  };

  const updateArrayItem = (key, index, field, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    }));
  };

  const addArrayItem = (key, factory) => setForm((prev) => ({ ...prev, [key]: [...prev[key], factory()] }));
  const removeArrayItem = (key, index) =>
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].length > 1 ? prev[key].filter((_, i) => i !== index) : prev[key],
    }));

  const flattened = useMemo(() => {
    const join = (arr) => (arr || []).join(", ");
    return {
      school_name: form.schoolName,
      school_address: form.schoolAddress,
      city_zip_code: form.cityZip,
      school_phone_number: form.schoolPhoneNumber,
      school_website: form.schoolWebsite,
      school_type: join(form.schoolType),
      school_type_other: form.schoolTypeOther,
      feeder_pattern: form.feederPattern,
      region: join(form.region),
      region_other: form.regionOther,
      title_i_school: form.titleI,
      student_population: form.studentPopulation,
      grades_served: form.gradesServed,

      principal_name: form.principalName,
      principal_email: form.principalEmail,
      principal_phone: form.principalPhone,
      assistant_principals: JSON.stringify(form.assistantPrincipals),
      activities_director_name: form.activitiesDirectorName,
      activities_director_email: form.activitiesDirectorEmail,
      activities_director_phone: form.activitiesDirectorPhone,

      currently_offers_music: form.currentlyOffersMusic,
      programs_offered: join(form.programsOffered),
      programs_offered_other: form.programsOfferedOther,
      current_teachers: JSON.stringify(form.currentTeachers),

      school_goals: join(form.schoolGoals),
      school_goals_other: form.schoolGoalsOther,
      priority_programs: join(form.priorityPrograms),
      priority_programs_other: form.priorityProgramsOther,

      student_participation: JSON.stringify(form.studentPrograms),

      music_classroom_available: form.musicClassroomAvailable,
      band_room_available: form.bandRoomAvailable,
      storage_space_available: form.storageSpaceAvailable,
      performance_space: join(form.performanceSpace),
      performance_space_other: form.performanceSpaceOther,
      room_location_notes: form.roomLocationNotes,

      current_equipment_available: join(form.currentEquipmentAvailable),
      current_equipment_other: form.currentEquipmentOther,
      equipment_condition: join(form.equipmentCondition),
      equipment_needs: form.equipmentNeeds,

      preferred_program_type: join(form.preferredProgramType),
      preferred_days: join(form.preferredDays),
      preferred_time: form.preferredTime,

      school_will_provide: join(form.schoolWillProvide),
      school_additional_notes: form.schoolAdditionalNotes,
      ymu_support_requested: join(form.supportRequested),
      school_events_available: join(form.availableSchoolEvents),

      start_date: form.startDate,
      preferred_launch_timeline: form.preferredLaunchTimeline,
      special_considerations: form.specialConsiderations,
      additional_notes: form.additionalNotes,

      intake_meeting_date: form.meetingDate,
      intake_meeting_participants: form.meetingParticipants,
      next_steps: form.nextSteps,

      regional_manager: form.regionalManager,
      internal_program_type: form.internalProgramType,
      phase: join(form.phase),
      priority_level: form.priorityLevel,
    };
  }, [form]);

  const downloadBlob = (blob, fileName) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 300);
  };

  const safeFileBase = (form.schoolName || "ymu_school_intake").trim().replace(/[^a-z0-9]+/gi, "_").toLowerCase();

  const exportCSV = async () => {
    try {
      setStatusMessage("");
      const headers = Object.keys(flattened);
      const values = Object.values(flattened).map((value) => {
        const text = String(value ?? "").replace(/"/g, '""');
        return `"${text}"`;
      });
      const csv = `${headers.join(",")}
${values.join(",")}`;
      downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8;" }), `${safeFileBase}.csv`);
      setStatusMessage("CSV exported.");
    } catch (error) {
      console.error(error);
      setStatusMessage("CSV export failed.");
    }
  };

  const exportXLSX = async () => {
    try {
      setStatusMessage("");
      const XLSX = await import("xlsx");
      const workbook = XLSX.utils.book_new();
      const sheet = XLSX.utils.json_to_sheet([flattened]);
      XLSX.utils.book_append_sheet(workbook, sheet, "Intake Form");
      const arrayBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
      downloadBlob(
        new Blob([arrayBuffer], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
        `${safeFileBase}.xlsx`
      );
      setStatusMessage("XLSX exported.");
    } catch (error) {
      console.error(error);
      setStatusMessage("XLSX export failed in this preview. CSV should still work.");
    }
  };

  const exportPDF = async () => {
    try {
      setStatusMessage("");
      const { default: jsPDF } = await import("jspdf");
      const autoTable = (await import("jspdf-autotable")).default;
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "letter" });

      doc.setFontSize(16);
      doc.text("YMU School Partnership Intake Form", 14, 16);
      doc.setFontSize(9);

      const tableRows = buildIntakePdfTableRows(form);

      autoTable(doc, {
        startY: 22,
        head: [["Section", "Field", "Value"]],
        body: tableRows,
        styles: {
          fontSize: 8,
          cellPadding: 1.8,
          overflow: "linebreak",
          valign: "top",
          lineColor: [226, 232, 240],
          lineWidth: 0.1,
        },
        headStyles: {
          fillColor: [241, 245, 249],
          textColor: [15, 23, 42],
          fontStyle: "bold",
          fontSize: 9,
        },
        columnStyles: {
          0: { cellWidth: 40 },
          1: { cellWidth: 48 },
          2: { cellWidth: 92 },
        },
        margin: { left: 14, right: 14 },
        tableWidth: 180,
        showHead: "everyPage",
        pageBreak: "auto",
        rowPageBreak: "avoid",
        didDrawPage: (data) => {
          if (data.pageNumber > 1) {
            doc.setFontSize(9);
            doc.setTextColor(100, 116, 139);
            doc.text("YMU School Partnership Intake Form (continued)", data.settings.margin.left, 12);
            doc.setTextColor(0, 0, 0);
          }
        },
      });

      const blob = doc.output("blob");
      downloadBlob(blob, `${safeFileBase}.pdf`);
      setStatusMessage("PDF exported.");
    } catch (error) {
      console.error(error);
      setStatusMessage("PDF export failed.");
    }
  };

  const saveLocal = () => {
    localStorage.setItem("ymu-school-partnership-intake-form", JSON.stringify(form));
    alert("Saved locally in this browser.");
  };

  const loadLocal = () => {
    const raw = localStorage.getItem("ymu-school-partnership-intake-form");
    if (!raw) {
      alert("No saved draft found in this browser.");
      return;
    }
    setForm(JSON.parse(raw));
  };

  const resetForm = () => {
    if (window.confirm("Clear the entire form?")) {
      setForm(initialState);
    }
  };

  const Section = ({ title, children }) => (
    <Card className="rounded-2xl shadow-sm border-slate-200">
      <CardHeader className="pb-3">
        <CardTitle className="text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  );

  const TextField = ({ label, value, onChange, placeholder = "" }) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );

  const LongField = ({ label, value, onChange, placeholder = "" }) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="min-h-[96px]" />
    </div>
  );

  const RadioGroup = ({ label, value, onChange, options }) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {options.map((option) => (
          <label key={option} className="flex items-center gap-2 rounded-xl border p-3 cursor-pointer bg-white">
            <input type="radio" className="h-4 w-4" checked={value === option} onChange={() => onChange(option)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </div>
  );

  const MultiSelect = ({ label, values, options, onToggle, otherValue, onOtherChange }) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {options.map((option) => (
          <label key={option} className="flex items-center gap-2 rounded-xl border p-3 cursor-pointer bg-white">
            <Checkbox checked={values.includes(option)} onCheckedChange={() => onToggle(option)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
      {options.includes("Other") && values.includes("Other") && (
        <Input value={otherValue} onChange={(e) => onOtherChange?.(e.target.value)} placeholder="Specify other" />
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="rounded-3xl bg-white border shadow-sm p-6 md:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight">YMU School Partnership Intake Form</h1>
              <p className="text-slate-600 mt-2">Fill it once, export it three ways, avoid retyping your life.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={saveLocal}><Save className="h-4 w-4 mr-2" />Save Draft</Button>
              <Button variant="outline" onClick={loadLocal}><Download className="h-4 w-4 mr-2" />Load Draft</Button>
              <Button variant="outline" onClick={resetForm}><RotateCcw className="h-4 w-4 mr-2" />Reset</Button>
            </div>
          </div>
        </div>

        <Section title="1. School Information">
          <div className="grid md:grid-cols-2 gap-4">
            <TextField label="School Name" value={form.schoolName} onChange={(v) => setField("schoolName", v)} />
            <TextField label="School Address" value={form.schoolAddress} onChange={(v) => setField("schoolAddress", v)} />
            <TextField label="City / Zip Code" value={form.cityZip} onChange={(v) => setField("cityZip", v)} />
            <TextField label="School Phone Number" value={form.schoolPhoneNumber} onChange={(v) => setField("schoolPhoneNumber", v)} />
            <TextField label="School Website" value={form.schoolWebsite} onChange={(v) => setField("schoolWebsite", v)} />
            <TextField label="Feeder Pattern (if known)" value={form.feederPattern} onChange={(v) => setField("feederPattern", v)} />
            <TextField label="Student Population" value={form.studentPopulation} onChange={(v) => setField("studentPopulation", v)} />
            <TextField label="Grades Served" value={form.gradesServed} onChange={(v) => setField("gradesServed", v)} />
          </div>
          <MultiSelect label="School Type" values={form.schoolType} options={schoolTypeOptions} onToggle={(v) => toggleMulti("schoolType", v)} otherValue={form.schoolTypeOther} onOtherChange={(v) => setField("schoolTypeOther", v)} />
          <MultiSelect label="Region" values={form.region} options={regionOptions} onToggle={(v) => toggleMulti("region", v)} otherValue={form.regionOther} onOtherChange={(v) => setField("regionOther", v)} />
          <RadioGroup label="Title I School" value={form.titleI} onChange={(v) => setField("titleI", v)} options={["Yes", "No"]} />
        </Section>

        <Section title="2. School Leadership Contacts">
          <div className="grid md:grid-cols-3 gap-4">
            <TextField label="Principal Name" value={form.principalName} onChange={(v) => setField("principalName", v)} />
            <TextField label="Principal Email" value={form.principalEmail} onChange={(v) => setField("principalEmail", v)} />
            <TextField label="Principal Phone" value={form.principalPhone} onChange={(v) => setField("principalPhone", v)} />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-base">Assistant Principal(s)</Label>
              <Button type="button" variant="outline" onClick={() => addArrayItem("assistantPrincipals", blankAssistantPrincipal)}>
                <Plus className="h-4 w-4 mr-2" />Add
              </Button>
            </div>
            {form.assistantPrincipals.map((ap, index) => (
              <div key={index} className="grid md:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end rounded-2xl border p-4 bg-white">
                <TextField label="Name" value={ap.name} onChange={(v) => updateArrayItem("assistantPrincipals", index, "name", v)} />
                <TextField label="Email" value={ap.email} onChange={(v) => updateArrayItem("assistantPrincipals", index, "email", v)} />
                <TextField label="Phone" value={ap.phone} onChange={(v) => updateArrayItem("assistantPrincipals", index, "phone", v)} />
                <Button type="button" variant="outline" onClick={() => removeArrayItem("assistantPrincipals", index)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <TextField label="Activities Director / Program Contact Name" value={form.activitiesDirectorName} onChange={(v) => setField("activitiesDirectorName", v)} />
            <TextField label="Activities Director / Program Contact Email" value={form.activitiesDirectorEmail} onChange={(v) => setField("activitiesDirectorEmail", v)} />
            <TextField label="Activities Director / Program Contact Phone" value={form.activitiesDirectorPhone} onChange={(v) => setField("activitiesDirectorPhone", v)} />
          </div>
        </Section>

        <Section title="3. Current Music & Arts Programming">
          <RadioGroup label="Does the school currently offer music?" value={form.currentlyOffersMusic} onChange={(v) => setField("currentlyOffersMusic", v)} options={["Yes", "No"]} />
          <MultiSelect label="Programs Offered" values={form.programsOffered} options={offeredPrograms} onToggle={(v) => toggleMulti("programsOffered", v)} otherValue={form.programsOfferedOther} onOtherChange={(v) => setField("programsOfferedOther", v)} />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-base">Current Teachers</Label>
              <Button type="button" variant="outline" onClick={() => addArrayItem("currentTeachers", blankTeacher)}>
                <Plus className="h-4 w-4 mr-2" />Add
              </Button>
            </div>
            {form.currentTeachers.map((teacher, index) => (
              <div key={index} className="grid md:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end rounded-2xl border p-4 bg-white">
                <TextField label="Program" value={teacher.program} onChange={(v) => updateArrayItem("currentTeachers", index, "program", v)} />
                <TextField label="Teacher Name" value={teacher.teacherName} onChange={(v) => updateArrayItem("currentTeachers", index, "teacherName", v)} />
                <TextField label="Full-Time / Part-Time" value={teacher.status} onChange={(v) => updateArrayItem("currentTeachers", index, "status", v)} />
                <Button type="button" variant="outline" onClick={() => removeArrayItem("currentTeachers", index)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
          </div>
        </Section>

        <Section title="4. Program Needs & Goals">
          <MultiSelect label="School Goals" values={form.schoolGoals} options={goalOptions} onToggle={(v) => toggleMulti("schoolGoals", v)} otherValue={form.schoolGoalsOther} onOtherChange={(v) => setField("schoolGoalsOther", v)} />
          <MultiSelect label="Priority Programs" values={form.priorityPrograms} options={priorityProgramOptions} onToggle={(v) => toggleMulti("priorityPrograms", v)} otherValue={form.priorityProgramsOther} onOtherChange={(v) => setField("priorityProgramsOther", v)} />
        </Section>

        <Section title="5. Student Participation">
          <div className="space-y-3">
            {form.studentPrograms.map((entry, index) => (
              <div key={index} className="grid md:grid-cols-[1fr_220px_auto] gap-3 items-end rounded-2xl border p-4 bg-white">
                <TextField label="Program" value={entry.program} onChange={(v) => updateArrayItem("studentPrograms", index, "program", v)} />
                <TextField label="Estimated Students" value={entry.estimatedStudents} onChange={(v) => updateArrayItem("studentPrograms", index, "estimatedStudents", v)} />
                <Button type="button" variant="outline" onClick={() => removeArrayItem("studentPrograms", index)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
            <Button type="button" variant="outline" onClick={() => addArrayItem("studentPrograms", blankStudentProgram)}>
              <Plus className="h-4 w-4 mr-2" />Add Program Row
            </Button>
          </div>
        </Section>

        <Section title="6. Facilities & Space">
          <div className="grid md:grid-cols-3 gap-4">
            <RadioGroup label="Music Classroom Available" value={form.musicClassroomAvailable} onChange={(v) => setField("musicClassroomAvailable", v)} options={["Yes", "No"]} />
            <RadioGroup label="Band Room" value={form.bandRoomAvailable} onChange={(v) => setField("bandRoomAvailable", v)} options={["Yes", "No"]} />
            <RadioGroup label="Storage Space" value={form.storageSpaceAvailable} onChange={(v) => setField("storageSpaceAvailable", v)} options={["Yes", "No"]} />
          </div>
          <MultiSelect label="Performance Space" values={form.performanceSpace} options={performanceSpaceOptions} onToggle={(v) => toggleMulti("performanceSpace", v)} otherValue={form.performanceSpaceOther} onOtherChange={(v) => setField("performanceSpaceOther", v)} />
          <LongField label="Room Location / Notes" value={form.roomLocationNotes} onChange={(v) => setField("roomLocationNotes", v)} />
        </Section>

        <Section title="7. Equipment & Inventory">
          <MultiSelect label="Current Equipment Available" values={form.currentEquipmentAvailable} options={equipmentOptions} onToggle={(v) => toggleMulti("currentEquipmentAvailable", v)} otherValue={form.currentEquipmentOther} onOtherChange={(v) => setField("currentEquipmentOther", v)} />
          <MultiSelect label="Condition of Equipment" values={form.equipmentCondition} options={equipmentConditionOptions} onToggle={(v) => toggleMulti("equipmentCondition", v)} />
          <LongField label="Equipment Needs" value={form.equipmentNeeds} onChange={(v) => setField("equipmentNeeds", v)} />
        </Section>

        <Section title="8. Scheduling">
          <MultiSelect label="Preferred Program Type" values={form.preferredProgramType} options={preferredProgramTypeOptions} onToggle={(v) => toggleMulti("preferredProgramType", v)} />
          <MultiSelect label="Preferred Days" values={form.preferredDays} options={preferredDayOptions} onToggle={(v) => toggleMulti("preferredDays", v)} />
          <TextField label="Preferred Time" value={form.preferredTime} onChange={(v) => setField("preferredTime", v)} />
        </Section>

        <Section title="9. School Commitments">
          <MultiSelect label="School Will Provide" values={form.schoolWillProvide} options={schoolCommitmentOptions} onToggle={(v) => toggleMulti("schoolWillProvide", v)} />
          <LongField label="Additional Notes" value={form.schoolAdditionalNotes} onChange={(v) => setField("schoolAdditionalNotes", v)} />
        </Section>

        <Section title="10. YMU Support Requested">
          <MultiSelect label="Support Requested" values={form.supportRequested} options={supportRequestedOptions} onToggle={(v) => toggleMulti("supportRequested", v)} />
        </Section>

        <Section title="11. Performance Opportunities">
          <MultiSelect label="School Events Available" values={form.availableSchoolEvents} options={schoolEventOptions} onToggle={(v) => toggleMulti("availableSchoolEvents", v)} />
        </Section>

        <Section title="12. Partnership Logistics">
          <div className="grid md:grid-cols-2 gap-4">
            <TextField label="Start Date" value={form.startDate} onChange={(v) => setField("startDate", v)} placeholder="MM/DD/YYYY or flexible" />
            <TextField label="Preferred Launch Timeline" value={form.preferredLaunchTimeline} onChange={(v) => setField("preferredLaunchTimeline", v)} />
          </div>
          <LongField label="Special Considerations" value={form.specialConsiderations} onChange={(v) => setField("specialConsiderations", v)} />
        </Section>

        <Section title="13. Additional Notes">
          <LongField label="Additional Notes" value={form.additionalNotes} onChange={(v) => setField("additionalNotes", v)} />
        </Section>

        <Section title="14. Intake Meeting Information">
          <div className="grid md:grid-cols-2 gap-4">
            <TextField label="Date of Meeting" value={form.meetingDate} onChange={(v) => setField("meetingDate", v)} />
            <TextField label="Participants" value={form.meetingParticipants} onChange={(v) => setField("meetingParticipants", v)} />
          </div>
          <LongField label="Next Steps" value={form.nextSteps} onChange={(v) => setField("nextSteps", v)} />
        </Section>

        <Section title="15. Internal YMU Use Only">
          <div className="grid md:grid-cols-2 gap-4">
            <TextField label="Regional Manager" value={form.regionalManager} onChange={(v) => setField("regionalManager", v)} />
            <TextField label="Program Type" value={form.internalProgramType} onChange={(v) => setField("internalProgramType", v)} />
            <TextField label="Priority Level" value={form.priorityLevel} onChange={(v) => setField("priorityLevel", v)} />
          </div>
          <MultiSelect label="Phase" values={form.phase} options={phaseOptions} onToggle={(v) => toggleMulti("phase", v)} />
        </Section>

        {statusMessage && (
          <div className="rounded-2xl border bg-white p-3 text-sm text-slate-700 shadow-sm">
            {statusMessage}
          </div>
        )}

        <div className="sticky bottom-4 z-10">
          <div className="rounded-2xl border bg-white/95 backdrop-blur p-4 shadow-lg flex flex-wrap gap-3 justify-center">
            <Button type="button" onClick={exportCSV} className="rounded-xl"><Download className="h-4 w-4 mr-2" />Export CSV</Button>
            <Button type="button" onClick={exportXLSX} variant="secondary" className="rounded-xl"><FileSpreadsheet className="h-4 w-4 mr-2" />Export XLSX</Button>
            <Button type="button" onClick={exportPDF} variant="outline" className="rounded-xl"><FileText className="h-4 w-4 mr-2" />Export PDF</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
