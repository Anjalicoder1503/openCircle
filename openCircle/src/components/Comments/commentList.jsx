import CommentCard from "./CommentCard";

const CommentList = ({ comments, onDelete }) => {
  if (comments.length === 0) {
    return (
      <p className="text-center text-muted mt-4">
        No comments yet.
      </p>
    );
  }

  return (
    <>
      {comments.map((comment) => (
        <CommentCard
          key={comment.id}
          comment={comment}
          onDelete={onDelete}
        />
      ))}
    </>
  );
};

export default CommentList;