import { useEffect, useState } from "react";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { useParams } from "react-router-dom";
import {
  FiUsers,
  FiActivity,
  FiPlus,
  FiCheck,
  FiCalendar,
  FiGlobe,
} from "react-icons/fi";
import PostCard from "../../components/PostCard";
import usePosts from "../../hooks/ussePosts";
import { api } from "../../services/api";
import "./CommunityDetails.css";

const CommunityDetails = () => {
  const { name } = useParams();
  const { posts } = usePosts();
  const [community, setCommunity] = useState(null);
  const [joined, setJoined] = useState(false);
  const [membersCount, setMembersCount] = useState(1200000);

  useEffect(() => {
    const loadCommunity = async () => {
      try {
        const data = await api.getCommunityByName(name);
        setCommunity(data);
        setJoined(data.joined || false);
        setMembersCount(data.membersCount || 1000);
      } catch (err) {
        setCommunity({
          name,
          displayName: `r/${name}`,
          description: `A place for everything related to r/${name}`,
          membersCount: 1200,
        });
      }
    };
    loadCommunity();
  }, [name]);

  const handleToggleJoin = async () => {
    try {
      const updated = await api.joinCommunity(name);
      setJoined(updated.joined);
      setMembersCount(updated.membersCount);
    } catch (err) {
      setJoined((prev) => !prev);
      setMembersCount((prev) => (joined ? prev - 1 : prev + 1));
    }
  };

  const communityPosts = posts.filter(
    (post) => post.community.toLowerCase() === name.toLowerCase()
  );

  return (
    <div className="community-page pb-4">
      {/* Banner */}
      <div className="community-cover" style={{ backgroundImage: `url(${community?.banner || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200"})` }}>
        <div className="cover-overlay"></div>
      </div>

      {/* Header */}
      <div className="community-header px-3">
        <div className="community-logo">
          {community?.icon || name.charAt(0).toUpperCase()}
        </div>

        <div className="community-details">
          <div>
            <h2>r/{name}</h2>
            <p className="text-muted mb-1">
              {community?.description || `A place for everything related to r/${name}.`}
            </p>
            <div className="community-meta gap-3">
              <span>
                <FiUsers className="me-1" />
                {membersCount.toLocaleString()} Members
              </span>
              <span>
                <FiActivity className="me-1" />
                Online
              </span>
            </div>
          </div>

          <Button
            className={`join-btn ${joined ? "joined btn-success" : ""}`}
            onClick={handleToggleJoin}
          >
            {joined ? <FiCheck className="me-1" /> : <FiPlus className="me-1" />}
            {joined ? "Joined" : "Join"}
          </Button>
        </div>
      </div>

      {/* Content */}
      <Container fluid className="px-3">
        <Row className="g-4">
          {/* Posts Feed */}
          <Col lg={9}>
            <h5 className="fw-bold mb-3">Community Posts</h5>
            {communityPosts.length === 0 ? (
              <Card className="empty-card border-0 shadow-sm p-4 text-center">
                <Card.Body>
                  <h5 className="fw-bold">No posts in r/{name} yet</h5>
                  <p className="text-muted">
                    Be the first person to create one in this community!
                  </p>
                </Card.Body>
              </Card>
            ) : (
              communityPosts.map((post) => (
                <PostCard key={post.id || post._id} post={post} />
              ))
            )}
          </Col>

          {/* About Sidebar */}
          <Col lg={3}>
            <Card className="about-card border-0 shadow-sm">
              <Card.Body>
                <h5 className="fw-bold mb-3">About Community</h5>
                <p className="text-muted small">
                  {community?.description || "Share ideas, ask questions and connect with other members."}
                </p>

                <div className="about-item mb-2">
                  <FiCalendar className="me-2 text-warning" />
                  <div>
                    <small className="text-muted">Created</small>
                    <div className="fw-semibold">January 2024</div>
                  </div>
                </div>

                <div className="about-item mb-2">
                  <FiGlobe className="me-2 text-primary" />
                  <div>
                    <small className="text-muted">Type</small>
                    <div className="fw-semibold">Public Community</div>
                  </div>
                </div>

                <div className="about-item">
                  <FiUsers className="me-2 text-success" />
                  <div>
                    <small className="text-muted">Members</small>
                    <div className="fw-semibold">{membersCount.toLocaleString()}</div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default CommunityDetails;