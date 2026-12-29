import { ReactNode } from "react";
import { Container } from "./Container";

export function Section({
  children,
  className = "",
  containerClassName = "",
  size,
  id,
}: {
  children: ReactNode;
  className?: string;
  containerClassName?: string;
  size?: "default" | "wide";
  id?: string;
}) {
  return (
    <section id={id} className={`scroll-mt-16 py-16 sm:py-24 ${className}`}>
      <Container className={containerClassName} size={size}>
        {children}
      </Container>
    </section>
  );
}
