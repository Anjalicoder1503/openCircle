import { useState } from "react";
import { Card } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

import PostHeader from "./PostHeader";
import PostContent from "./PostContent";
import PostMedia from "./PostMedia";
import PostActions from "./PostActions";
import EditPostModal from "../EditPostModal";
import ConfirmModal from "../Common/ConfirmModal";
import ReportModal from "../ReportModal";
import usePosts from "../../hooks/usePosts";

import "./PostCard.css";

const PostCard = ({ post }) => {
  const navigate = useNavigate();
  const { deletePost } = usePosts();

  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const postId = post._id || post.id;

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await deletePost(postId);
      setShowDeleteModal(false);
    } catch (err) {
      alert(err.message || "Failed to delete post");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Card className="post-card mb-3 shadow-sm border-0 rounded-3">
        <div
          className="post-click-area"
          onClick={() => navigate(`/post/${postId}`)}
          style={{ cursor: "pointer" }}
        >
          <PostHeader
            community={post.community?.name || post.community}
            author={post.author?.username || (typeof post.author === "string" ? post.author : "anonymous")}
            createdAt={post.createdAt}
          />

          <PostContent title={post.title} description={post.description} />

          <PostMedia post={post} />
        </div>

        <PostActions
          post={post}
          onEdit={() => setShowEditModal(true)}
          onDelete={() => setShowDeleteModal(true)}
          onReport={() => setShowReportModal(true)}
        />
      </Card>

      {/* Edit Modal */}
      {showEditModal && (
        <EditPostModal
          show={showEditModal}
          onHide={() => setShowEditModal(false)}
          post={post}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <ConfirmModal
          show={showDeleteModal}
          onHide={() => setShowDeleteModal(false)}
          onConfirm={handleDelete}
          title="Delete Post"
          message="Are you sure you want to delete this post? This action cannot be undone."
          loading={deleting}
        />
      )}

      {/* Report Modal */}
      {showReportModal && (
        <ReportModal
          show={showReportModal}
          onHide={() => setShowReportModal(false)}
          targetType="post"
          targetId={postId}
        />
      )}
    </>
  );
};

export default PostCard;
