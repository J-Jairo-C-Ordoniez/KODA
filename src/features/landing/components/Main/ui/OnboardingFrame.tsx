import type { CSSProperties } from "react";

const companionGradient: CSSProperties = {
  backgroundImage: "linear-gradient(90deg, #df764c 0%, #b780bd 31%, #6f85e3 55%, #4c83df 72%, #142936 100%)",
  backgroundClip: "text",
  WebkitBackgroundClip: "text",
  color: "transparent",
  WebkitTextFillColor: "transparent",
};

export default function OnboardingFrame() {
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-6xl flex-col items-center justify-center px-6 text-center sm:px-8 lg:px-20">
      <h2
        id="onboarding-heading"
        className="onboarding-title max-w-5xl text-[clamp(3.2rem,8vw,7.5rem)] font-medium leading-[0.92] tracking-tight text-primary"
      >
        Empiezas{" "}
        <span style={companionGradient}>acompañado.</span>
      </h2>

      <p
        id="onboarding-description"
        className="onboarding-description mx-auto mt-5 max-w-2xl text-lg font-normal leading-relaxed text-foreground/75 sm:mt-6 sm:text-xl md:text-2xl"
      >
        No tienes que dejar tu libreta atrás de un día para otro. Te acompañamos a organizar lo esencial para que tu tienda empiece a vender con calma y confianza.
      </p>
    </div>
  );
}
