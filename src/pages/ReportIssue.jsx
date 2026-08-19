
import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function ReportIssue() {
  const [name, setName] = useState("");
  const [form, setForm] = useState({ issue_type: "", description: "" });
  const [status, setStatus] = useState("");
  const navigate = useNavigate();
  const token = localStorage.getItem("auth_token");

  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://127.0.0.1:8000/api/issues", form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStatus("Thank you! Issue reported.");
      setForm({ issue_type: "", description: "" });
    } catch (err) {
      setStatus("Something went wrong. Please try again.");
    }
  };

  if (!token) return null;

  return (
    <div className="container py-5">
      <h2>Report Issue</h2>
      <form onSubmit={handleSubmit}>
        <input
          className="form-control mb-3"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <select
          className="form-control mb-3"
          name="issue_type"
          value={form.issue_type}
          onChange={handleChange}
          required
        >
          <option value="">Select Issue Type</option>
          <option value="Safety">Safety</option>
          <option value="Equipment">Equipment</option>
          <option value="Infrastructure">Infrastructure</option>
          <option value="Other">Other</option>
        </select>
        <textarea
          className="form-control mb-3"
          name="description"
          placeholder="Describe the issue"
          value={form.description}
          onChange={handleChange}
          required
        />
        <button className="btn-ecl" type="submit">Submit</button>
      </form>
      {status && <p className="mt-3">{status}</p>}
    </div>
  );
}