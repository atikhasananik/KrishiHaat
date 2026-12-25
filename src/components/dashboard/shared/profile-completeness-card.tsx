import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

/**
 * Real completeness check over the session fields that buyers and
 * operators can edit on the profile page. No invented score.
 */
export function ProfileCompletenessCard({
  fields,
}: {
  fields: { label: string; done: boolean }[];
}) {
  const t = useTranslations("dashboard");
  const remaining = fields.filter((field) => !field.done);
  const complete = remaining.length === 0;

  return (
    <div className="rounded-2xl border border-line bg-card p-5 md:p-6">
      <h2 className="text-sm font-semibold text-ink">{t("profileReadiness")}</h2>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {complete
          ? t("profileReadyDescription")
          : t("profileIncompleteDescription")}
      </p>
      <ul className="mt-4 space-y-2.5">
        {fields.map((field) => (
          <li
            key={field.label}
            className="flex items-center gap-2 text-sm text-ink"
          >
            <CheckCircle2
              aria-hidden
              className={
                field.done
                  ? "size-4 text-brand-700"
                  : "size-4 text-line"
              }
            />
            <span className={field.done ? "" : "text-muted-foreground"}>
              {field.label}
            </span>
          </li>
        ))}
      </ul>
      <Button
        variant={complete ? "outline" : "default"}
        render={<Link href="/dashboard/profile" />}
        className="mt-5 h-9 w-full gap-1.5 text-[13px]"
      >
        {complete ? t("reviewProfile") : t("finishProfile")}
        <ArrowRight aria-hidden className="size-3.5" />
      </Button>
    </div>
  );
}
