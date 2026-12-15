import { useState, useEffect } from "react";
import { Modal, Button, Form, Alert } from "react-bootstrap";
import usePosts from "../../hooks/usePosts";

const EditPostModal = ({ show, onHide, post }) => {
  const { editPost } = usePosts();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [flair, setFlair] = useState("Discussion");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (post) {
      setTitle(post.title || "");
      setDescription(post.description || "");
      setFlair(post.flair || "Discussion");
    }
  }, [post]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const postId = post._id || post.id;
      await editPost(postId, { title, description, flair });
      onHide();
    } catch (err) {
      setError(err.message || "Failed to update post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title className="fw-bold fs-5">Edit Post</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger" className="py-2 small">{error}</Alert>}

          <Form.Group className="mb-3">
            <Form.Label className="small fw-bold">Title</Form.Label>
            <Form.Control
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="small fw-bold">Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="small fw-bold">Flair</Form.Label>
            <Form.Select
              value={flair}
              onChange={(e) => setFlair(e.target.value)}
            >
              <option value="Discussion">Discussion</option>
              <option value="Question">Question</option>
              <option value="News">News</option>
              <option value="Showcase">Showcase</option>
              <option value="Help">Help</option>
            </Form.Select>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide} disabled={loading}>
            Cancel
          </Button>
          <Button variant="warning" type="submit" disabled={loading} className="text-white fw-bold">
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default EditPostModal;
