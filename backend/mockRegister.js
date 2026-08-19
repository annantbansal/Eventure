import mongoose from "mongoose";
import dotenv from "dotenv";
import { faker } from "@faker-js/faker";
import Student from "./models/studentModel.js";
import Event from "./models/eventModel.js";

dotenv.config();

const branches = ["CSE", "IT", "ECE", "ME", "CE", "EN"];
const years = ["1st", "2nd", "3rd", "4th"];

async function main() {
  try {
    // ✅ Connect to Atlas
    await mongoose.connect(process.env.MONGODB_URL);
    console.log("✅ Connected to MongoDB Atlas");

    // ✅ Get the event you already created (use the latest)
    const event = await Event.findOne().sort({ createdAt: -1 });
    if (!event) {
      console.log("⚠️ No event found! Create one first.");
      process.exit(0);
    }

    console.log(`📅 Event found: ${event.title}`);

    // ✅ Delete old mock students (optional)
    await Student.deleteMany({ email: { $regex: /^student/i } });

    // ✅ Create 50 random students
    const students = [];
    for (let i = 1; i <= 50; i++) {
      students.push({
        name: faker.person.fullName(),
        email: `student${i}@kiet.edu`,
        phone: faker.phone.number("9#########"),
        rollno: `K${faker.number.int({ min: 1000, max: 9999 })}`,
        year: faker.helpers.arrayElement(years),
        branch: faker.helpers.arrayElement(branches),
        password: "123456",
      });
    }

    const created = await Student.insertMany(students);
    console.log(`✅ ${created.length} students inserted`);

    // ✅ Add them to your event's registered list
    event.registered.push(...created.map(s => s._id));
    await event.save();

    console.log(`🎉 ${created.length} students registered in ${event.title}`);
    process.exit(0);
  } catch (err) {
    console.error("❌ Error:", err);
    process.exit(1);
  }
}

main();
