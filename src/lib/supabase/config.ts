// Lee la configuración de Supabase. Si falta, la app sigue funcionando sin login.
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export const supabaseConfigurado = Boolean(supabaseUrl && supabaseKey);
