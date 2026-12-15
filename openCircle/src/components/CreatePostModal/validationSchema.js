import * as Yup from "yup";

export const createPostSchema = Yup.object({
  community: Yup.string()
    .trim()
    .required("Community is required")
    .min(3, "Community must contain at least 3 characters"),

  title: Yup.string()
    .trim()
    .required("Title is required")
    .min(5, "Title must contain at least 5 characters")
    .max(150, "Maximum 150 characters allowed"),

  description: Yup.string()
    .trim()
    .required("Description is required")
    .min(10, "Description must contain at least 10 characters"),

  postType: Yup.string()
    .oneOf(["text", "image", "video", "link"])
    .required("Post type is required"),

  link: Yup.string()
    .trim()
    .when("postType", {
      is: "link",
      then: (schema) =>
        schema
          .required("Link is required")
          .url("Enter a valid URL"),
      otherwise: (schema) => schema.notRequired(),
    }),

  flair: Yup.string()
    .trim()
    .required("Flair is required"),
});

