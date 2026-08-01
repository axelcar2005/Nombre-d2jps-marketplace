import type {
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

type ButtonVariant = "primary" | "secondary";

type ButtonProps =
  ButtonHTMLAttributes<HTMLButtonElement> & {
    children: ReactNode;
    variant?: ButtonVariant;
  };

export default function Button({
  children,
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  const variantClass =
    variant === "primary"
      ? "primary-button"
      : "secondary-button";

  return (
    <button
      type={type}
      className={`ui-button ${variantClass} ${className}`.trim()}
      {...props}
    >
      <span className="button-shine" />
      <span className="button-content">{children}</span>
    </button>
  );
}