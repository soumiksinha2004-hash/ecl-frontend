
import { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function RegisterEmployee() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const res = await axios.post("http://127.0.0.1:8000/api/register-employee", form);
      setMessage(res.data.message);
      setForm({ name: "", email: "", password: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: "400px" }}>
      <h2>Employee Registration</h2>
      <p className="text-muted">Your account will need admin approval before you can log in.</p>
      <form onSubmit={handleSubmit}>
        <input className="form-control mb-3" name="name" placeholder="Full Name"
          value={form.name} onChange={handleChange} required />
        <input className="form-control mb-3" name="email" type="email" placeholder="Email"
          value={form.email} onChange={handleChange} required />
        <input className="form-control mb-3" name="password" type="password" placeholder="Password"
          value={form.password} onChange={handleChange} required />
        <button className="btn-ecl" type="submit">Register</button>
      </form>
      {message && <p className="mt-3 text-success">{message}</p>}
      {error && <p className="mt-3 text-danger">{error}</p>}
      <p className="mt-3">
        Already approved? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}