
import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Contact() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const navigate = useNavigate();
  const token = localStorage.getItem("auth_token");

  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        "http://127.0.0.1:8000/api/contact",
        { message },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStatus("Thank you! Your message has been sent.");
      setMessage("");
    } catch (err) {
      setStatus("Something went wrong. Please try again.");
    }
  };

  if (!token) return null;

  return (
    <div className="container py-5">
      <h2>Contact Us</h2>
      <form onSubmit={handleSubmit}>
        <input
          className="form-control mb-3"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <textarea
          className="form-control mb-3"
          placeholder="Message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />
        <button className="btn-ecl" type="submit">Submit</button>
      </form>
      {status && <p className="mt-3">{status}</p>}
    </div>
  );
}