
import './PostCard.css'
const PostImage = ({ image }) => {

  if (!image) return null;

  return (
    <div className="post-image">

      <img
        src={image}
        alt="Post"
      />

    </div>
  );
};

export default PostImage;