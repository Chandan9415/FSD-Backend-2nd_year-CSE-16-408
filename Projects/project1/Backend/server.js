import express from "express";
import cors from "cors";
import studentRoutes from "./studentRoutes.js";

const app = express();
const PORT = 4001;

app.use(cors());
app.use(express.json());

app.use("/api/students", studentRoutes);

app.get("/", (req, res) => {
  res.json({ message: "Student Management API is running" });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});