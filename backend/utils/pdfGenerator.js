import PDFDocument from "pdfkit";
import eventModel from "../models/eventModel.js";

export const generateEventPdf = async (eventId) => {
  const event = await eventModel.findById(eventId).populate("registered");
  if (!event) throw new Error("event not found");

  const doc = new PDFDocument();
  const chunks = [];

  doc.on("data", (chunk) => chunks.push(chunk));
  const pdfEnd = new Promise((resolve) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
  });

  doc.fontSize(18).text(`Participants for ${event.title}`, { align: "center" });
  doc.moveDown();

  if (event.registered.length === 0) {
    doc.fontSize(14).text("No participants yet.", { align: "center" });
  } else {
    doc.fontSize(12).text("Name | Roll No | Branch | Year", { underline: true });
    doc.moveDown();
    event.registered.forEach((student, i) => {
      doc.text(
        `${i + 1}. ${student.name} | ${student.rollno} | ${student.branch} | ${student.year}`
      );
    });
  }

  doc.end();
  return await pdfEnd;
};
