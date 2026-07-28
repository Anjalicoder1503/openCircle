import { Card, Button } from "react-bootstrap";
import {
  FiArrowUp,
  FiArrowDown,
  FiTrash2,
} from "react-icons/fi";

const CommentCard = ({ comment, onDelete }) => {
  const author = comment.author || comment.username || "anonymous";
  const content = comment.content || comment.text || "";
  const commentId = comment.id || comment._id;

  return (
    <Card className="comment-card mb-3 border-0 shadow-sm rounded-3">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start">
          <div className="d-flex align-items-center gap-2">
            <img
              src={comment.authorAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${author}`}
              alt="avatar"
              style={{ width: "28px", height: "28px", borderRadius: "50%" }}
            />
            <div>
              <h6 className="mb-0 fw-bold small">u/{author}</h6>
              <small className="text-muted fs-7">
                {comment.createdAt ? new Date(comment.createdAt).toLocaleDateString() : "Just now"}
              </small>
            </div>
          </div>

          <Button
            variant="link"
            className="text-danger p-0"
            onClick={() => onDelete(commentId)}
            title="Delete comment"
          >
            <FiTrash2 />
          </Button>
        </div>

        <p className="mt-2 mb-2 text-dark">{content}</p>

        <div className="comment-actions d-flex align-items-center gap-2 small text-muted">
          <button className="comment-btn border-0 bg-transparent p-0">
            <FiArrowUp />
          </button>
          <span>{comment.votes || 0}</span>
          <button className="comment-btn border-0 bg-transparent p-0">
            <FiArrowDown />
          </button>
        </div>
      </Card.Body>
    </Card>
  );
};

export default CommentCard;