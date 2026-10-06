import { useEffect, useState } from "react";
import StudentForm from "./components/StudentForm.jsx";
import SearchStudent from "./components/SearchStudent.jsx";

const API_URL = "http://localhost:4001/api/students";

function App() {
  const [students, setStudents] = useState([]);
  const [editingStudent, setEditingStudent] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState("add");

  const totalStudents = students.length;
  const branchCount = new Set(students.map((student) => student.branch)).size;

  const loadStudents = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setStudents(data);
    } catch (err) {
      setError("Unable to connect to the backend");
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const showMessage = (text) => {
    setMessage(text);
    setError("");
  };

  const showError = (text) => {
    setError(text);
    setMessage("");
  };

  const saveStudent = async (student) => {
    try {
      const isEditing = editingStudent !== null;
      const url = isEditing
        ? `${API_URL}/${editingStudent.id}`
        : API_URL;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(student)
      });

      const data = await response.json();

      if (!response.ok) {
        showError(data.message);
        return;
      }

      showMessage(data.message);
      setEditingStudent(null);
      await loadStudents();
      setCurrentPage("search");
    } catch (err) {
      showError("Unable to connect to the backend");
    }
  };

  const deleteStudent = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) {
        showError(data.message);
        return;
      }

      showMessage(data.message);
      await loadStudents();
    } catch (err) {
      showError("Unable to connect to the backend");
    }
  };

  const editStudent = (student) => {
    setEditingStudent(student);
    setMessage("");
    setError("");
    setCurrentPage("add");
  };

  const cancelEdit = () => {
    setEditingStudent(null);
    setCurrentPage("search");
  };

  const navigateTo = (page) => {
    setEditingStudent(null);
    setMessage("");
    setError("");
    setCurrentPage(page);
  };

  return (
    <div className="app">
      <header>
        <div className="header-inner">
          <div>
            <p className="eyebrow">Academic workspace</p>
            <h1>Student Management System</h1>
          </div>
          <div className="status-pill">
            {students.length > 0 ? `${students.length} students tracked` : "No records yet"}
          </div>
        </div>
      </header>

      <main>
        <section className="summary-grid" aria-label="Student summary">
          <div className="summary-card">
            <span>Total students</span>
            <strong>{totalStudents}</strong>
          </div>
          <div className="summary-card">
            <span>Branches</span>
            <strong>{branchCount}</strong>
          </div>
          <div className="summary-card">
            <span>Status</span>
            <strong>{totalStudents > 0 ? "Active" : "Waiting"}</strong>
          </div>
        </section>

        <nav className="page-navigation" aria-label="Student pages">
          <button
            type="button"
            className={`page-navigation-button${currentPage === "add" ? " active" : ""}`}
            aria-current={currentPage === "add" ? "page" : undefined}
            onClick={() => navigateTo("add")}
          >
            Add Student
          </button>
          <button
            type="button"
            className={`page-navigation-button${currentPage === "search" ? " active" : ""}`}
            aria-current={currentPage === "search" ? "page" : undefined}
            onClick={() => navigateTo("search")}
          >
            Search Students
          </button>
        </nav>

        {message && <div className="success">{message}</div>}
        {error && <div className="error">{error}</div>}

        {currentPage === "add" ? (
          <>
            <section className="page-heading">
              <div>
                <p className="page-kicker">Student records</p>
                <h2>{editingStudent ? "Update student" : "Add a student"}</h2>
                <p>Enter the student details below to save them to your records.</p>
              </div>
            </section>
            <StudentForm
              onSave={saveStudent}
              editingStudent={editingStudent}
              onCancel={cancelEdit}
            />
          </>
        ) : (
          <>
            <section className="page-heading">
              <div>
                <p className="page-kicker">Directory</p>
                <h2>Search students</h2>
                <p>Find a student by ID or name, then edit or remove their record.</p>
              </div>
            </section>
            <SearchStudent
              students={students}
              onEdit={editStudent}
              onDelete={deleteStudent}
            />
          </>
        )}
      </main>
    </div>
  );
}

export default App;