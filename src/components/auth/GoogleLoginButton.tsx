import { useGoogleLogin } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { GoogleLogin } from "@react-oauth/google";
import { useEffect, useRef, useState } from "react";

type GoogleLoginButtonProps = {
  disabled?: boolean;
  /** Mode tampilan tombol Google: login atau daftar akun baru. */
  mode?: "login" | "register";
};

export default function GoogleLoginButton({
  disabled = false,
  mode = "login",
}: GoogleLoginButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [buttonWidth, setButtonWidth] = useState(320);
  const googleLoginMutation = useGoogleLogin();

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const updateWidth = () => {
      const nextWidth = Math.floor(container.clientWidth);
      setButtonWidth(Math.min(400, Math.max(200, nextWidth)));
    };

    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        "flex w-full justify-center",
        (disabled || googleLoginMutation.isPending) &&
          "pointer-events-none opacity-60",
      )}
    >
      <GoogleLogin
        onSuccess={(credentialResponse) => {
          if (credentialResponse.credential) {
            googleLoginMutation.mutate({
              idToken: credentialResponse.credential,
            });
            return;
          }

          googleLoginMutation.handleGoogleError();
        }}
        onError={googleLoginMutation.handleGoogleError}
        theme="outline"
        size="large"
        text={mode === "register" ? "signup_with" : "continue_with"}
        shape="pill"
        logo_alignment="left"
        width={buttonWidth}
      />
    </div>
  );
}
