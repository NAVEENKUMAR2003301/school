import "dotenv/config";
import bcrypt from "bcryptjs";

import { connectDB } from "./config/db.js";
import app from "./app.js";
import Teacher from "./models/Teacher.js";
import Student from "./models/Student.js";
import Setting from "./models/Setting.js";
import { SEED_STUDENTS, DEFAULT_TEACHERS } from "./data/seed.js";

async function seedIfEmpty() {
  const teacherCount = await Teacher.countDocuments();
  if (teacherCount === 0) {
    console.log("🌱 Seeding teachers...");
    for (const [id, t] of Object.entries(DEFAULT_TEACHERS)) {
      await Teacher.create({
        classId: Number(id),
        name: t.name,
        passwordHash: await bcrypt.hash(t.password, 12),
      });
    }
  }

  const studentCount = await Student.countDocuments();
  if (studentCount === 0) {
    console.log("🌱 Seeding students...");
    const docs = [];
    for (const [cls, list] of Object.entries(SEED_STUDENTS)) {
      list.forEach(([en, ta], idx) => {
        docs.push({
          classId: Number(cls),
          roll: idx + 1,
          name: { en, ta },
        });
      });
    }
    await Student.insertMany(docs);
  }

  const hm = await Setting.findOne({ key: "hm_password" });
  if (!hm) {
    console.log("🌱 Seeding HM password...");
    await Setting.create({
      key: "hm_password",
      value: await bcrypt.hash(
        process.env.HM_DEFAULT_PASSWORD || "hm1234",
        12
      ),
    });
  }
}

const PORT = process.env.PORT || 5000;
(async () => {
  await connectDB();
  await seedIfEmpty();
  app.listen(PORT, () =>
    console.log(`🚀 API on http://localhost:${PORT}`)
  );
})();