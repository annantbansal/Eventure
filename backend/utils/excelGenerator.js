import ExcelJS from "exceljs";
import eventModel from "../models/eventModel.js";

export const generateEventExcel = async (
  eventId,
  listType = "participants"
) => {
  if (!["participants", "attendees"].includes(listType)) {
    throw new Error("Invalid list type");
  }

  const event = await eventModel.findById(eventId).populate({
    path: listType === "participants" ? "registered" : "attended",
    select: "name rollno branch year",
  });

  if (!event) throw new Error("Event not found");

  const students =
    listType === "participants" ? event.registered : event.attended;

  const workbook = new ExcelJS.Workbook();

  workbook.creator = "Eventure";
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet(
    listType === "participants" ? "Participants" : "Attendees"
  );

  worksheet.mergeCells("A1:E1");

  const title = worksheet.getCell("A1");
  title.value = `${listType === "participants" ? "Participants" : "Attendees"} - ${event.title}`;
  title.font = { size: 16, bold: true, color: { argb: "FFFFFFFF" } };
  title.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF6366F1" },
  };
  title.alignment = { horizontal: "center", vertical: "middle" };

  worksheet.getRow(1).height = 32;

  worksheet.mergeCells("A2:E2");
  worksheet.getCell("A2").value =
    `Total ${listType}: ${students.length} | Generated: ${new Date().toLocaleDateString("en-IN")}`;

  worksheet.getCell("A2").alignment = { horizontal: "center" };
  worksheet.getCell("A2").font = {
    italic: true,
    color: { argb: "FF64748B" },
  };

  worksheet.addRow([
    "S.No",
    "Name",
    "Roll No",
    "Branch",
    "Year",
  ]);

  const header = worksheet.getRow(3);

  header.font = { bold: true, color: { argb: "FFFFFFFF" } };
  header.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF4F46E5" },
  };
  header.alignment = { horizontal: "center" };
  header.height = 25;

  if (students.length === 0) {
    worksheet.mergeCells("A4:E4");
    worksheet.getCell("A4").value = "No students found.";
    worksheet.getCell("A4").alignment = {
      horizontal: "center",
    };
  } else {
    students.forEach((student, index) => {
      const row = worksheet.addRow([
        index + 1,
        student.name || "N/A",
        student.rollno || "N/A",
        student.branch || "N/A",
        student.year || "N/A",
      ]);

      row.alignment = { vertical: "middle" };

      if (index % 2 === 0) {
        row.eachCell((cell) => {
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFF1F5F9" },
          };
        });
      }
    });
  }

  worksheet.columns = [
    { width: 10 },
    { width: 28 },
    { width: 20 },
    { width: 18 },
    { width: 15 },
  ];

  worksheet.views = [{ state: "frozen", ySplit: 3 }];

  if (students.length > 0) {
    worksheet.autoFilter = {
      from: "A3",
      to: "E3",
    };
  }

  await worksheet.protect("KIET", {
    selectLockedCells: true,
    selectUnlockedCells: true,
  });

  return await workbook.xlsx.writeBuffer();
};
