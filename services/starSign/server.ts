import { getStarSign } from "./starSignChecker.ts";

function inputHandler(input: URL): Response {
  const date = new Date(input.pathname);
  let responseString =
    "Enter a date in the format YYYY-MM-DD to check star sign.";
  if (date.toString() != "Invalid Date") responseString = getStarSign(date);
  return new Response(responseString);
}

const requestHandler: Deno.ServeHandler = (req: Request): Response => {
  return inputHandler(new URL(req.url));
};

export const endpoint = new URL("http://localhost:5742/");

Deno.serve(
  { hostname: endpoint.hostname, port: parseInt(endpoint.port) },
  requestHandler,
);
