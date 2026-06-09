export const endpoint = new URL("http://localhost:8000");

async function fetchStr(url: URL): Promise<string> {
  return await fetch(url).then(async (res) =>
    (await res.text()).replaceAll("\n", ""),
  );
}

async function fetchIp(): Promise<string> {
  const endpoint = new URL("https://get.geojs.io/v1/ip");
  return await fetchStr(endpoint);
}

async function fetchCountry(ip_addrs: string[]): Promise<string[]> {
  const countries: string[] = [];
  for (let i = 0, l = ip_addrs.length; i < l; i++) {
    const endpoint = new URL(
      `https://get.geojs.io/v1/ip/country/full/${ip_addrs[i]}`,
    );
    countries[i] = await fetchStr(endpoint);
  }
  return countries;
}

type Geo = {
  ip: string;
  country: string;
  country_code: string;
  country_code3: string;
  continent_code: string;
  city: string;
  region: string;
  latitude: string;
  longitude: string;
  accuracy: number;
  timezone: string;
  organization_name: string;
  asn: number;
  organization: string;
};

async function fetchGeo(ip_addrs: string[]): Promise<Geo[]> {
  const geos: Geo[] = [];
  for (let i = 0, l = ip_addrs.length; i < l; i++) {
    const endpoint = new URL(
      `https://get.geojs.io/v1/ip/geo/${ip_addrs[i]}.json`,
    );
    geos[i] = JSON.parse(await fetchStr(endpoint));
  }
  return geos;
}

function formatGeo(geo: Geo): string {
  let out = "";
  for (const field in geo) {
    out += `  ${field}: ${geo[field as keyof typeof geo]}\n`;
  }
  return out;
}

async function fetchPtr(ip_addrs: string[]): Promise<string[]> {
  const ptrs: string[] = [];
  for (let i = 0, l = ip_addrs.length; i < l; i++) {
    const endpoint = new URL(`https://get.geojs.io/v1/dns/ptr/${ip_addrs[i]}`);
    ptrs[i] = await fetchStr(endpoint);
  }
  return ptrs;
}

const self_ip = await fetchIp();

type Commands = "ip" | "country" | "geo" | "ptr";
const CmdHelp: Record<Commands, { usage: string; desc: string }> = {
  ip: { usage: "ip", desc: "Display self IP address." },
  country: {
    usage: "country [ip,...]",
    desc: "Display countries of input IPs.",
  },
  geo: {
    usage: "geo [ip,...]",
    desc: "Display geographical information about the input IPs.",
  },
  ptr: {
    usage: "ptr [ip,...]",
    desc: "Display the PTR (pointer record) information about the input IPs.",
  },
};

function help(cmd: Commands): string {
  return (
    CmdHelp[cmd].usage.padEnd(18, " ").padStart(20, " ") + CmdHelp[cmd].desc
  );
}

async function inputHandler(input: string): Promise<BodyInit> {
  const split = input.split("%20").filter((x) => x != "");
  const args = split.slice(1);
  const tmp = args.length ? args : [self_ip];
  let res: BodyInit = "";
  switch (split[0].slice(1)) {
    case "ip":
      res = self_ip;
      break;
    case "country": {
      const countries = await fetchCountry(tmp);
      res = countries.map((x, i) => `${tmp[i]}: ${x}`).join("\n");
      break;
    }
    case "geo":
      res = (await fetchGeo(tmp))
        .map((x, i) => `${tmp[i]}:\n` + formatGeo(x))
        .join("\n");
      break;
    case "ptr":
      res = (await fetchPtr(tmp)).map((x, i) => `${tmp[i]}: ${x}`).join("\n");
      break;
    default: {
      res = "Unknown command.\n\nAvailable commands:\n";
      for (const cmd in CmdHelp) {
        res += `${help(cmd as Commands)}\n`;
      }
    }
  }
  return res;
}

const requestHandler: Deno.ServeHandler = async (
  req: Request,
): Promise<Response> => {
  const url = new URL(req.url);
  return new Response(await inputHandler(url.pathname));
};

Deno.serve(
  { hostname: endpoint.hostname, port: parseInt(endpoint.port) },
  requestHandler,
);
