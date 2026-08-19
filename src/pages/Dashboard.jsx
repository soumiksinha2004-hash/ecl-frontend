
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [pendingEmployees, setPendingEmployees] = useState([]);
  const [forms, setForms] = useState({});
  const navigate = useNavigate();
  const token = localStorage.getItem("auth_token");
  const role = localStorage.getItem("auth_role");

  const fetchData = () => {
    if (!token) {
      navigate("/login");
      return;
    }
    axios
      .get("http://127.0.0.1:8000/api/dashboard", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setData(res.data))
      .catch(() => {
        localStorage.clear();
        navigate("/login");
      });

    if (role === "admin") {
      axios
        .get("http://127.0.0.1:8000/api/employees/pending", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => setPendingEmployees(res.data))
        .catch(() => {});
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const handleEmployeeDecision = async (id, decision) => {
    try {
      await axios.post(
        `http://127.0.0.1:8000/api/employees/${id}/${decision}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchData();
    } catch (err) {
      alert("Action failed.");
    }
  };

  const setFormField = (key, field, value) => {
    setForms((prev) => ({ ...prev, [key]: { ...prev[key], [field]: value } }));
  };

  const submitAction = async (issueId, endpoint, formKey) => {
    const form = forms[formKey] || {};
    if (!form.description || form.description.trim() === "") {
      alert("Description is required.");
      return;
    }
    const formData = new FormData();
    formData.append("description", form.description);
    if (form.file) formData.append("attachment", form.file);
    try {
      await axios.post(
        `http://127.0.0.1:8000/api/issues/${issueId}/${endpoint}`,
        formData,
        { headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" } }
      );
      setForms((prev) => ({ ...prev, [formKey]: { description: "", file: null } }));
      fetchData();
    } catch (err) {
      alert("Action failed. Please try again.");
    }
  };

  const renderActionChain = (actions) => (
    <div className="mb-2">
      {actions.length === 0 ? (
        <p className="text-muted small">No actions yet.</p>
      ) : (
        actions.map((a) => (
          <div key={a.id} className="border-start ps-2 mb-2" style={{ borderLeftWidth: "3px" }}>
            <div>
              <strong>{a.actor === "admin" ? "Staff" : "Complainant"}</strong>
              {" - "}
              <span className="text-capitalize">{a.action_type.replace("_", " ")}</span>
            </div>
            <div>{a.description}</div>
            {a.attachment && (
              <a href={`http://127.0.0.1:8000/storage/${a.attachment}`} target="_blank" rel="noreferrer">
                View attachment
              </a>
            )}
            <div className="text-muted" style={{ fontSize: "0.8em" }}>
              {new Date(a.created_at).toLocaleString()}
            </div>
          </div>
        ))
      )}
    </div>
  );

  const renderActionForm = (issueId, label, endpoint, formKey, btnClass) => {
    const form = forms[formKey] || {};
    return (
      <div className="mb-2">
        <textarea
          className="form-control form-control-sm mb-1"
          placeholder="Description (required)"
          value={form.description || ""}
          onChange={(e) => setFormField(formKey, "description", e.target.value)}
        />
        <input
          type="file"
          className="form-control form-control-sm mb-1"
          onChange={(e) => setFormField(formKey, "file", e.target.files[0])}
        />
        <button className={`btn btn-sm ${btnClass}`} onClick={() => submitAction(issueId, endpoint, formKey)}>
          {label}
        </button>
      </div>
    );
  };

  const renderIssuesSection = (items) => (
    <div className="mb-5">
      <h4>Reported Issues ({items.length})</h4>
      {items.length === 0 ? (
        <p className="text-muted">No records.</p>
      ) : (
        items.map((issue) => (
          <div key={issue.id} className="border rounded p-3 mb-3 bg-white">
            <p className="mb-1"><strong>Name:</strong> {issue.name}</p>
            <p className="mb-1"><strong>Email:</strong> {issue.email}</p>
            <p className="mb-1"><strong>Type:</strong> {issue.issue_type}</p>
            <p className="mb-1"><strong>Description:</strong> {issue.description}</p>
            <p className="mb-1">
              <strong>Status:</strong>{" "}
              <span className={
                issue.status === "Resolved" ? "text-success fw-bold" :
                issue.status === "Reopen Requested" ? "text-danger fw-bold" :
                "text-warning fw-bold"
              }>
                {issue.status}
              </span>
            </p>
            <p className="text-muted" style={{ fontSize: "0.85em" }}>
              Submitted: {new Date(issue.created_at).toLocaleString()}
            </p>

            <h6 className="mt-3">Action History</h6>
            {renderActionChain(issue.actions)}

            {issue.status === "Pending" &&
              renderActionForm(issue.id, "Mark Resolved", "resolve", `${issue.id}_resolve`, "btn-warning")}

            {issue.status === "Reopen Requested" && (
              <div className="d-flex gap-4 flex-wrap">
                <div style={{ flex: 1, minWidth: "250px" }}>
                  <p className="fw-bold text-success">Approve Reopen</p>
                  {renderActionForm(issue.id, "Approve", "reopen/approve", `${issue.id}_approve`, "btn-success")}
                </div>
                <div style={{ flex: 1, minWidth: "250px" }}>
                  <p className="fw-bold text-danger">Reject Reopen</p>
                  {renderActionForm(issue.id, "Reject", "reopen/reject", `${issue.id}_reject`, "btn-danger")}
                </div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );

  const renderTable = (title, items, columns) => (
    <div className="mb-5">
      <h4>{title} ({items.length})</h4>
      {items.length === 0 ? (
        <p className="text-muted">No records.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="table table-bordered bg-white">
            <thead>
              <tr>
                {columns.map((c) => <th key={c}>{c}</th>)}
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  {columns.map((c) => <td key={c}>{item[c]}</td>)}
                  <td>{new Date(item.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  if (!data) return <div className="container py-5">Loading...</div>;

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>
          Staff Dashboard
          {role === "admin" && pendingEmployees.length > 0 && (
            <span className="badge bg-danger ms-2" style={{ fontSize: "0.5em", verticalAlign: "middle" }}>
              {pendingEmployees.length} pending
            </span>
          )}
        </h2>
        <button className="btn-ecl" onClick={handleLogout}>Logout</button>
      </div>

      {role === "admin" && (
        <div className="mb-5">
          <h4>Pending Employee Approvals ({pendingEmployees.length})</h4>
          {pendingEmployees.length === 0 ? (
            <p className="text-muted">No pending requests.</p>
          ) : (
            pendingEmployees.map((emp) => (
              <div key={emp.id} className="border rounded p-3 mb-2 bg-white d-flex justify-content-between align-items-center">
                <div>
                  <strong>{emp.name}</strong> - {emp.email}
                </div>
                <div className="d-flex gap-2">
                  <button className="btn btn-sm btn-success" onClick={() => handleEmployeeDecision(emp.id, "approve")}>Approve</button>
                  <button className="btn btn-sm btn-danger" onClick={() => handleEmployeeDecision(emp.id, "reject")}>Reject</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {renderTable("Feedback", data.feedback, ["name", "email", "message"])}
      {renderIssuesSection(data.issues)}
      {renderTable("Contact Messages", data.contact, ["name", "email", "message"])}
    </div>
  );
}