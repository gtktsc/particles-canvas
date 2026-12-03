"use client";

import { Container, ErrorPage } from "@pixxl-tools/components";

type ErrorBoundaryProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorBoundary({ error, reset }: ErrorBoundaryProps) {
  return (
    <Container className="site-status-page" maxWidth="full">
      <ErrorPage error={error} reset={reset} />
    </Container>
  );
}
