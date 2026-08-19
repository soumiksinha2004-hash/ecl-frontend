
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Feedback from "./pages/Feedback";
import ReportIssue from "./pages/ReportIssue";
import Contact from "./pages/Contact";
import Track from "./pages/Track";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RegisterEmployee from "./pages/RegisterEmployee";
import AdminLogin from "./pages/AdminLogin";
import Dashboard from "./pages/Dashboard";
import MyRecords from "./pages/MyRecords";

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/feedback" element={<Feedback />} />
        <Route path="/report-issue" element={<ReportIssue />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/track" element={<Track />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register-employee" element={<RegisterEmployee />} />
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/my-records" element={<MyRecords />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}