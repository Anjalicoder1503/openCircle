import { useContext } from "react";
import CommentContext from "../context/CommentContext";

const useComments = () => {
  return useContext(CommentContext);
};

export default useComments;