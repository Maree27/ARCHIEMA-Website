import { redirect } from "next/navigation";
import { Logo } from "@/components/site/Logo";
import { getSession } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  return (
    <div className="bg-tiles flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-2xl">
        <Logo />
        <h1 className="mt-6 text-xl font-extrabold">Control panel</h1>
        <p className="mb-6 text-sm text-zinc-500">Sign in to manage products, catalogues and clients.</p>
        <LoginForm />
      </div>
    </div>
  );
}
