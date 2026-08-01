import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

type SectionHeaderProps = {
  icon: ReactNode;
  title: string;
  actionLabel?: string;
  onAction?: () => void;
};

export default function SectionHeader({
  icon,
  title,
  actionLabel = "Ver todos",
  onAction,
}: SectionHeaderProps) {
  return (
    <div className="section-heading">
      <div>
        <span className="section-icon">{icon}</span>
        <h2>{title}</h2>
      </div>

      <button type="button" onClick={onAction}>
        {actionLabel}
        <ChevronRight size={16} />
      </button>
    </div>
  );
}