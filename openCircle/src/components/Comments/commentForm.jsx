import { Button, Form } from "react-bootstrap";
import { useFormik } from "formik";
import { commentSchema } from "./validationSchema";

const CommentForm = ({ onSubmit }) => {
  const formik = useFormik({
    initialValues: {
      comment: "",
    },

    validationSchema: commentSchema,

    onSubmit: (values, { resetForm }) => {
      onSubmit(values.comment);
      resetForm();
    },
  });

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