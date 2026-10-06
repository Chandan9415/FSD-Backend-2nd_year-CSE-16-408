import { useEffect, useState } from "react";

const emptyForm = {
  id: "",
  name: "",
  email: "",
  branch: "CSE",
  semester: "",
  mobile: ""
};

function StudentForm({ onSave, editingStudent, onCancel }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingStudent) {
      setForm({
        id: editingStudent.id,
        name: editingStudent.name,
        email: editingStudent.email,
        branch: editingStudent.branch,
        semester: editingStudent.semester,
        mobile: editingStudent.mobile
      });
    } else {
      setForm(emptyForm);
    }

    setErrors({});
  }, [editingStudent]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((oldForm) => ({
      ...oldForm,
      [name]: value
    }));
  };

  const validate = () => {
    const newErrors = {};

    if (!form.id) newErrors.id = "Student ID is required";
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.email.trim()) newErrors.email = "Email is required";
    if (!form.semester) newErrors.semester = "Semester is required";
    if (!/^\d{10}$/.test(form.mobile)) {
      newErrors.mobile = "Mobile must contain 10 digits";
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Enter a valid email";
    }

    if (
      form.semester &&
      (Number(form.semester) < 1 || Number(form.semester) > 8)
    ) {
      newErrors.semester = "Semester must be between 1 and 8";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    onSave({
      ...form,
      id: Number(form.id),
      semester: Number(form.semester),
      mobile: String(form.mobile)
    });
  };

  return (
    <section className="card">
      <h2>{editingStudent ? "Update Student" : "Add Student"}</h2>

      <form onSubmit={handleSubmit} className="student-form">
        <div>
          <label>Student ID</label>
          <input
            type="number"
            name="id"
            value={form.id}
            onChange={handleChange}
            required
          />
          {errors.id && <small>{errors.id}</small>}
        </div>

        <div>
          <label>Name</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />
          {errors.name && <small>{errors.name}</small>}
        </div>

        <div>
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
          />
          {errors.email && <small>{errors.email}</small>}
        </div>

        <div>
          <label>Branch</label>
          <select name="branch" value={form.branch} onChange={handleChange}>
            <option value="CSE">CSE</option>
            <option value="CS">CS</option>
            <option value="IT">IT</option>
            <option value="ECE">ECE</option>
          </select>
        </div>

        <div>
          <label>Semester</label>
          <input
            type="number"
            name="semester"
            min="1"
            max="8"
            value={form.semester}
            onChange={handleChange}
            required
          />
          {errors.semester && <small>{errors.semester}</small>}
        </div>

        <div>
          <label>Mobile Number</label>
          <input
            type="text"
            name="mobile"
            maxLength="10"
            value={form.mobile}
            onChange={handleChange}
            required
          />
          {errors.mobile && <small>{errors.mobile}</small>}
        </div>

        <div className="form-buttons">
          <button type="submit">
            {editingStudent ? "Update Student" : "Add Student"}
          </button>

          {editingStudent && (
            <button type="button" onClick={onCancel} className="cancel">
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

export default StudentForm;