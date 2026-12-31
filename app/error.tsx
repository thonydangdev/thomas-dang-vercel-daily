"use client";

import { useEffect } from "react";
import { MessagePage } from "@/components/message-page";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <MessagePage
      title="Something went wrong"
      description="We couldn’t load this page. Please try again in a moment."
    >
      <button type="button" onClick={() => retry()} className="btn btn-primary">
        Try again
      </button>
    </MessagePage>
  );
}
