export const endpoint = new URL("http://localhost:3475");

const _endpoint = new URL("https://meowfacts.herokuapp.com/");

async function requestHandler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const res = await fetch(_endpoint + "?" + url.pathname.slice(1));
  const content: string[] = JSON.parse(await res.text()).data;

  return new Promise((resolve) => {
    resolve(
      new Response(
        "Here " +
          (content.length == 1
            ? "is a cat fact:\n"
            : `are ${content.length} cat facts:\n`) +
          content.map((x, i) => `${i + 1}. ${x}`).join("\n\n"),
      ),
    );
  });
}

Deno.serve(
  { hostname: endpoint.hostname, port: parseInt(endpoint.port) },
  requestHandler,
);
