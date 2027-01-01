"use client";

import { useEffect } from "react";
import { signOut } from "next-auth/react";

export default function ClearInvalidSession() {
  useEffect(() => {
    void signOut({ redirect: false });
  }, []);

  return null;
}
