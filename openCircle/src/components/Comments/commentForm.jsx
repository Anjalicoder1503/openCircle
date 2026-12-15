import { Button, Form } from "react-bootstrap";
import { useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import { commentSchema } from "./validationSchema";
import { useAuth } from "../../context/AuthContext";

const CommentForm = ({ onSubmit }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      comment: "",
    },

    validationSchema: commentSchema,

    onSubmit: (values, { resetForm }) => {
      if (!user) {
        navigate("/login");
        return;
      }
      onSubmit(values.comment);
      resetForm();
    },
  });

  if (!user) {
    return (
      <div className="p-3 bg-light rounded-3 text-center my-3 border">
        <p className="mb-2 text-muted small">Log in or sign up to leave a comment</p>
        <div className="d-flex justify-content-center gap-2">
          <Button size="sm" variant="outline-secondary" onClick={() => navigate("/login")}>
            Log In
          </Button>
          <Button size="sm" variant="warning" className="text-white fw-bold" onClick={() => navigate("/register")}>
            Sign Up
          </Button>
        </div>
      </div>
    );
  }

  const isCommentEmpty = !formik.values.comment.trim();

  const handleCancel = () => {
    formik.resetForm();
  };

  return (
    <div className="comment-form-container">
      <Form onSubmit={formik.handleSubmit}>
        <Form.Group>
          <Form.Control
            as="textarea"
            rows={4}
            name="comment"
            placeholder="What are your thoughts?"
            value={formik.values.comment}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            isInvalid={
              formik.touched.comment &&
              !!formik.errors.comment
            }
          />

          <Form.Control.Feedback type="invalid">
            {formik.errors.comment}
          </Form.Control.Feedback>
        </Form.Group>

        <div className="d-flex justify-content-end gap-2 mt-3">
          <Button
            variant="outline-secondary"
            type="button"
            onClick={handleCancel}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={isCommentEmpty}
          >
            Comment
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default CommentForm;