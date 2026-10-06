import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataFile = path.join(__dirname, "students.json");

function readStudents() {
  const data = fs.readFileSync(dataFile, "utf-8");
  return JSON.parse(data);
}

function writeStudents(students) {
  fs.writeFileSync(dataFile, JSON.stringify(students, null, 2));
}

function validateStudent(student) {
  const { id, name, email, branch, semester, mobile } = student;

  if (id === undefined || id === null || id === "") {
    return "Student ID is required";
  }

  if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
    return "Student ID must be a positive number";
  }

  if (!name || !String(name).trim()) {
    return "Name is required";
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Enter a valid email";
  }

  if (!["CSE", "CS", "IT", "ECE"].includes(branch)) {
    return "Branch must be CSE, CS, IT or ECE";
  }

  if (!Number.isInteger(Number(semester)) || Number(semester) < 1 || Number(semester) > 8) {
    return "Semester must be between 1 and 8";
  }

  if (!/^\d{10}$/.test(String(mobile))) {
    return "Mobile number must contain exactly 10 digits";
  }

  return null;
}

router.get("/", (req, res) => {
  const students = readStudents();
  res.json(students);
});

router.get("/:id", (req, res) => {
  const students = readStudents();
  const student = students.find((item) => item.id === Number(req.params.id));

  if (!student) {
    return res.status(404).json({ message: "Student not found" });
  }

  res.json(student);
});

router.post("/", (req, res) => {
  const error = validateStudent(req.body);

  if (error) {
    return res.status(400).json({ message: error });
  }

  const students = readStudents();
  const id = Number(req.body.id);

  if (students.some((student) => student.id === id)) {
    return res.status(409).json({ message: "Student ID already exists" });
  }

  const newStudent = {
    id,
    name: String(req.body.name).trim(),
    email: String(req.body.email).trim(),
    branch: req.body.branch,
    semester: Number(req.body.semester),
    mobile: String(req.body.mobile)
  };

  students.push(newStudent);
  writeStudents(students);

  res.status(201).json({
    message: "Student added successfully",
    student: newStudent
  });
});

router.put("/:id", (req, res) => {
  const error = validateStudent(req.body);

  if (error) {
    return res.status(400).json({ message: error });
  }

  const students = readStudents();
  const id = Number(req.params.id);
  const index = students.findIndex((student) => student.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Student not found" });
  }

  const newId = Number(req.body.id);

  if (newId !== id && students.some((student) => student.id === newId)) {
    return res.status(409).json({ message: "Student ID already exists" });
  }

  const updatedStudent = {
    id: newId,
    name: String(req.body.name).trim(),
    email: String(req.body.email).trim(),
    branch: req.body.branch,
    semester: Number(req.body.semester),
    mobile: String(req.body.mobile)
  };

  students[index] = updatedStudent;
  writeStudents(students);

  res.json({
    message: "Student updated successfully",
    student: updatedStudent
  });
});

router.delete("/:id", (req, res) => {
  const students = readStudents();
  const id = Number(req.params.id);
  const index = students.findIndex((student) => student.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Student not found" });
  }

  students.splice(index, 1);
  writeStudents(students);

  res.json({ message: "Student deleted successfully" });
});

export default router;