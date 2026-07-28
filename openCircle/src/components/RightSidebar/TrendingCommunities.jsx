import { Card, ListGroup, Badge } from "react-bootstrap";
import { FaFire } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const communities = [
  "programming",
  "reactjs",
  "gaming",
  "webdev",
];

const TrendingCommunities = () => {
  const navigate = useNavigate();

  return (
    <Card className="sidebar-card mb-3 border-0 shadow-sm rounded-3">
      <Card.Body>
        <Card.Title className="fs-6 fw-bold mb-3 d-flex align-items-center gap-2">
          <FaFire style={{ color: "#ff4500", fontSize: "18px" }} />
          Trending Communities
        </Card.Title>

        <ListGroup variant="flush">
          {communities.map((community) => (
            <ListGroup.Item
              key={community}
              className="d-flex justify-content-between align-items-center px-0 py-2 border-bottom"
              style={{ cursor: "pointer" }}
              onClick={() => navigate(`/community/${community}`)}
            >
              <span className="fw-semibold text-dark small">r/{community}</span>
              <Badge bg="warning" className="text-dark small">Visit</Badge>
            </ListGroup.Item>
          ))}
        </ListGroup>
      </Card.Body>
    </Card>
  );
};

export default TrendingCommunities;