
import { useState } from "react";
import axios from "axios";

export default function Track() {
  const [email, setEmail] = useState("");
  const [results, setResults] = useState(null);
  const [status, setStatus] = useState("");
  const [reopenForms, setReopenForms] = useState({});

  const doSearch = async (searchEmail) => {
    setStatus("Searching...");
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/track", {
        params: { email: searchEmail },
      });
      setResults(res.data);
      setStatus("");
    } catch (err) {
      setStatus("Something went wrong. Please try again.");
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setResults(null);
    doSearch(email);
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
    formData.append("email", email);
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
      doSearch(email);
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
              <strong>{a.actor === "admin" ? "Admin" : "You"}</strong>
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
      <h4>Reported Issues</h4>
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

  return (
    <div className="container py-5">
      <h2>Track Your Submissions</h2>
      <form onSubmit={handleSearch} className="mb-4">
        <input
          className="form-control mb-3"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <button className="btn-ecl" type="submit">Search</button>
      </form>

      {status && <p>{status}</p>}

      {results && (
        <div>
          {renderList("Feedback", results.feedback, ["name", "email", "message"])}
          {renderIssues(results.issues)}
          {renderList("Contact Messages", results.contact, ["name", "email", "message"])}
        </div>
      )}
    </div>
  );
}