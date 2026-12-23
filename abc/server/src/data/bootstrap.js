import bcrypt from "bcryptjs";
import Teacher from "../models/Teacher.js";
import Student from "../models/Student.js";
import Setting from "../models/Setting.js";
import { SEED_STUDENTS, DEFAULT_TEACHERS } from "./seed.js";

// First-run setup, shared by the local server and the Vercel function.
export async function bootstrap() {
  // Replaces the old roll-number index on existing databases.
  await Student.syncIndexes();

  if ((await Teacher.countDocuments()) === 0) {
    for (const [id, t] of Object.entries(DEFAULT_TEACHERS)) {
      await Teacher.create({
        classId: Number(id),
        name: t.name,
        passwordHash: await bcrypt.hash(t.password, 12),
      });
    }
  }

  if ((await Student.countDocuments()) === 0) {
    const docs = [];
    for (const [cls, list] of Object.entries(SEED_STUDENTS)) {
      list.forEach(([en, ta], i) =>
        docs.push({ classId: Number(cls), roll: i + 1, name: { en, ta } })
      );
    }
    await Student.insertMany(docs);
  }

  if (!(await Setting.findOne({ key: "hm_password" }))) {
    await Setting.create({
      key: "hm_password",
      value: await bcrypt.hash(process.env.HM_DEFAULT_PASSWORD || "hm1234", 12),
    });
  }
}
