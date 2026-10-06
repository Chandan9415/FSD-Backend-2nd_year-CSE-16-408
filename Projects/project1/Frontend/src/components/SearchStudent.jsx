import { useState } from "react";

function SearchStudent({ students, onEdit, onDelete }) {
  const [search, setSearch] = useState("");

  const filteredStudents = students.filter((student) => {
    const value = search.trim().toLowerCase();

    if (!value) {
      return true;
    }

    return (
      String(student.id).includes(value) ||
      student.name.toLowerCase().includes(value)
    );
  });

  return (
    <section className="card">
      <h2>Search Student</h2>

      <input
        className="search-input"
        type="text"
        placeholder="Search by Student ID or Name"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {search && filteredStudents.length === 0 ? (
        <p className="no-data">No student found.</p>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Branch</th>
                <th>Semester</th>
                <th>Mobile Number</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student.id}>
                  <td>{student.id}</td>
                  <td>{student.name}</td>
                  <td>{student.email}</td>
                  <td>{student.branch}</td>
                  <td>{student.semester}</td>
                  <td>{student.mobile}</td>
                  <td>
                    <button
                      onClick={() => onEdit(student)}
                      className="edit"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => onDelete(student.id)}
                      className="delete"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default SearchStudent;