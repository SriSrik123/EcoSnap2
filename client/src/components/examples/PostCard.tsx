import { PostCard } from "../PostCard";
import urbanPollution from "@assets/generated_images/Urban_plastic_pollution_scene_45f68b4f.png";
import rareOrchid from "@assets/generated_images/Rare_orchid_flower_close-up_5511b356.png";

export default function PostCardExample() {
  return (
    <div className="max-w-2xl space-y-6 p-6">
      <PostCard
        id="1"
        classification="plant"
        imageUrl={rareOrchid}
        username="nature_lover"
        timestamp="2 hours ago"
        title="Rare Orchid Discovery"
        description="Found this beautiful rare orchid in the forest preserve. The intricate purple patterns are stunning!"
        location="Forest Preserve, CA"
        rarity="rare"
        trustScore={0.92}
        likes={234}
        comments={45}
        speciesName="Phalaenopsis amabilis"
      />

      <PostCard
        id="2"
        classification="pollution"
        imageUrl={urbanPollution}
        username="eco_warrior"
        timestamp="5 hours ago"
        title="Urban Plastic Waste"
        description="Significant plastic pollution found near the downtown area."
        location="Downtown District, NY"
        severity={75}
        pollutionType="Plastic"
        trustScore={0.88}
        likes={156}
        comments={32}
      />
    </div>
  );
}
