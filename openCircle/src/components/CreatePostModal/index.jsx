import { Modal, Button, Form } from "react-bootstrap";
import { useFormik } from "formik";
import usePosts from "../../hooks/ussePosts";
import { createPostSchema } from "./validationSchema";
import "./CreatePostModal.css";

const CreatePostModal = ({ show, handleClose }) => {
  const { addPost } = usePosts();

  const formik = useFormik({
    initialValues: {
      community: "programming",
      title: "",
      description: "",
      image: "",
      flair: "Discussion",
    },
    validationSchema: createPostSchema,
    onSubmit: async (values, { resetForm, setSubmitting }) => {
      try {
        await addPost(values);
        resetForm();
        handleClose();
      } catch (err) {
        console.error(err);
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <Modal show={show} onHide={handleClose} centered size="lg">
      <Modal.Header closeButton className="border-0 pb-0">
        <Modal.Title className="fw-bold">Create a Post</Modal.Title>
      </Modal.Header>
      <Form onSubmit={formik.handleSubmit}>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label className="small fw-semibold">Community</Form.Label>
            <Form.Select
              name="community"
              value={formik.values.community}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              isInvalid={formik.touched.community && !!formik.errors.community}
              className="rounded-3"
            >
              <option value="programming">r/programming</option>
              <option value="gaming">r/gaming</option>
              <option value="reactjs">r/reactjs</option>
              <option value="webdev">r/webdev</option>
            </Form.Select>
            <Form.Control.Feedback type="invalid">
              {formik.errors.community}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="small fw-semibold">Post Title</Form.Label>
            <Form.Control
              type="text"
              name="title"
              placeholder="An interesting title"
              value={formik.values.title}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              isInvalid={formik.touched.title && !!formik.errors.title}
              className="rounded-3"
            />
            <Form.Control.Feedback type="invalid">
              {formik.errors.title}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="small fw-semibold">Body Content</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              name="description"
              placeholder="Text (optional)"
              value={formik.values.description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              isInvalid={
                formik.touched.description && !!formik.errors.description
              }
              className="rounded-3"
            />
            <Form.Control.Feedback type="invalid">
              {formik.errors.description}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="small fw-semibold">Image URL (Optional)</Form.Label>
            <Form.Control
              type="text"
              name="image"
              placeholder="https://images.unsplash.com/photo-..."
              value={formik.values.image}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              isInvalid={formik.touched.image && !!formik.errors.image}
              className="rounded-3"
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer className="border-0 pt-0">
          <Button variant="light" onClick={handleClose} className="rounded-3 px-4">
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={formik.isSubmitting}
            className="fw-bold text-white rounded-3 px-4"
            style={{ backgroundColor: "#ff4500", borderColor: "#ff4500" }}
          >
            {formik.isSubmitting ? "Posting..." : "Post"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default CreatePostModal;