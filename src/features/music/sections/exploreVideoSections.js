import { Youtube, Flame, Sparkles, Star } from "lucide-react";

const EXPLORE_VIDEO_SECTIONS = [
  {
    key: "trending_videos",
    title: "Trending Video Hits",
    subtitle: "What everyone is watching right now",
    icon: Flame,
  },
  {
    key: "fresh_video_drops",
    title: "Fresh Video Drops",
    subtitle: "Newly added video tracks",
    icon: Sparkles,
  },
  {
    key: "editors_video_picks",
    title: "Editor’s Video Picks",
    subtitle: "Handpicked video songs for you",
    icon: Star,
  },
  {
    key: "viral_videos",
    title: "Viral Right Now",
    subtitle: "Exploding across the internet",
    icon: Youtube,
  },
  {
    key: "Curated For You",
    title: "Curated For You",
    subtitle: "Expert-selected video songs",
    icon: Star,
  },
  {
    key: "Spotlight Videos",
    title: "Spotlight Videos",
    subtitle: "Specially curated picks",
    icon: Youtube,
  },
];

export default EXPLORE_VIDEO_SECTIONS;
