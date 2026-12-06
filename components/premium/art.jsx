import { PHOTOS } from "@/lib/photos";
import {
  OnboardingScene,
  OffboardingScene,
  AssetsScene,
  TeamScene,
  ReportsScene,
} from "./scenes";

const SCENES = {
  onboarding: OnboardingScene,
  offboarding: OffboardingScene,
  assets: AssetsScene,
  team: TeamScene,
  reports: ReportsScene,
};

export default function Art({ name, className = "", alt = "" }) {
  const photo = PHOTOS[name];
  if (photo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={photo} alt={alt} loading="lazy" className={`object-cover ${className}`} />;
  }
  const Scene = SCENES[name] ?? TeamScene;
  return <Scene className={className} />;
}