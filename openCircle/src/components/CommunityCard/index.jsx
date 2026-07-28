import { Card, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "./CommunityCard.css";

const CommunityCard = ({ community }) => {
  const navigate = useNavigate();

  return (
    <Card className="community-card mb-3">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h5>r/{community.name}</h5>
            <p className="text-muted mb-1">
              {community.members} members
            </p>
          </div>

          <Button
            onClick={() =>
              navigate(`/community/${community.name}`)
            }
          >
            View
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
};

export default CommunityCard;