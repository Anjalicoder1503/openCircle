import TrendingCommunities from "./TrendingCommunities";
import TrendingPosts from "./TrendingPost";
import TopContributors from "./TopContributors";
import CreateCommunityCard from "./CreateCommunityCard";
import "./RightSidebar.css";

const RightSidebar = () => {
  return (
    <aside className="right-sidebar">
      <CreateCommunityCard />
      <TrendingCommunities />
      <TrendingPosts />
      <TopContributors />
    </aside>
  );
};

export default RightSidebar;