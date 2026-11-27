import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/account/auth-forms";
import { TradeAuthLayout } from "@/components/account/auth-layout";
import { parsePendingAdd } from "@/lib/session/pending-add";

export const metadata: Metadata = { title: "Create an account" };

const PANEL = {
  tall: true,
  eyebrow: "Your trade account",
  title: "Create an account",
  intro: "Order, pay and follow your business.",
  panelTitle: (
    <>
      A new chapter.
      <br />
      A trusted partner.
    </>
  ),
  panelText: (
    <>
      Direct pricing. Private labels.
      <br />
      Your next collection, made possible.
    </>
  ),
};

export default function RegisterPage(props: PageProps<"/register">) {
  return (
    <Suspense fallback={<TradeAuthLayout {...PANEL}>{null}</TradeAuthLayout>}>
      <Register {...props} />
    </Suspense>
  );
}

async function Register({ searchParams }: PageProps<"/register">) {
  const params = await searchParams;
  const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";
  const add = parsePendingAdd(one(params.add)) ? one(params.add) : "";
  return (
    <TradeAuthLayout {...PANEL}>
      <RegisterForm next={one(params.next)} add={add} />
    </TradeAuthLayout>
  );
}
