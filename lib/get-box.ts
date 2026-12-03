import "server-only";
import { notFound } from "next/navigation";
import { db } from "./supabase-server";
import type { Box } from "./types";

export async function getBox(id: string): Promise<Box> {
  if (!/^[A-Za-z0-9]{6,20}$/.test(id)) notFound();
  const { data, error } = await db().from("boxes").select("*").eq("id", id).maybeSingle<Box>();
  if (error) throw new Error(error.message);
  if (!data) notFound();
  return data;
}
