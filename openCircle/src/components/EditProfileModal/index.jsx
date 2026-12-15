import { useState, useEffect } from "react";
import { Modal, Button, Form, Alert } from "react-bootstrap";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";

const EditProfileModal = ({ show, onHide }) => {
  const { user, updateUser } = useAuth();
  const [bio, setBio] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setBio(user.bio || "");
      setAvatarUrl(user.avatar || "");
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const formData = new FormData();
      formData.append("bio", bio);

      if (avatarFile) {
        formData.append("avatar", avatarFile);
      } else if (avatarUrl) {
        formData.append("avatar", avatarUrl);
      }

      const res = await api.updateProfile(formData);
      if (res?.user) {
        updateUser(res.user);
      }
      onHide();
    } catch (err) {
      setError(err.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title className="fw-bold fs-5">Edit Profile</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger" className="py-2 small">{error}</Alert>}

          <Form.Group className="mb-3">
            <Form.Label className="small fw-bold">Bio</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              placeholder="Tell the community about yourself..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="small fw-bold">Upload New Avatar Image</Form.Label>
            <Form.Control
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  if (file.size > 5 * 1024 * 1024) {
                    setError("Avatar image must be under 5MB");
                    return;
                  }
                  setError("");
                  setAvatarFile(file);
                }
              }}
            />
            <Form.Text className="text-muted small">Max file size: 5MB</Form.Text>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="small fw-bold">Or Avatar Image URL</Form.Label>
            <Form.Control
              type="url"
              placeholder="https://..."
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide} disabled={loading}>
            Cancel
          </Button>
          <Button variant="warning" type="submit" disabled={loading} className="text-white fw-bold">
            {loading ? "Saving..." : "Save Profile"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default EditProfileModal;
