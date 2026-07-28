import { Card, ListGroup } from "react-bootstrap";
import { BiTrendingUp } from "react-icons/bi";
import { TbTrendingUp } from "react-icons/tb";

const posts = [
  "Learning React Hooks",
  "MERN Authentication",
  "JavaScript Tips",
];

const TrendingPosts = () => {
  return (
    <Card className="sidebar-card mb-3">
      <Card.Body>
        <Card.Title><BiTrendingUp style={{border:"1px solid black",backgroundColor:"lightblue"}}/> Trending Posts</Card.Title>

        <ListGroup variant="flush">
          {posts.map((post) => (
            <ListGroup.Item key={post}>
              {post}
            </ListGroup.Item>
          ))}
        </ListGroup>
      </Card.Body>
    </Card>
  );
};

export default TrendingPosts;