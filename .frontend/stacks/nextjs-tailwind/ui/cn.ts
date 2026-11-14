/** Ghép class có điều kiện: cn("a", loading && "b"). Không cần thư viện ngoài. */
export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}
