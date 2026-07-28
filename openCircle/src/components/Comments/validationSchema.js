import * as Yup from "yup";

export const commentSchema = Yup.object({
  comment: Yup.string()
    .trim()
    .required("Comment cannot be empty.")
});