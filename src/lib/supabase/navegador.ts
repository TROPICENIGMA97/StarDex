"use client";
import { createBrowserClient } from "@supabase/ssr";
import { supabaseConfigurado, supabaseKey, supabaseUrl } from "./config";

export function clienteNavegador() {
  if (!supabaseConfigurado) return null;
  return createBrowserClient(supabaseUrl, supabaseKey);
}
