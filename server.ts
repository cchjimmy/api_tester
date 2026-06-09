export const endpoint = new URL("http://localhost:6969");

async function getServiceNames(): Promise<string[]> {
  const names: string[] = [];
  for await (const entry of Deno.readDir("./services")) {
    if (!entry.isDirectory) continue;
    names.push(entry.name);
  }
  return new Promise((res) => res(names));
}

async function startService(serviceId: string): Promise<string> {
  return (await import(`./services/${serviceId}/server.ts`)).endpoint ?? "";
}

async function inputHandler(input: URL): Promise<Response> {
  let res = null;
  try {
    const serviceName = input.pathname;
    const newEndpoint = new URL(await startService(serviceName));
    res = new Response(`Connecting to service ${serviceName}...`);
    res.headers.set("endpoint", newEndpoint.href);
  } catch {
    res = new Response(
      `Unknown service.\n\nAvailable services:\n` +
        (await getServiceNames()).map((x) => "  " + x).join("\n"),
    );
  }
  return new Promise((resolve) => resolve(res));
}

const requestHandler: Deno.ServeHandler = async (
  req: Request,
): Promise<Response> => {
  return await inputHandler(new URL(req.url));
};

Deno.serve({ port: 6969 }, requestHandler);
