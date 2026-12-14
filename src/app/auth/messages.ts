/**
 * Every message the account pages can show from a `?error=` in the address.
 * The address carries only a short code, never the text, so a crafted link
 * cannot put its own words on the site.
 */
export const AUTH_MESSAGES = {
  credenciales: "Correo o contraseña incorrectos.",
  confirmar: "Confirma tu correo antes de iniciar sesión.",
  existe: "Ya existe una cuenta con ese correo.",
  "clave-debil": "La contraseña es muy débil o muy corta (mínimo 6 caracteres).",
  intentos: "Demasiados intentos. Espera un momento e inténtalo de nuevo.",
  correo: "El correo no es válido.",
  red: "No se pudo conectar. Inténtalo de nuevo.",
  general: "No se pudo completar la solicitud. Inténtalo de nuevo.",
  "sin-servicio": "Esta función aún no está disponible.",
  "falta-correo": "Escribe tu correo.",
  "clave-corta": "La contraseña debe tener mínimo 6 caracteres.",
  "clave-distinta": "Las contraseñas no coinciden.",
  "clave-igual": "La nueva contraseña debe ser distinta a la anterior.",
  enlace: "El enlace venció o ya se usó. Pide uno nuevo.",
  auth: "El enlace no es válido o ya venció. Ingresa con tu correo y contraseña, o pide un enlace nuevo.",
  datos: "No se pudieron guardar tus datos. Inténtalo de nuevo.",
} as const;

export type AuthMessageCode = keyof typeof AUTH_MESSAGES;

/** The message for a code from the address; unknown codes get the general one. */
export function authMessage(code: string | string[] | undefined): string | null {
  const c = Array.isArray(code) ? code[0] : code;
  if (!c) return null;
  return Object.hasOwn(AUTH_MESSAGES, c)
    ? AUTH_MESSAGES[c as AuthMessageCode]
    : AUTH_MESSAGES.general;
}
