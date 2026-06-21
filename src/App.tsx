/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useRef } from "react";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react";

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const captchaRef = useRef<HCaptcha>(null);

  const SITE_KEY = "a3cef8e6-6ca8-4da8-bffa-5a1c24249e96";

  const handleVerificationSuccess = (token: string) => {
    setToken(token);
    setStatus("idle");
    setMessage(null);
  };

  const handleVerificationError = () => {
    setStatus("error");
    setMessage("Failed to load or verify hCaptcha. Please try again.");
    setToken(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) {
      setStatus("error");
      setMessage("Please complete the hCaptcha verification first.");
      return;
    }

    setStatus("submitting");
    setMessage(null);

    try {
      const response = await fetch("/api/verify-captcha", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (data.success) {
        setStatus("success");
        setMessage("Verification successful! Redirecting...");
        window.location.href = "https://www.roblox.com/games/92349531240091/Untitled-Experience";
      } else {
        setStatus("error");
        setMessage(data.error || "Verification failed. Please try again.");
        captchaRef.current?.resetCaptcha();
        setToken(null);
      }
    } catch (error) {
      setStatus("error");
      setMessage("A network error occurred. Please try again.");
      captchaRef.current?.resetCaptcha();
      setToken(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-semibold text-gray-900 tracking-tight mb-2">
              Human Verification
            </h1>
            <p className="text-sm text-gray-500">
              Please complete the hCaptcha below to securely submit the form.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex justify-center border border-gray-200 rounded-lg p-4 bg-gray-50/50">
              <HCaptcha
                sitekey={SITE_KEY}
                onVerify={handleVerificationSuccess}
                onError={handleVerificationError}
                onExpire={() => setToken(null)}
                ref={captchaRef}
                theme="light"
              />
            </div>

            {status === "error" && message && (
              <div className="flex items-start gap-2 p-3 rounded-md bg-red-50 text-red-700 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p>{message}</p>
              </div>
            )}

            {status === "success" && message && (
              <div className="flex items-start gap-2 p-3 rounded-md bg-green-50 text-green-700 text-sm">
                <CheckCircle className="w-5 h-5 shrink-0" />
                <p>{message}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={!token || status === "submitting" || status === "success"}
              className={`w-full flex items-center justify-center py-2.5 px-4 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                status === "success"
                  ? "bg-green-600 text-white hover:bg-green-700 focus:ring-green-500"
                  : token && status !== "submitting"
                  ? "bg-gray-900 text-white hover:bg-gray-800 focus:ring-gray-900"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              {status === "submitting" ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Verifying...
                </>
              ) : status === "success" ? (
                "Verified Successfully"
              ) : (
                "Submit Verification"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
