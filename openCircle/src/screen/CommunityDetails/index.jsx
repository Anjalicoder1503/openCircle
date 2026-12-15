import { useEffect, useState } from "react";
import { Container, Row, Col, Card, Button, Spinner } from "react-bootstrap";
import { useParams, useNavigate } from "react-router-dom";

import {
  FiUsers,
  FiPlus,
  FiCheck,
  FiCalendar,
  FiGlobe,
} from "react-icons/fi";

import PostCard from "../../components/PostCard";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import "./CommunityDetails.css";

const CommunityDetails = () => {
  const { name } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joined, setJoined] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const currentUserId = (user?.id || user?._id)?.toString();
  const creatorId = typeof community?.creator === "object" ? (community?.creator?._id || community?.creator?.id) : community?.creator;
  const isCreator = currentUserId && creatorId && String(currentUserId) === String(creatorId);

  useEffect(() => {
    const loadCommunity = async () => {
      try {
        setLoading(true);
        const data = await api.getCommunityByName(name);
        setCommunity(data);

        const currentUserId = (user?.id || user?._id)?.toString();
        if (currentUserId && data?.members) {
          const isJoined = data.members.some((m) => {
            const memberId = typeof m === "object" ? (m._id || m.id) : m;
            return memberId?.toString() === currentUserId;
          });
          setJoined(isJoined);
        } else {
          setJoined(false);
        }

        const postData = await api.getPosts({ community: name });
        setPosts(postData || []);
      } catch (error) {
        console.error("Failed to load community:", error);
      } finally {
        setLoading(false);
      }
    };

    loadCommunity();
  }, [name, user]);

  const handleJoinToggle = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    try {
      setActionLoading(true);
      if (joined) {
        await api.leaveCommunity(name);
        setJoined(false);
        setCommunity((prev) => ({
          ...prev,
          membersCount: Math.max(0, (prev.membersCount || 1) - 1),
        }));
      } else {
        await api.joinCommunity(name);
        setJoined(true);
        setCommunity((prev) => ({
          ...prev,
          membersCount: (prev.membersCount || 0) + 1,
        }));
      }

      const updated = await api.getCommunityByName(name);
      setCommunity(updated);
    } catch (error) {
      alert(error.message || "Failed to update community membership");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="warning" />
        <p className="text-muted mt-2">Loading Community...</p>
      </Container>
    );
  }

  if (!community) {
    return (
      <Container className="py-5 text-center">
        <h3>Community Not Found</h3>
        <Button variant="warning" className="mt-3" onClick={() => navigate("/communities")}>
          Back to Communities
        </Button>
      </Container>
    );
  }

  return (
    <div className="community-page">
      {/* COVER */}
      <div
        className="community-cover"
        style={{
          backgroundImage: `url(${
            community.banner ||
            "https://images.unsplash.com/photo-1555066931-4365d14bab8c"
          })`,
        }}
      >
        <div className="cover-overlay" />
      </div>

      {/* HEADER */}
      <div className="community-header">
        <div className="community-logo">
          {community.icon ? (
            <img src={community.icon} alt="icon" />
          ) : (
            <span>{community.name.charAt(0).toUpperCase()}</span>
          )}
        </div>

        <div className="community-details">
          <div>
            <h2>r/{community.name}</h2>
            <p>{community.description || "No description available"}</p>

            <div className="community-meta">
              <span>
                <FiUsers className="me-1" />
                {community.membersCount || 0} Members
              </span>
            </div>
          </div>

          {isCreator ? (
            <Button
              variant="secondary"
              disabled
              className="rounded-pill px-3 fw-bold"
              title="Community creator cannot leave this community"
            >
              Creator
            </Button>
          ) : (
            <Button
              className={joined ? "join-btn joined" : "join-btn"}
              onClick={handleJoinToggle}
              disabled={actionLoading}
            >
              {actionLoading ? (
                "..."
              ) : joined ? (
                <>
                  <FiCheck className="me-1" />
                  Joined
                </>
              ) : (
                <>
                  <FiPlus className="me-1" />
                  Join
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      <Container fluid>
        <Row className="g-4">
          {/* POSTS */}
          <Col lg={9}>
            <h5 className="fw-bold mb-3">Community Posts</h5>

            {posts.length === 0 ? (
              <Card className="p-5 text-center border-0 shadow-sm rounded-3">
                <h5>No posts in r/{community.name} yet</h5>
                <p className="text-muted">Be the first to publish a post in this community!</p>
              </Card>
            ) : (
              posts.map((post) => (
                <PostCard key={post._id || post.id} post={post} />
              ))
            )}
          </Col>

          {/* SIDEBAR */}
          <Col lg={3}>
            <Card className="border-0 shadow-sm rounded-3">
              <Card.Body>
                <h5 className="fw-bold mb-3">About Community</h5>
                <p className="text-muted small">{community.description || "Welcome to r/" + community.name}</p>

                <div className="about-item d-flex align-items-center gap-2 mb-2 small text-muted">
                  <FiCalendar />
                  <div>
                    <small className="d-block text-muted">Created</small>
                    <span className="fw-semibold text-dark">
                      {new Date(community.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="about-item d-flex align-items-center gap-2 mb-2 small text-muted">
                  <FiGlobe />
                  <div>
                    <small className="d-block text-muted">Type</small>
                    <span className="fw-semibold text-dark text-capitalize">{community.type || "Public"}</span>
                  </div>
                </div>

                <div className="about-item d-flex align-items-center gap-2 small text-muted">
                  <FiUsers />
                  <div>
                    <small className="d-block text-muted">Members</small>
                    <span className="fw-semibold text-dark">{community.membersCount || 0}</span>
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
