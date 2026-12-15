import { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Button,
  Badge,
  Form,
  Alert,
  Spinner,
  Tab,
  Nav,
} from "react-bootstrap";
import {
  FiUsers,
  FiFileText,
  FiMessageSquare,
  FiGrid,
  FiFlag,
  FiShield,
  FiSlash,
  FiCheck,
  FiTrash2,
} from "react-icons/fi";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import ConfirmModal from "../../components/Common/ConfirmModal";

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  // Stats
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Users
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [usersLoading, setUsersLoading] = useState(false);

  // Reports
  const [reports, setReports] = useState([]);
  const [reportsLoading, setReportsLoading] = useState(false);

  // Posts
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(false);

  // Comments
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);

  // Communities
  const [communities, setCommunities] = useState([]);
  const [communitiesLoading, setCommunitiesLoading] = useState(false);

  // Modals & Feedback
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'post'|'comment'|'community', id }
  const [deleteLoading, setDeleteLoading] = useState(false);

  // 1. Fetch Stats
  const loadStats = async () => {
    try {
      setStatsLoading(true);
      const data = await api.getAdminStats();
      setStats(data);
    } catch (err) {
      setError(err.message || "Failed to load admin statistics");
    } finally {
      setStatsLoading(false);
    }
  };

  // 2. Fetch Users
  const loadUsers = async (search = "") => {
    try {
      setUsersLoading(true);
      const data = await api.getAdminUsers(search);
      setUsers(data || []);
    } catch (err) {
      setError(err.message || "Failed to load users");
    } finally {
      setUsersLoading(false);
    }
  };

  // 3. Fetch Reports
  const loadReports = async () => {
    try {
      setReportsLoading(true);
      const data = await api.getReports();
      setReports(data || []);
    } catch (err) {
      setError(err.message || "Failed to load reports");
    } finally {
      setReportsLoading(false);
    }
  };

  // 4. Fetch Posts for Content Moderation
  const loadPosts = async () => {
    try {
      setPostsLoading(true);
      const data = await api.getPosts();
      setPosts(data || []);
    } catch (err) {
      setError(err.message || "Failed to load posts");
    } finally {
      setPostsLoading(false);
    }
  };

  // 5. Fetch Comments for Moderation
  const loadComments = async () => {
    try {
      setCommentsLoading(true);
      const data = await api.getAdminComments();
      setComments(data || []);
    } catch (err) {
      setError(err.message || "Failed to load comments");
    } finally {
      setCommentsLoading(false);
    }
  };

  // 6. Fetch Communities for Moderation
  const loadCommunities = async () => {
    try {
      setCommunitiesLoading(true);
      const data = await api.getAdminCommunities();
      setCommunities(data || []);
    } catch (err) {
      setError(err.message || "Failed to load communities");
    } finally {
      setCommunitiesLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  useEffect(() => {
    if (activeTab === "users") loadUsers(userSearch);
    if (activeTab === "reports") loadReports();
    if (activeTab === "content") loadPosts();
    if (activeTab === "comments") loadComments();
    if (activeTab === "communities") loadCommunities();
  }, [activeTab]);

  // Handle Ban/Unban
  const handleToggleBan = async (userId) => {
    try {
      setError("");
      setMessage("");
      const res = await api.toggleBanUser(userId);
      setMessage(res.message);
      loadUsers(userSearch);
      loadStats();
    } catch (err) {
      setError(err.message || "Failed to update ban status");
    }
  };

  // Handle Role Change
  const handleRoleChange = async (userId, newRole) => {
    try {
      setError("");
      setMessage("");
      const res = await api.updateUserRole(userId, newRole);
      setMessage(res.message);
      loadUsers(userSearch);
    } catch (err) {
      setError(err.message || "Failed to update user role");
    }
  };

  // Handle Resolve/Dismiss Report
  const handleResolveReport = async (reportId, status) => {
    try {
      setError("");
      setMessage("");
      const res = await api.resolveReport(reportId, status);
      setMessage(res.message);
      loadReports();
      loadStats();
    } catch (err) {
      setError(err.message || "Failed to resolve report");
    }
  };

  // Handle Confirm Content Deletion
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleteLoading(true);
      setError("");
      setMessage("");

      if (deleteTarget.type === "post") {
        await api.deletePostAdmin(deleteTarget.id);
        setMessage("Post deleted by admin");
      } else if (deleteTarget.type === "comment") {
        await api.deleteCommentAdmin(deleteTarget.id);
        setMessage("Comment deleted by admin");
      } else if (deleteTarget.type === "community") {
        await api.deleteCommunityAdmin(deleteTarget.id);
        setMessage("Community deleted by admin");
      }

      setDeleteTarget(null);
      if (activeTab === "content") loadPosts();
      if (activeTab === "comments") loadComments();
      if (activeTab === "communities") loadCommunities();
      if (activeTab === "reports") loadReports();
      loadStats();
    } catch (err) {
      setError(err.message || "Failed to delete item");
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <Container fluid className="py-2">
      {/* Header Info */}
      <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
        <div>
          <h2 className="fw-bold mb-1 d-flex align-items-center gap-2">
            <FiShield className="text-warning" /> System Overview & Control Panel
          </h2>
          <p className="text-muted small mb-0">
            Real-time MongoDB statistics, user permissions, content moderation & community management.
          </p>
        </div>
      </div>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError("")}>
          {error}
        </Alert>
      )}
      {message && (
        <Alert variant="success" dismissible onClose={() => setMessage("")}>
          {message}
        </Alert>
      )}

      <Tab.Container activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
        <Nav
          variant="pills"
          className="mb-4 bg-white p-2 rounded-3 shadow-sm gap-2 flex-wrap"
        >
          <Nav.Item>
            <Nav.Link eventKey="overview" className="fw-bold">
              <FiGrid className="me-1" /> Overview
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="users" className="fw-bold">
              <FiUsers className="me-1" /> Users
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="content" className="fw-bold">
              <FiFileText className="me-1" /> Posts
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="comments" className="fw-bold">
              <FiMessageSquare className="me-1" /> Comments
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="communities" className="fw-bold">
              <FiGrid className="me-1" /> Communities
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="reports" className="fw-bold">
              <FiFlag className="me-1" /> Pending Reports (
              {stats?.totalReports || 0})
            </Nav.Link>
          </Nav.Item>
        </Nav>

        <Tab.Content>
          {/* OVERVIEW TAB */}
          <Tab.Pane eventKey="overview">
            {statsLoading ? (
              <div className="text-center py-5">
                <Spinner animation="border" variant="warning" />
              </div>
            ) : (
              <Row className="g-3 mb-4">
                <Col xs={12} sm={6} md={4} lg={2.4}>
                  <Card className="border-0 shadow-sm rounded-3 text-center py-3">
                    <Card.Body>
                      <FiUsers size={28} className="text-primary mb-2" />
                      <h3 className="fw-bold mb-0">{stats?.totalUsers || 0}</h3>
                      <small className="text-muted">Total Users</small>
                    </Card.Body>
                  </Card>
                </Col>
                <Col xs={12} sm={6} md={4} lg={2.4}>
                  <Card className="border-0 shadow-sm rounded-3 text-center py-3">
                    <Card.Body>
                      <FiFileText size={28} className="text-success mb-2" />
                      <h3 className="fw-bold mb-0">{stats?.totalPosts || 0}</h3>
                      <small className="text-muted">Total Posts</small>
                    </Card.Body>
                  </Card>
                </Col>
                <Col xs={12} sm={6} md={4} lg={2.4}>
                  <Card className="border-0 shadow-sm rounded-3 text-center py-3">
                    <Card.Body>
                      <FiMessageSquare size={28} className="text-info mb-2" />
                      <h3 className="fw-bold mb-0">
                        {stats?.totalComments || 0}
                      </h3>
                      <small className="text-muted">Total Comments</small>
                    </Card.Body>
                  </Card>
                </Col>
                <Col xs={12} sm={6} md={4} lg={2.4}>
                  <Card className="border-0 shadow-sm rounded-3 text-center py-3">
                    <Card.Body>
                      <FiGrid size={28} className="text-warning mb-2" />
                      <h3 className="fw-bold mb-0">
                        {stats?.totalCommunities || 0}
                      </h3>
                      <small className="text-muted">Communities</small>
                    </Card.Body>
                  </Card>
                </Col>
                <Col xs={12} sm={6} md={4} lg={2.4}>
                  <Card className="border-0 shadow-sm rounded-3 text-center py-3">
                    <Card.Body>
                      <FiFlag size={28} className="text-danger mb-2" />
                      <h3 className="fw-bold mb-0">
                        {stats?.totalReports || 0}
                      </h3>
                      <small className="text-muted">Pending Reports</small>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            )}
          </Tab.Pane>

          {/* USER MANAGEMENT TAB */}
          <Tab.Pane eventKey="users">
            <Card className="border-0 shadow-sm rounded-3">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                  <h5 className="fw-bold mb-0">Registered Users</h5>
                  <Form.Control
                    type="text"
                    placeholder="Search by username or email..."
                    style={{ maxWidth: "300px" }}
                    value={userSearch}
                    onChange={(e) => {
                      setUserSearch(e.target.value);
                      loadUsers(e.target.value);
                    }}
                  />
                </div>

                {usersLoading ? (
                  <div className="text-center py-4">
                    <Spinner animation="border" />
                  </div>
                ) : (
                  <div className="table-responsive">
                    <Table hover className="align-middle mb-0">
                      <thead>
                        <tr>
                          <th>User</th>
                          <th>Email</th>
                          <th>Karma</th>
                          <th>Role</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => (
                          <tr key={u._id}>
                            <td>
                              <div className="d-flex align-items-center gap-2">
                                <img
                                  src={
                                    u.avatar ||
                                    `https://api.dicebear.com/7.x/bottts/svg?seed=${u.username}`
                                  }
                                  alt="avatar"
                                  style={{
                                    width: "32px",
                                    height: "32px",
                                    borderRadius: "50%",
                                  }}
                                />
                                <span className="fw-bold">u/{u.username}</span>
                              </div>
                            </td>
                            <td className="small text-muted">{u.email}</td>
                            <td className="fw-semibold">{u.karma || 1}</td>
                            <td>
                              <Form.Select
                                size="sm"
                                style={{ width: "130px" }}
                                value={u.role || "user"}
                                onChange={(e) =>
                                  handleRoleChange(u._id, e.target.value)
                                }
                                disabled={u.email === "ashah992144@gmail.com"}
                              >
                                <option value="user">user</option>
                                <option value="moderator">moderator</option>
                                <option value="admin">admin</option>
                              </Form.Select>
                            </td>
                            <td>
                              {u.isBanned ? (
                                <Badge bg="danger">Banned</Badge>
                              ) : (
                                <Badge bg="success">Active</Badge>
                              )}
                            </td>
                            <td>
                              <Button
                                variant={
                                  u.isBanned
                                    ? "outline-success"
                                    : "outline-danger"
                                }
                                size="sm"
                                disabled={u.role === "admin"}
                                onClick={() => handleToggleBan(u._id)}
                              >
                                {u.isBanned ? (
                                  <FiCheck className="me-1" />
                                ) : (
                                  <FiSlash className="me-1" />
                                )}
                                {u.isBanned ? "Unban" : "Ban"}
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Tab.Pane>

          {/* POST MODERATION TAB */}
          <Tab.Pane eventKey="content">
            <Card className="border-0 shadow-sm rounded-3">
              <Card.Body>
                <h5 className="fw-bold mb-3">Posts Moderation</h5>

                {postsLoading ? (
                  <div className="text-center py-4">
                    <Spinner animation="border" />
                  </div>
                ) : (
                  <div className="table-responsive">
                    <Table hover className="align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Title</th>
                          <th>Community</th>
                          <th>Author</th>
                          <th>Votes</th>
                          <th>Comments</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {posts.map((p) => (
                          <tr key={p._id || p.id}>
                            <td className="fw-bold">{p.title}</td>
                            <td>r/{p.community?.name || "general"}</td>
                            <td>u/{p.author?.username || "anonymous"}</td>
                            <td>{p.votes || 0}</td>
                            <td>{p.commentsCount || 0}</td>
                            <td>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() =>
                                  setDeleteTarget({
                                    type: "post",
                                    id: p._id || p.id,
                                  })
                                }
                              >
                                <FiTrash2 className="me-1" /> Delete
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Tab.Pane>

          {/* COMMENT MODERATION TAB */}
          <Tab.Pane eventKey="comments">
            <Card className="border-0 shadow-sm rounded-3">
              <Card.Body>
                <h5 className="fw-bold mb-3">Comment Moderation</h5>

                {commentsLoading ? (
                  <div className="text-center py-4">
                    <Spinner animation="border" />
                  </div>
                ) : comments.length === 0 ? (
                  <p className="text-muted text-center py-3">No comments posted yet.</p>
                ) : (
                  <div className="table-responsive">
                    <Table hover className="align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Comment</th>
                          <th>Author</th>
                          <th>Post</th>
                          <th>Votes</th>
                          <th>Date</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {comments.map((c) => (
                          <tr key={c._id}>
                            <td className="small">{c.content}</td>
                            <td className="fw-semibold">u/{c.author?.username || "user"}</td>
                            <td className="small text-muted">{c.post?.title || "Post"}</td>
                            <td>{c.votes || 0}</td>
                            <td className="small">{new Date(c.createdAt).toLocaleDateString()}</td>
                            <td>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() =>
                                  setDeleteTarget({
                                    type: "comment",
                                    id: c._id,
                                  })
                                }
                              >
                                <FiTrash2 className="me-1" /> Delete
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Tab.Pane>

          {/* COMMUNITY MODERATION TAB */}
          <Tab.Pane eventKey="communities">
            <Card className="border-0 shadow-sm rounded-3">
              <Card.Body>
                <h5 className="fw-bold mb-3">Community Moderation</h5>

                {communitiesLoading ? (
                  <div className="text-center py-4">
                    <Spinner animation="border" />
                  </div>
                ) : (
                  <div className="table-responsive">
                    <Table hover className="align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Creator</th>
                          <th>Type</th>
                          <th>Members</th>
                          <th>Created</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {communities.map((comm) => (
                          <tr key={comm._id}>
                            <td className="fw-bold">r/{comm.name}</td>
                            <td>u/{comm.creator?.username || "creator"}</td>
                            <td className="text-capitalize">{comm.type || "public"}</td>
                            <td>{comm.membersCount || 0}</td>
                            <td className="small">{new Date(comm.createdAt).toLocaleDateString()}</td>
                            <td>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() =>
                                  setDeleteTarget({
                                    type: "community",
                                    id: comm._id,
                                  })
                                }
                              >
                                <FiTrash2 className="me-1" /> Remove
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Tab.Pane>

          {/* REPORTS MANAGEMENT TAB */}
          <Tab.Pane eventKey="reports">
            <Card className="border-0 shadow-sm rounded-3">
              <Card.Body>
                <h5 className="fw-bold mb-3">Reported Content</h5>

                {reportsLoading ? (
                  <div className="text-center py-4">
                    <Spinner animation="border" />
                  </div>
                ) : reports.length === 0 ? (
                  <p className="text-muted text-center py-3">
                    No reports filed yet.
                  </p>
                ) : (
                  <div className="table-responsive">
                    <Table hover className="align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Reporter</th>
                          <th>Type</th>
                          <th>Reason</th>
                          <th>Content Preview</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reports.map((r) => (
                          <tr key={r._id}>
                            <td>u/{r.reporter?.username || "user"}</td>
                            <td className="text-uppercase fw-bold small">
                              {r.targetType}
                            </td>
                            <td className="text-danger small fw-semibold">
                              {r.reason}
                            </td>
                            <td className="small">
                              {r.targetContent ? (
                                r.targetType === "post" ? (
                                  <span>
                                    <b>Post:</b> {r.targetContent.title}
                                  </span>
                                ) : (
                                  <span>
                                    <b>Comment:</b> {r.targetContent.content}
                                  </span>
                                )
                              ) : (
                                <em className="text-muted">Item deleted</em>
                              )}
                            </td>
                            <td>
                              <Badge
                                bg={
                                  r.status === "pending"
                                    ? "warning"
                                    : r.status === "resolved"
                                      ? "success"
                                      : "secondary"
                                }
                              >
                                {r.status}
                              </Badge>
                            </td>
                            <td>
                              <div className="d-flex gap-1">
                                {r.status === "pending" && (
                                  <>
                                    <Button
                                      variant="outline-success"
                                      size="sm"
                                      onClick={() =>
                                        handleResolveReport(r._id, "resolved")
                                      }
                                    >
                                      Resolve
                                    </Button>
                                    <Button
                                      variant="outline-secondary"
                                      size="sm"
                                      onClick={() =>
                                        handleResolveReport(r._id, "dismissed")
                                      }
                                    >
                                      Dismiss
                                    </Button>
                                  </>
                                )}
                                {r.targetContent && (
                                  <Button
                                    variant="danger"
                                    size="sm"
                                    onClick={() =>
                                      setDeleteTarget({
                                        type: r.targetType,
                                        id: r.targetId,
                                      })
                                    }
                                  >
                                    Delete Content
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Tab.Pane>
        </Tab.Content>
      </Tab.Container>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <ConfirmModal
          show={!!deleteTarget}
          onHide={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
          title={`Delete ${deleteTarget.type.toUpperCase()}`}
          message={`Are you sure you want to permanently delete this ${deleteTarget.type}?`}
          loading={deleteLoading}
        />
      )}
    </Container>
  );
};

export default AdminDashboard;
