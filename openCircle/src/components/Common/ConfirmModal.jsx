import { Modal, Button } from "react-bootstrap";

const ConfirmModal = ({ show, onHide, onConfirm, title = "Confirm Action", message = "Are you sure you want to proceed?", loading = false }) => {
  return (
    <Modal show={show} onHide={onHide} centered size="sm">
      <Modal.Header closeButton>
        <Modal.Title className="fs-6 fw-bold">{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body className="small text-secondary">{message}</Modal.Body>
      <Modal.Footer className="border-0 pt-0">
        <Button variant="light" size="sm" onClick={onHide} disabled={loading}>
          Cancel
        </Button>
        <Button variant="danger" size="sm" onClick={onConfirm} disabled={loading}>
          {loading ? "Deleting..." : "Delete"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ConfirmModal;
