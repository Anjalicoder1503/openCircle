import { Card, ListGroup } from "react-bootstrap";
import { BiTrafficCone, BiTrophy } from "react-icons/bi";
import { Bs0Circle, BsCup, BsPeople, BsPeopleFill, BsTrophyFill } from "react-icons/bs";

const users = [
  "John Doe",
  "Alex Smith",
  "Emma Watson",
];

const TopContributors = () => {
  return (
    <Card className="sidebar-card mb-3">
      <Card.Body>
        <Card.Title><BsTrophyFill style={{color:"yellow", fontSize: "22px",
    filter: "drop-shadow(0 0 3px black)"}}/>  Top Contributors</Card.Title>

        <ListGroup variant="flush">
          {users.map((user) => (
            <ListGroup.Item key={user}>
              <BsPeopleFill/> {user}
            </ListGroup.Item>
          ))}
        </ListGroup>
      </Card.Body>
    </Card>
  );
};

export default TopContributors;