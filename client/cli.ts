export async function startCli() {
  const home = "http://localhost:6969/";
  let endpoint = new URL(home);
  let end = false;

  function change(url: string): string {
    endpoint = new URL(url);
    return `Changed endpoint to: ${endpoint}`;
  }

  async function inputHandler(input: string): Promise<void> {
    const split = input.split(" ").filter((x) => x != "");
    let output = "";
    switch (split[0]) {
      case "exit":
      case "quit":
      case "q":
        end = true;
        break;
      case "endpoint":
        output = endpoint.href;
        break;
      case "change":
        output = change(split[1] ?? home);
        break;
      case "home":
        output = change(home);
        break;
      default: {
        try {
          const req = new Request(endpoint + (input ?? ""), {
            headers: { Accept: "application/json" },
          });
          const res = await fetch(req);
          output = await res.text();
          const newEndpoint = res.headers.get("endpoint");
          if (newEndpoint) output += "\n" + change(newEndpoint);
        } catch {
          output = "Unknown command or target endpoint is offline.";
        }
        break;
      }
    }
    console.log(output + "\n");
  }

  while (!end) await inputHandler(prompt("input:") ?? "");
}
