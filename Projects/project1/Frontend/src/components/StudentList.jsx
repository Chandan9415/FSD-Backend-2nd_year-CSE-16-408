function StudentList({ students, onEdit, onDelete }) {
  return (
    <section className="card">
      <h2>All Students</h2>

      {students.length === 0 ? (
        <p className="no-data">No records available.</p>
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
              {students.map((student) => (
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

export default StudentList;