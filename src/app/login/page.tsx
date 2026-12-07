import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "Login",
};

export default function LoginPage() {
  return (
    <PlaceholderPage
      eyebrow="Placeholder"
      title="Login"
      description="Parent and club login will be available here. This page does not accept a username or password, and it does not sign anyone in."
    />
  );
}
