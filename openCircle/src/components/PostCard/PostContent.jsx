import { Card } from "react-bootstrap";
import './PostCard.css'
const PostContent = ({ title, description }) => {
  return (
    <Card.Body>

      <Card.Title>{title}</Card.Title>

      <Card.Text>{description}</Card.Text>

    </Card.Body>
  );
};

export default PostContent;