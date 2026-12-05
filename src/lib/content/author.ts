// The site's author and maintainer, used for bylines and Article schema.
export const AUTHOR = {
  name: "Mudit Agarwal",
  url: "/about",
  github: "https://github.com/mudit-lgtm",
  role: "Founder and developer of Site Host Finder",
} as const;

export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${months[m - 1]} ${d}, ${y}`;
}

export function readingMinutes(text: string) {
  return Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 220));
}
