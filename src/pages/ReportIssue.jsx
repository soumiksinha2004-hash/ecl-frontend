import { useState } from "react";
import axios from "axios";

export default function ReportIssue() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    issue_type: "",
    description: "",
  });
  const [status, setStatus] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://127.0.0.1:8000/api/issues", form);
      setStatus("Thank you! Issue reported.");
      setForm({ name: "", email: "", issue_type: "", description: "" });
    } catch (err) {
      setStatus("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="container py-5">
      <h2>Report Issue</h2>
      <form onSubmit={handleSubmit}>
        <input
          className="form-control mb-3"
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <input
          className="form-control mb-3"
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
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