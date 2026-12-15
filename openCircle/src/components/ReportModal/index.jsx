import { useState } from "react";
import { Modal, Button, Form, Alert } from "react-bootstrap";
import { api } from "../../services/api";

const ReportModal = ({ show, onHide, targetType, targetId }) => {
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError("Please specify a reason for the report");
      return;
    }

    try {
      setLoading(true);
      setError("");
      await api.createReport({ targetType, targetId, reason });
      setSuccess("Report submitted successfully for admin review.");
      setTimeout(() => {
        setSuccess("");
        setReason("");
        onHide();
      }, 1500);
    } catch (err) {
      setError(err.message || "Failed to submit report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered size="sm">
      <Modal.Header closeButton>
        <Modal.Title className="fw-bold fs-6">Report {targetType === "post" ? "Post" : "Comment"}</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger" className="py-2 small">{error}</Alert>}
          {success && <Alert variant="success" className="py-2 small">{success}</Alert>}

          <Form.Group>
            <Form.Label className="small fw-bold">Reason for Report</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              placeholder="Spam, harassment, inappropriate content..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" size="sm" onClick={onHide} disabled={loading}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit Report"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default ReportModal;
