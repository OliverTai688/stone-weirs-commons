import { notFound } from "next/navigation";

/** Any address no other page answers: shows [lang]/not-found.tsx inside the site's own layout, in the visitor's language. */
export default function UnknownPage() {
  notFound();
}
