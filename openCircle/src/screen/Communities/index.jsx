import { useEffect, useState } from "react";
import { Container, Spinner, Alert, Form } from "react-bootstrap";

import CommunityCard from "../../components/CommunityCard";
import { api } from "../../services/api";

import "./Communities.css";

export default function Communities() {
  const [communities, setCommunities] = useState([]);

  const [filteredCommunities, setFilteredCommunities] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchCommunities = async () => {
      try {
        setLoading(true);

        const data = await api.getCommunities();

        /*
          Backend kabhi:
          [
            {}
          ]

          ya

          {
            communities:[]
          }

          dono handle
        */

        const list = Array.isArray(data) ? data : data.communities || [];

        setCommunities(list);

        setFilteredCommunities(list);
      } catch (err) {
        console.log(err);

        setError(err.message || "Failed to load communities");
      } finally {
        setLoading(false);
      }
    };

    fetchCommunities();
  }, []);

  const handleSearch = (e) => {
    const value = e.target.value.toLowerCase();

    setSearch(value);

    const result = communities.filter((community) => {
      return (
        community.name?.toLowerCase().includes(value) ||
        community.description?.toLowerCase().includes(value)
      );
    });

    setFilteredCommunities(result);
  };

  return (
    <Container className="communities-page py-4">
      <div className="mb-4">
        <h2 className="fw-bold">Explore Communities</h2>

        <p className="text-muted">
          Discover communities and join conversations.
        </p>
      </div>

      <Form.Control
        type="text"
        placeholder="Search communities..."
        value={search}
        onChange={handleSearch}
        className="community-search mb-4"
      />

      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" />

          <p className="text-muted mt-3">Loading communities...</p>
        </div>
      ) : filteredCommunities.length === 0 ? (
        <div className="text-center py-5">
          <h5>No communities found</h5>

          <p className="text-muted">Try searching something else.</p>
        </div>
      ) : (
        filteredCommunities.map((community) => (
          <CommunityCard
            key={community._id || community.name}
            community={community}
          />
        ))
      )}
    </Container>
  );
}
