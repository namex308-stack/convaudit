"use client";

import { useRef } from "react";
import Script from "next/script";

interface PaddleEvent {
  name: string;
  data?: { transaction_id?: string };
}

declare global {
  interface Window {
    Paddle?: {
      Environment: {
        set(environment: "sandbox"): void;
      };
      Initialize(options: {
        token: string;
        eventCallback(event: PaddleEvent): void;
      }): void;
    };
  }
}

export function PaddleProvider({
  clientToken,
  environment,
}: {
  clientToken?: string;
  environment?: string;
}) {
  if (!clientToken) return null;
  return (
    <PaddleScript clientToken={clientToken} environment={environment} />
  );
}

function PaddleScript({
  clientToken,
  environment,
}: {
  clientToken: string;
  environment?: string;
}) {
  const initialized = useRef(false);

  function initializePaddle() {
    if (initialized.current) return;
    if (!window.Paddle) {
      console.error("Paddle.js loaded without exposing its checkout API.");
      return;
    }

    if (environment === "sandbox") {
      window.Paddle.Environment.set("sandbox");
    }
    window.Paddle.Initialize({
      token: clientToken,
      eventCallback(event) {
        const transactionId = event.data?.transaction_id;
        if (
          event.name === "checkout.completed" &&
          typeof transactionId === "string" &&
          /^txn_[a-z\d]{26}$/.test(transactionId)
        ) {
          const returnUrl = new URL("/", window.location.origin);
          returnUrl.searchParams.set("unlock", transactionId);
          window.location.assign(returnUrl.toString());
        }
      },
    });
    initialized.current = true;
  }

  return (
    <Script
      src="https://cdn.paddle.com/paddle/v2/paddle.js"
      strategy="afterInteractive"
      onReady={initializePaddle}
    />
  );
}
