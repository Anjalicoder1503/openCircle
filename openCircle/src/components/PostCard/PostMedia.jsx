import "./PostCard.css";

const PostMedia = ({ post }) => {
  if (!post.mediaUrl) return null;

  if (post.postType === "image") {
    return (
      <div className="post-image">
        <img src={post.mediaUrl} alt="post" />
      </div>
    );
  }

  if (post.postType === "video") {
    return (
      <div className="post-video">
        <video controls className="video-player">
          <source src={post.mediaUrl} type="video/mp4" />
          Your browser does not support video.
        </video>
      </div>
    );
  }

  return null;
};

export default PostMedia;
