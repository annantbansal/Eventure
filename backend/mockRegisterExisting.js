import mongoose from "mongoose";
import dotenv from "dotenv";
import Student from "./models/studentModel.js";
import Event from "./models/eventModel.js";

dotenv.config();

async function main() {
  try {
    await mongoose.connect(process.env.MONGODB_URL);
    console.log("✅ Connected to MongoDB Atlas");

    // ✅ Get the other two events (you can fetch by title or manually by index)
    const events = await Event.find().sort({ createdAt: -1 }).limit(3); // latest 3 events
    if (events.length < 3) {
      console.log("⚠️ Need at least 3 events in DB");
      process.exit(0);
    }

    // event[1] and event[2] are your target ones
    const event1 = events[1];
    const event2 = events[2];

    console.log(`🎯 Registering students in ${event1.title} and ${event2.title}`);

    // ✅ Fetch existing students (those you created before)
    const students = await Student.find({ email: { $regex: /^student/i } });

    // ✅ Randomly assign some of them to the 2 events
    const shuffled = students.sort(() => 0.5 - Math.random());
    const group1 = shuffled.slice(0, 25); // first 25
    const group2 = shuffled.slice(25, 50); // next 25

    // ✅ Add their IDs to the events
    event1.registered.push(...group1.map(s => s._id));
    event2.registered.push(...group2.map(s => s._id));

    await event1.save();
    await event2.save();

    console.log(`🎉 ${group1.length} registered in ${event1.title}`);
    console.log(`🎉 ${group2.length} registered in ${event2.title}`);

    process.exit(0);
  } catch (err) {
    console.error("❌ Error:", err);
    process.exit(1);
  }
}

main();
