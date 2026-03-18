import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { FaEye, FaTrash, FaEdit } from "react-icons/fa";
import "./dashbord.css";

const BASE_URL = "http://localhost:4500";

const StudentDashboard = () => {
  const [students, setStudents] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(5);
  const [totalPages, setTotalPages] = useState(1);

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
  });

  const [editId, setEditId] = useState(null);

  // ================= FETCH STUDENTS =================
  const fetchStudents = async () => {
    try {
      const res = await axios.get(
        `${BASE_URL}/get-all-student?page=${page}&limit=${limit}`,
      );

      setStudents(res.data.data);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [page]);

  // ================= HANDLE INPUT =================
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ================= ADD / UPDATE =================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editId) {
        // UPDATE
        await axios.put(`${BASE_URL}/student-update/${editId}`, formData);
        // Close modal first
        setShowForm(false);
        setFormData({ name: "", email: "", age: "" });
        setEditId(null);
        // Show success message then reload
        await Swal.fire({
          title: "Updated!",
          text: "Student updated successfully",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        });
      } else {
        // CREATE
        await axios.post(`${BASE_URL}/create-student`, formData);
        // Close modal first
        setShowForm(false);
        setFormData({ name: "", email: "", age: "" });
        setEditId(null);
        // Show success message then reload
        await Swal.fire({
          title: "Success!",
          text: "Student added successfully",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        });
      }

      // Reload the page after success message
      window.location.reload();
    } catch (err) {
      Swal.fire("Error!", err.response?.data?.message || "Error", "error");
    }
    // window.location.reload();
  };

  // ================= DELETE =================
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#f56565",
      cancelButtonColor: "#667eea",
      confirmButtonText: "Yes, delete it!",
    });

    if (result.isConfirmed) {
      await axios.delete(`${BASE_URL}/students-delete/${id}`);
      await Swal.fire({
        title: "Deleted!",
        text: "Student removed successfully",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      });
      // Reload the page after delete
      window.location.reload();
    }
  };

  // ================= EDIT =================
  const handleEdit = (student) => {
    setFormData(student);
    setEditId(student.id);
    setShowForm(true);
  };

  // ================= VIEW =================
  const handleView = (student) => {
    Swal.fire({
      title: "Student Details",
      html: `
        <div style="text-align: left; padding: 20px;">
          <p><strong>Name:</strong> ${student.name}</p>
          <p><strong>Email:</strong> ${student.email}</p>
          <p><strong>Age:</strong> ${student.age}</p>
        </div>
      `,
      confirmButtonColor: "#667eea",
      confirmButtonText: "Close",
    }).then((result) => {
      // Reload page when Close button is clicked
      if (result.isConfirmed) {
        window.location.reload();
      }
    });
  };

  return (
    <div className="student-dashboard">
      {/* HEADER */}
      <div className="dashboard-header">
        <h2>Student Dashboard</h2>
        <button className="add-button" onClick={() => setShowForm(true)}>
          <span>➕</span> Add Student
        </button>
      </div>

      {/* TABLE */}
      <div className="table-container">
        {students.length === 0 ? (
          <div className="empty-state">No students found</div>
        ) : (
          <table className="student-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Age</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {students.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.email}</td>
                  <td>{s.age}</td>
                  <td>
                    <div className="action-icons">
                      <FaEye
                        className="icon-eye"
                        onClick={() => handleView(s)}
                      />
                      <FaEdit
                        className="icon-edit"
                        onClick={() => handleEdit(s)}
                      />
                      <FaTrash
                        className="icon-delete"
                        onClick={() => handleDelete(s.id)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* PAGINATION */}
      <div className="pagination">
        <button
          className="page-btn"
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >
          ← Prev
        </button>

        <span className="page-info">
          Page {page} of {totalPages}
        </span>

        <button
          className="page-btn"
          disabled={page === totalPages}
          onClick={() => setPage(page + 1)}
        >
          Next →
        </button>
      </div>

      {/* MODAL FORM */}
      {showForm && (
        <div className="modal-overlay">
          <form onSubmit={handleSubmit} className="modal-form">
            <h3>{editId ? "Edit Student" : "Add New Student"}</h3>

            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              required
              className="form-input"
            />

            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              required
              className="form-input"
            />

            <input
              type="number"
              name="age"
              placeholder="Age"
              value={formData.age}
              onChange={handleChange}
              required
              className="form-input"
            />

            <div className="form-buttons">
              <button type="submit" className="submit-btn">
                {editId ? "Update Student" : "Add Student"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setFormData({ name: "", email: "", age: "" });
                  setEditId(null);
                }}
                className="cancel-btn"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
