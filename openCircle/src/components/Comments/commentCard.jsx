import { useState } from "react";
import { Card, Button } from "react-bootstrap";
import { FiArrowUp, FiArrowDown, FiTrash2, FiFlag } from "react-icons/fi";
import useComments from "../../hooks/useComments";
import { useAuth } from "../../context/AuthContext";
import ConfirmModal from "../Common/ConfirmModal";
import ReportModal from "../ReportModal";

const CommentCard = ({ comment, onDelete }) => {
  const { voteComment } = useComments();
  const { user } = useAuth();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const author = comment.author?.username || (typeof comment.author === "string" ? comment.author : "anonymous");
  const authorId = comment.author?._id || comment.author?.id || comment.author;
  const content = comment.content || comment.text || "";
  const commentId = comment.id || comment._id;

  const currentUserId = user?.id || user?._id;
  const isAuthor =
    (currentUserId && authorId && String(currentUserId) === String(authorId)) ||
    (user?.username && author === user.username);
  const isAdmin = user?.role === "admin";

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await onDelete(commentId);
      setShowDeleteModal(false);
    } catch (err) {
      alert(err.message || "Failed to delete comment");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Card className="comment-card mb-3 border-0 shadow-sm rounded-3">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-start">
            <div className="d-flex align-items-center gap-2">
              <img
                src={
                  comment.authorAvatar ||
                  `https://api.dicebear.com/7.x/bottts/svg?seed=${author}`
                }
                alt="avatar"
                style={{ width: "28px", height: "28px", borderRadius: "50%" }}
              />
              <div>
                <h6 className="mb-0 fw-bold small">u/{author}</h6>
                <small className="text-muted fs-7">
                  {comment.createdAt
                    ? new Date(comment.createdAt).toLocaleDateString()
                    : "Just now"}
                </small>
              </div>
            </div>

            <div className="d-flex gap-2">
              {(isAuthor || isAdmin) && (
                <Button
                  variant="link"
                  className="text-danger p-0"
                  onClick={() => setShowDeleteModal(true)}
                  title="Delete comment"
                >
                  <FiTrash2 />
                </Button>
              )}
              {!isAuthor && user && (
                <Button
                  variant="link"
                  className="text-secondary p-0"
                  onClick={() => setShowReportModal(true)}
                  title="Report comment"
                >
                  <FiFlag />
                </Button>
              )}
            </div>
          </div>

          <p className="mt-2 mb-2 text-dark">{content}</p>

          <div className="comment-actions d-flex align-items-center gap-2 small text-muted">
            <button
              className={`comment-btn border-0 bg-transparent p-0 ${
                comment.userVote === "up" ? "text-warning fw-bold" : ""
              }`}
              onClick={() => voteComment(commentId, "up")}
            >
              <FiArrowUp />
            </button>
            <span>{comment.votes || 0}</span>
            <button
              className={`comment-btn border-0 bg-transparent p-0 ${
                comment.userVote === "down" ? "text-primary fw-bold" : ""
              }`}
              onClick={() => voteComment(commentId, "down")}
            >
              <FiArrowDown />
            </button>
          </div>
        </Card.Body>
      </Card>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <ConfirmModal
          show={showDeleteModal}
          onHide={() => setShowDeleteModal(false)}
          onConfirm={handleDelete}
          title="Delete Comment"
          message="Are you sure you want to delete this comment?"
          loading={deleting}
        />
      )}

      {/* Report Modal */}
      {showReportModal && (
        <ReportModal
          show={showReportModal}
          onHide={() => setShowReportModal(false)}
          targetType="comment"
          targetId={commentId}
        />
      )}
    </>
  );
};

export default CommentCard;