import { useEffect, useState } from "react";
import { Container, Spinner } from "react-bootstrap";
import CommunityCard from "../../components/CommunityCard";
import { api } from "../../services/api";
import './Communities.css';

const Communities = () => {
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchComms = async () => {
      try {
        const data = await api.getCommunities();
        setCommunities(data);
      } catch (err) {
        console.warn("Failed to fetch communities", err);
      } finally {
        setLoading(false);
      }
    };
    fetchComms();
  }, []);

  return (
    <Container className="communities-page py-3">
      <h3 className="mb-4 fw-bold">Explore Communities</h3>

      {loading ? (
        <div className="text-center py-4">
          <Spinner animation="border" variant="warning" />
        </div>
      ) : (
        communities.map((community) => (
          <CommunityCard key={community.id || community._id || community.name} community={community} />
        ))
      )}
    </Container>
  );
};

export default Communities;