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

  image: Yup.string()
    .trim()
    .url("Enter a valid image URL")
    .nullable()
});