"use client";

import { ModeToggle } from "@/components/mode-toggle";
import { authClient } from "@/lib/auth-client";
import Image from "next/image";

export default function Home() {
  const { data } = authClient.useSession();

  console.log(data?.user)
  console.log(data?.session)
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <div>Wecome {data?.user.name.split(" ")[0]}</div>      

      <ModeToggle></ModeToggle>
    </div>
  );
}
