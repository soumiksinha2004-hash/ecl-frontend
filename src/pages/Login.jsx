
import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await axios.post("http://127.0.0.1:8000/api/login", form);

      if (res.data.role === "admin") {
        setError("Admins should use the Admin Portal to log in.");
        return;
      }

      localStorage.setItem("auth_token", res.data.token);
      localStorage.setItem("auth_role", res.data.role);
      localStorage.setItem("auth_name", res.data.name);

      if (res.data.role === "employee") {
        navigate("/dashboard");
      } else {
        navigate("/my-records");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password.");
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: "400px" }}>
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <input className="form-control mb-3" name="email" type="email" placeholder="Email"
          value={form.email} onChange={handleChange} required />
        <input className="form-control mb-3" name="password" type="password" placeholder="Password"
          value={form.password} onChange={handleChange} required />
        <button className="btn-ecl" type="submit">Login</button>
      </form>
      {error && <p className="mt-3 text-danger">{error}</p>}
      <p className="mt-3">
        No account? <Link to="/register">Register as User</Link>
      </p>
      <p>
        Employee? <Link to="/register-employee">Register here</Link>
      </p>
    </div>
  );
}