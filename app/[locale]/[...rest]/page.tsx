import { notFound } from "next/navigation";

/** Catches unknown paths so they get the translated 404 page. */
export default function CatchAll() {
  notFound();
}
