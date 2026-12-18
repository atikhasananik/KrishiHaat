export function SectionHeading({
  id,
  title,
  description,
  align = "left",
  tone = "dark",
}: {
  id?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "dark" | "light";
}) {
  const isLight = tone === "light";

  return (
    <header
      className={`max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}
    >
      <h2
        id={id}
        className={`font-display text-3xl leading-tight font-semibold tracking-[-0.02em] sm:text-4xl ${
          isLight ? "text-cream" : "text-brand-900"
        }`}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`mt-4 text-base leading-relaxed sm:text-lg ${
            isLight ? "text-cream/75" : "text-muted-foreground"
          }`}
        >
          {description}
        </p>
      ) : null}
    </header>
  );
}
