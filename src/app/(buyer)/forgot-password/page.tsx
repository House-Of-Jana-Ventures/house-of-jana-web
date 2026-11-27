import type { Metadata } from "next";
import { AuthCard } from "@/components/account/auth-layout";
import { ForgotPasswordForm } from "@/components/account/auth-forms";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Forgot your password?" intro="Enter your email. We’ll send a password reset link.">
      <ForgotPasswordForm />
    </AuthCard>
  );
}
