import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function MyRecords() {
  const [data, setData] = useState(null);
  const [reopenForms, setReopenForms] = useState({});
  const navigate = useNavigate();
  const token = localStorage.getItem("auth_token");
  const email = localStorage.getItem("auth_name");

  const fetchData = () => {
    if (!token) {
      navigate("/login");
      return;
    }
    axios
      .get("http://127.0.0.1:8000/api/my-records", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setData(res.data))
      .catch(() => {
        localStorage.clear();
        navigate("/login");
      });
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const setReopenField = (issueId, field, value) => {
    setReopenForms((prev) => ({ ...prev, [issueId]: { ...prev[issueId], [field]: value } }));
  };

  const submitReopen = async (issueId) => {
    const form = reopenForms[issueId] || {};
    if (!form.description || form.description.trim() === "") {
      alert("Description is required to request a reopen.");
      return;
    }
    const formData = new FormData();
    formData.append("email", data.issues.find((i) => i.id === issueId).email);
    formData.append("description", form.description);
    if (form.file) formData.append("attachment", form.file);
    try {
      await axios.post(
        `http://127.0.0.1:8000/api/issues/${issueId}/reopen`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      alert("Reopen request submitted.");
      setReopenForms((prev) => ({ ...prev, [issueId]: { description: "", file: null } }));
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to submit reopen request.");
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
              <strong>{a.actor === "admin" ? "Staff" : "You"}</strong>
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

  const renderIssues = (items) => (
    <div className="mb-4">
      <h4>Your Reported Issues</h4>
      {items.length === 0 ? (
        <p className="text-muted">No records found.</p>
      ) : (
        items.map((issue) => {
          const form = reopenForms[issue.id] || {};
          return (
            <div key={issue.id} className="border rounded p-3 mb-2 bg-white">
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
              <p className="mb-0 text-muted" style={{ fontSize: "0.85em" }}>
                Submitted: {new Date(issue.created_at).toLocaleString()}
              </p>

              <h6 className="mt-3">Action History</h6>
              {renderActionChain(issue.actions)}

              {issue.status === "Resolved" && (
                <div className="mt-2">
                  <p className="fw-bold">Not satisfied? Request to reopen:</p>
                  <textarea
                    className="form-control form-control-sm mb-1"
                    placeholder="Describe your problem (required)"
                    value={form.description || ""}
                    onChange={(e) => setReopenField(issue.id, "description", e.target.value)}
                  />
                  <input
                    type="file"
                    className="form-control form-control-sm mb-1"
                    onChange={(e) => setReopenField(issue.id, "file", e.target.files[0])}
                  />
                  <button className="btn btn-sm btn-danger" onClick={() => submitReopen(issue.id)}>
                    Request Reopen
                  </button>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );

  const renderList = (title, items, fields) => (
    <div className="mb-4">
      <h4>{title}</h4>
      {items.length === 0 ? (
        <p className="text-muted">No records found.</p>
      ) : (
        items.map((item) => (
          <div key={item.id} className="border rounded p-3 mb-2 bg-white">
            {fields.map((f) => (
              <p key={f} className="mb-1"><strong>{f}:</strong> {item[f]}</p>
            ))}
            <p className="mb-0 text-muted" style={{ fontSize: "0.85em" }}>
              Submitted: {new Date(item.created_at).toLocaleString()}
            </p>
          </div>
        ))
      )}
    </div>
  );

  if (!data) return <div className="container py-5">Loading...</div>;

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>My Records</h2>
        <button className="btn-ecl" onClick={handleLogout}>Logout</button>
      </div>
      {renderList("Feedback", data.feedback, ["name", "email", "message"])}
      {renderIssues(data.issues)}
      {renderList("Contact Messages", data.contact, ["name", "email", "message"])}
    </div>
  );
}
