import ExcelJS from 'exceljs';
import eventModel from '../models/eventModel.js';
export const generateEventExcel=async(eventId)=>{
    try {
        const event=await eventModel.findById(eventId).populate("registered");
        if(!event) throw new Error('Event not found');
        const workbook=new ExcelJS.Workbook();
        const worksheet=workbook.addWorksheet('Participants');
        worksheet.mergeCells("A1:E1");
        worksheet.getCell("A1").value=`Participants for ${event.title}`;
        worksheet.getCell("A1").alignment={horizontal:'center'};
        worksheet.getCell("A1").font={size:16,bold:true};
        worksheet.addRow([]);
        if(event.registered.length===0){
            worksheet.addRow(["no participants yet"]);
        }else{
            worksheet.addRow(["S.No", "Name", "Roll No", "Branch", "Year"]);
            worksheet.getRow(3).font={bold:true};
            event.registered.forEach((student,i)=>{
                worksheet.addRow([i+1,student.name,student.rollno,student.branch]);
            });
        }
        worksheet.columns.forEach((col)=>{
            col.width=20;
        });
        await worksheet.protect("KIET",{
            selectLockedCells:true,
            selectUnlockedCells:true
        });
        const buffer=await workbook.xlsx.writeBuffer();
        return buffer;
    } catch (error) {
        console.log(error);
    }
} 