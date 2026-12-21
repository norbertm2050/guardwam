import type { APIRoute } from "astro";
import { PAPER } from "../data/paper";

export const GET: APIRoute = () => {
  return new Response(`${PAPER.bibtex}\n`, {
    headers: {
      "Content-Type": "application/x-bibtex; charset=utf-8",
    },
  });
};
