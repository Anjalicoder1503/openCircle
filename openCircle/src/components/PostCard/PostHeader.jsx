import { Card } from "react-bootstrap";
import { BsDot } from "react-icons/bs";

import "./PostCard.css";

const PostHeader = ({ community, author, createdAt }) => {
  const time = createdAt ? new Date(createdAt).toLocaleDateString() : "recent";

  return (
    <Card.Header className="post-header">
      <div className="d-flex align-items-center gap-2">
        <div className="community-avatar">
          {community?.charAt(0).toUpperCase()}
        </div>

        <div>
          <h6 className="mb-0">c/{community}</h6>

          <small className="text-muted">
            Posted by u/{author}
            <BsDot />
            {time}
          </small>
        </div>
      </div>
    </Card.Header>
  );
};

export default PostHeader;
