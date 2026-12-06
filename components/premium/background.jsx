import Parallax from "./parallax";

export default function AuroraBackground() {
  return (
    <div className="fx-bg" aria-hidden="true">
      <div className="fx-parallax">
        <div className="fx-orb fx-orb-a" />
        <div className="fx-orb fx-orb-b" />
        <div className="fx-orb fx-orb-c" />
      </div>
      <div className="fx-grid" />
      <div className="fx-noise" />
      <div className="fx-vignette" />
      <Parallax />
    </div>
  );
}