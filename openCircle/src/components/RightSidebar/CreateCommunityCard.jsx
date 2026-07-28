import { Card, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { api } from "../../services/api";

const CreateCommunityCard = () => {
  const navigate = useNavigate();

  const handleCreate = async () => {
    const name = prompt("Enter new community name (e.g., technology, sports, ai):");
    if (!name) return;
    const cleanName = name.toLowerCase().replace(/[^a-z0-9]/g, "");

    try {
      await api.createCommunity({
        name: cleanName,
        displayName: `r/${cleanName}`,
        description: `Official community for r/${cleanName}`,
        icon: "🎯",
      });
      navigate(`/community/${cleanName}`);
    } catch (err) {
      alert(err.message || "Failed to create community");
    }
  };

  return (
    <Card className="sidebar-card border-0 shadow-sm rounded-3">
      <Card.Body className="text-center p-3">
        <h6 className="fw-bold mb-1">Create a Community</h6>
        <p className="text-muted small mb-3">
          Build your own sub-circle and invite members to share ideas.
        </p>

        <Button
          onClick={handleCreate}
          className="w-100 fw-bold text-white rounded-3 py-2 small"
          style={{ backgroundColor: "#ff4500", borderColor: "#ff4500" }}
        >
          + Create Community
        </Button>
      </Card.Body>
    </Card>
  );
};

export default CreateCommunityCard;