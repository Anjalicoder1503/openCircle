import { Card, Button, Badge } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { FiUsers, FiArrowRight } from "react-icons/fi";

import "./CommunityCard.css";

export default function CommunityCard({ community }) {
  const navigate = useNavigate();

  if (!community) return null;

  const SERVER_URL = "http://localhost:5000";

  const getImageUrl = (image) => {
    if (!image) return null;

    if (image.startsWith("http")) {
      return image;
    }

    return `${SERVER_URL}${image}`;
  };

  const iconUrl = getImageUrl(community.icon);

  const bannerUrl = getImageUrl(community.banner);

  const membersCount = community.membersCount ?? community.members?.length ?? 0;

  return (
    <Card className="community-card border-0 shadow-sm">
      {/* Banner */}

      <div
        className={`community-banner ${!bannerUrl ? "default-banner" : ""}`}
        style={
          bannerUrl
            ? {
                backgroundImage: `url(${bannerUrl})`,
              }
            : {}
        }
      />

      <Card.Body>
        <div className="d-flex align-items-center gap-3">
          {/* Community Icon */}

          <div className="community-icon">
            {iconUrl ? (
              <img src={iconUrl} alt={community.name} />
            ) : (
              <span>{community.name?.charAt(0)?.toUpperCase() || "C"}</span>
            )}
          </div>

          <div className="flex-grow-1">
            <h5 className="fw-bold mb-1">r/{community.name}</h5>

            <p className="text-muted small mb-2">
              {community.description || "No description available"}
            </p>

            <Badge bg="light" text="dark">
              <FiUsers className="me-1" />
              {membersCount} members
            </Badge>
          </div>
        </div>

        <Button
          className="view-community-btn w-100 mt-4 rounded-pill"
          onClick={() => {
            navigate(`/community/${community.name}`);
          }}
        >
          View Community
          <FiArrowRight className="ms-2" />
        </Button>
      </Card.Body>
    </Card>
  );
}
