import { useEffect, useState, useContext } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import { useFormik } from "formik";

import { PostContext } from "../../context/PostContext";
import { api } from "../../services/api";
import { createPostSchema } from "./validationSchema";

import "./CreatePostModal.css";

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100 MB

const CreatePostModal = ({ show, handleClose }) => {
  const { addPost } = useContext(PostContext);

  const [communities, setCommunities] = useState([]);
  const [media, setMedia] = useState(null);
  const [mediaError, setMediaError] = useState("");

  // ==========================
  // LOAD COMMUNITIES
  // ==========================

  useEffect(() => {
    if (!show) return;

    const loadCommunities = async () => {
      try {
        console.log("Loading communities...");

        const data = await api.getCommunities();

        console.log("Communities:", data);

        setCommunities(data || []);
      } catch (error) {
        console.error("Community loading error:", error);
      }
    };

    loadCommunities();
  }, [show]);

  // ==========================
  // FORMIK
  // ==========================

  const formik = useFormik({
    initialValues: {
      community: "",
      title: "",
      description: "",
      postType: "text",
      link: "",
      flair: "Discussion",
    },

    validationSchema: createPostSchema,

    onSubmit: async (values, { resetForm, setSubmitting }) => {
      console.log("=================================");
      console.log("CREATE POST START");
      console.log("=================================");

      console.log("VALUES:", values);
      console.log("MEDIA:", media);

      try {
        // ==========================
        // EXTRA MEDIA CHECK
        // ==========================

        if (
          (values.postType === "image" || values.postType === "video") &&
          !media
        ) {
          const message =
            values.postType === "image"
              ? "Please select an image."
              : "Please select a video.";

          console.error("MEDIA ERROR:", message);

          setMediaError(message);
          alert(message);

          setSubmitting(false);
          return;
        }

        // ==========================
        // LINK CHECK
        // ==========================

        if (values.postType === "link" && !values.link.trim()) {
          console.error("LINK ERROR: Link is required");

          alert("Please enter a link.");

          setSubmitting(false);
          return;
        }

        // ==========================
        // CREATE FORMDATA
        // ==========================

        const formData = new FormData();

        formData.append("community", values.community);
        formData.append("title", values.title);
        formData.append("description", values.description);
        formData.append("postType", values.postType);
        formData.append("link", values.link);
        formData.append("flair", values.flair);

        // ==========================
        // ADD MEDIA ONLY FOR IMAGE/VIDEO
        // ==========================

        if (
          media &&
          (values.postType === "image" || values.postType === "video")
        ) {
          console.log("Appending media:", media.name);
          console.log("Media type:", media.type);
          console.log("Media size:", media.size);

          formData.append("media", media);
        }

        // ==========================
        // DEBUG FORMDATA
        // ==========================

        console.log("========== FORMDATA ==========");

        for (const [key, value] of formData.entries()) {
          if (value instanceof File) {
            console.log(
              key,
              "FILE:",
              value.name,
              "SIZE:",
              value.size,
              "TYPE:",
              value.type
            );
          } else {
            console.log(key, value);
          }
        }

        console.log("=================================");
        console.log("Calling addPost...");
        console.log("=================================");

        // ==========================
        // API CALL
        // ==========================

        const response = await addPost(formData);

        console.log("POST SUCCESS:", response);

        // ==========================
        // RESET
        // ==========================

        resetForm();

        setMedia(null);
        setMediaError("");

        // clear file input visually
        const fileInput = document.getElementById("post-media-input");

        if (fileInput) {
          fileInput.value = "";
        }

        handleClose();

        console.log("POST MODAL CLOSED");
      } catch (error) {
        console.error("=================================");
        console.error("CREATE POST ERROR");
        console.error("=================================");
        console.error(error);

        const message =
          error?.message || "Something went wrong while creating the post.";

        alert(message);
      } finally {
        setSubmitting(false);

        console.log("=================================");
        console.log("CREATE POST END");
        console.log("=================================");
      }
    },
  });

  // ==========================
  // CLEAR MEDIA WHEN TYPE CHANGES
  // ==========================

  useEffect(() => {
    if (
      formik.values.postType === "text" ||
      formik.values.postType === "link"
    ) {
      console.log(
        "Clearing media because post type is:",
        formik.values.postType
      );

      setMedia(null);
      setMediaError("");

      const fileInput = document.getElementById("post-media-input");

      if (fileInput) {
        fileInput.value = "";
      }
    }
  }, [formik.values.postType]);

  // ==========================
  // HANDLE FILE
  // ==========================

  const handleMediaChange = (e) => {
    const file = e.target.files?.[0];

    console.log("=================================");
    console.log("FILE SELECTED");
    console.log("=================================");
    console.log("File:", file);

    setMediaError("");

    if (!file) {
      console.log("No file selected");

      setMedia(null);

      return;
    }

    console.log("File name:", file.name);
    console.log("File type:", file.type);
    console.log("File size:", file.size);

    // ==========================
    // FILE SIZE
    // ==========================

    if (file.size > MAX_FILE_SIZE) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2);

      const message = `File is too large (${sizeMB} MB). Maximum allowed size is 100 MB.`;

      console.error("FILE SIZE ERROR:", message);

      setMedia(null);
      setMediaError(message);

      alert(message);

      e.target.value = "";

      return;
    }

    // ==========================
    // IMAGE VALIDATION
    // ==========================

    if (formik.values.postType === "image") {
      if (!file.type.startsWith("image/")) {
        const message = "Please select a valid image file.";

        console.error("IMAGE TYPE ERROR:", message);

        setMedia(null);
        setMediaError(message);

        alert(message);

        e.target.value = "";

        return;
      }
    }

    // ==========================
    // VIDEO VALIDATION
    // ==========================

    if (formik.values.postType === "video") {
      const allowedVideoTypes = [
        "video/mp4",
        "video/webm",
        "video/quicktime",
      ];

      if (!allowedVideoTypes.includes(file.type)) {
        const message =
          "Invalid video format. Please use MP4, WEBM or MOV.";

        console.error("VIDEO TYPE ERROR:", message);

        setMedia(null);
        setMediaError(message);

        alert(message);

        e.target.value = "";

        return;
      }
    }

    // ==========================
    // FILE OK
    // ==========================

    console.log("File accepted:", file.name);

    setMedia(file);
    setMediaError("");

    console.log("MEDIA STATE UPDATED");
  };

  // ==========================
  // CLOSE MODAL
  // ==========================

  const handleModalClose = () => {
    console.log("Closing Create Post Modal");

    if (!formik.isSubmitting) {
      formik.resetForm();

      setMedia(null);
      setMediaError("");

      const fileInput = document.getElementById("post-media-input");

      if (fileInput) {
        fileInput.value = "";
      }

      handleClose();
    }
  };

  // ==========================
  // FORM SUBMIT DEBUG
  // ==========================

  const handleFormSubmit = (e) => {
    console.log("=================================");
    console.log("POST BUTTON CLICKED");
    console.log("=================================");

    console.log("Formik values:", formik.values);
    console.log("Formik errors:", formik.errors);
    console.log("Formik touched:", formik.touched);
    console.log("Formik isValid:", formik.isValid);
    console.log("Formik isSubmitting:", formik.isSubmitting);
    console.log("Media:", media);

    formik.handleSubmit(e);
  };

  return (
    <Modal
      show={show}
      onHide={handleModalClose}
      centered
      size="lg"
    >
      {/* ==========================
          HEADER
      ========================== */}

      <Modal.Header closeButton>
        <Modal.Title>Create a Post</Modal.Title>
      </Modal.Header>

      {/* ==========================
          FORM
      ========================== */}

      <Form onSubmit={handleFormSubmit}>
        <Modal.Body>

          {/* ==========================
              COMMUNITY
          ========================== */}

          <Form.Group className="mb-3">
            <Form.Label>Community</Form.Label>

            <Form.Select
              name="community"
              value={formik.values.community}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              isInvalid={
                formik.touched.community &&
                !!formik.errors.community
              }
            >
              <option value="">
                Select Community
              </option>

              {communities.map((community) => (
                <option
                  key={community._id}
                  value={community.name}
                >
                  r/{community.name}
                </option>
              ))}
            </Form.Select>

            <Form.Control.Feedback type="invalid">
              {formik.errors.community}
            </Form.Control.Feedback>
          </Form.Group>

          {/* ==========================
              TITLE
          ========================== */}

          <Form.Group className="mb-3">
            <Form.Label>Title</Form.Label>

            <Form.Control
              type="text"
              name="title"
              placeholder="Interesting title..."
              value={formik.values.title}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              isInvalid={
                formik.touched.title &&
                !!formik.errors.title
              }
            />

            <Form.Control.Feedback type="invalid">
              {formik.errors.title}
            </Form.Control.Feedback>
          </Form.Group>

          {/* ==========================
              DESCRIPTION
          ========================== */}

          <Form.Group className="mb-3">
            <Form.Label>
              Description
            </Form.Label>

            <Form.Control
              as="textarea"
              rows={4}
              name="description"
              placeholder="Write something..."
              value={formik.values.description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              isInvalid={
                formik.touched.description &&
                !!formik.errors.description
              }
            />

            <Form.Control.Feedback type="invalid">
              {formik.errors.description}
            </Form.Control.Feedback>
          </Form.Group>

          {/* ==========================
              POST TYPE
          ========================== */}

          <Form.Group className="mb-3">
            <Form.Label>
              Post Type
            </Form.Label>

            <Form.Select
              name="postType"
              value={formik.values.postType}
              onChange={(e) => {
                console.log(
                  "POST TYPE:",
                  e.target.value
                );

                formik.handleChange(e);
              }}
            >
              <option value="text">
                Text
              </option>

              <option value="image">
                Image
              </option>

              <option value="video">
                Video
              </option>

              <option value="link">
                Link
              </option>
            </Form.Select>
          </Form.Group>

          {/* ==========================
              IMAGE / VIDEO
          ========================== */}

          {(formik.values.postType === "image" ||
            formik.values.postType === "video") && (
            <Form.Group className="mb-3">

              <Form.Label>
                {formik.values.postType === "image"
                  ? "Upload Image"
                  : "Upload Video"}
              </Form.Label>

              <Form.Control
                id="post-media-input"
                type="file"
                accept={
                  formik.values.postType === "image"
                    ? "image/jpeg,image/png,image/webp,image/gif"
                    : "video/mp4,video/webm,video/quicktime"
                }
                onChange={handleMediaChange}
              />

              <Form.Text className="text-muted">
                Maximum file size: 100 MB
              </Form.Text>

              {mediaError && (
                <div className="text-danger mt-2">
                  {mediaError}
                </div>
              )}

              {media && !mediaError && (
                <div className="text-success mt-2">
                  Selected: {media.name}
                  {" "}
                  ({(media.size / (1024 * 1024)).toFixed(2)} MB)
                </div>
              )}
            </Form.Group>
          )}

          {/* ==========================
              LINK
          ========================== */}

          {formik.values.postType === "link" && (
            <Form.Group className="mb-3">
              <Form.Label>
                Link URL
              </Form.Label>

              <Form.Control
                type="url"
                name="link"
                placeholder="https://example.com"
                value={formik.values.link}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                isInvalid={
                  formik.touched.link &&
                  !!formik.errors.link
                }
              />

              <Form.Control.Feedback type="invalid">
                {formik.errors.link}
              </Form.Control.Feedback>
            </Form.Group>
          )}

          {/* ==========================
              FLAIR
          ========================== */}

          <Form.Group className="mb-3">
            <Form.Label>
              Flair
            </Form.Label>

            <Form.Select
              name="flair"
              value={formik.values.flair}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              isInvalid={
                formik.touched.flair &&
                !!formik.errors.flair
              }
            >
              <option value="Discussion">
                Discussion
              </option>

              <option value="Question">
                Question
              </option>

              <option value="News">
                News
              </option>

              <option value="Showcase">
                Showcase
              </option>

              <option value="Help">
                Help
              </option>
            </Form.Select>

            <Form.Control.Feedback type="invalid">
              {formik.errors.flair}
            </Form.Control.Feedback>
          </Form.Group>

        </Modal.Body>

        {/* ==========================
            FOOTER
        ========================== */}

        <Modal.Footer>

          <Button
            variant="secondary"
            onClick={handleModalClose}
            disabled={formik.isSubmitting}
          >
            Cancel
          </Button>

          <Button
            variant="primary"
            type="submit"
            disabled={formik.isSubmitting}
          >
            {formik.isSubmitting
              ? "Posting..."
              : "Post"}
          </Button>

        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default CreatePostModal;

