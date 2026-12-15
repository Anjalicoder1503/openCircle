import { useState, useEffect } from "react";
import { Outlet, useLocation, useSearchParams } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";

import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import RightSidebar from "../../components/RightSidebar";
import CreatePostModal from "../../components/CreatePostModal";

const MainLayout = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  const location = useLocation();
  const hideRightSidebar =
    location.pathname === "/communities" ||
    location.pathname.startsWith("/community/");

  useEffect(() => {
    if (searchParams.get("create") === "true") {
      setShowCreateModal(true);
      searchParams.delete("create");
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  return (
    <>
      <Navbar
        openCreateModal={() => setShowCreateModal(true)}
      />

      <Container fluid className="px-0">
        <Row className="g-0">

          {/* Left Sidebar */}
          <Col
            lg={2}
            className="d-none d-lg-block"
          >
            <Sidebar />
          </Col>

          {/* Main Content */}
          <Col
            xs={12}
            lg={hideRightSidebar ? 10 : 7}
            className="px-3"
          >
            <Outlet />
          </Col>

          {/* Right Sidebar */}
          {!hideRightSidebar && (
            <Col
              lg={3}
              className="d-none d-lg-block"
            >
              <RightSidebar />
            </Col>
          )}

        </Row>
      </Container>

      <CreatePostModal
        show={showCreateModal}
        handleClose={() =>
          setShowCreateModal(false)
        }
      />
    </>
  );
};

export default MainLayout;