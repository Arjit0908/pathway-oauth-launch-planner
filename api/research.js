const MAX_BYTES = 1_000_000;
const { lookup } = require("node:dns/promises");
const { isIP } = require("node:net");

function cleanHtml(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<(?:nav|footer|header|aside)\b[^>]*>[\s\S]*?<\/(?:nav|footer|header|aside)>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/\s+/g, " ").trim();
}

function safeUrl(raw) {
  const u = new URL(raw);
  if (u.protocol !== "https:" || u.username || u.password) throw new Error("Use a public HTTPS documentation URL without sign-in credentials.");
  const host = u.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".local") || /^(\d{1,3}\.){3}\d{1,3}$/.test(host) || host.includes(":")) throw new Error("That address is not a public documentation host.");
  return u;
}

function publicAddress(ip) {
  if (isIP(ip) === 4) {
    const [a,b] = ip.split(".").map(Number);
    return !(a === 0 || a === 10 || a === 127 || a >= 224 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127));
  }
  const v = ip.toLowerCase();
  return !(v === "::" || v === "::1" || v.startsWith("fc") || v.startsWith("fd") || /^fe[89ab]/.test(v) || v.startsWith("::ffff:"));
}

async function validatePublicHost(url) {
  if (isIP(url.hostname)) {
    if (!publicAddress(url.hostname)) throw new Error("That address is not a public documentation host.");
    return;
  }
  const records = await lookup(url.hostname, { all: true, verbatim: true });
  if (!records.length || records.some(r => !publicAddress(r.address))) throw new Error("That host does not resolve exclusively to public addresses.");
}

async function readPage(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    let current = safeUrl(url), response;
    for (let hops = 0; hops <= 3; hops++) {
      await validatePublicHost(current);
      response = await fetch(current.href, { signal: controller.signal, redirect: "manual", headers: { "user-agent": "PathwayResearch/1.0 (public documentation guide)" } });
      if (![301,302,303,307,308].includes(response.status)) break;
      const location = response.headers.get("location");
      if (!location || hops === 3) throw new Error("The page redirected too many times.");
      current = safeUrl(new URL(location, current).href);
    }
    if (!response.ok) throw new Error(`The documentation page returned ${response.status}.`);
    const type = response.headers.get("content-type") || "";
    if (!type.includes("text/html") && !type.includes("text/plain")) throw new Error("That URL did not return an HTML or text documentation page.");
    const reader = response.body.getReader();
    let bytes = 0, content = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BYTES) { await reader.cancel(); break; }
      content += new TextDecoder().decode(value, { stream: true });
    }
    const finalUrl = new URL(response.url || current.href);
    if (finalUrl.hostname !== new URL(url).hostname) throw new Error("The page redirected to another host. Enter the final documentation URL directly.");
    return { url: response.url, html: content };
  } finally { clearTimeout(timer); }
}

async function discoverDocs(name) {
  const endpoint = new URL("https://html.duckduckgo.com/html/");
  endpoint.searchParams.set("q", `${name} official developer docs OAuth authorization`);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(endpoint, { signal: controller.signal, headers: { "user-agent": "Mozilla/5.0 (compatible; PathwayResearch/1.0)" } });
    if (!response.ok) throw new Error("Could not search for provider documentation. Try pasting its docs URL instead.");
    const html = await response.text();
    const links = [];
    const re = /<a\b[^>]*class=["'][^"']*result__a[^"']*["'][^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
    let m;
    while ((m = re.exec(html)) && links.length < 20) {
      try {
        let target = new URL(m[1], endpoint);
        if (target.hostname.endsWith("duckduckgo.com")) {
          const actual = target.searchParams.get("uddg");
          if (!actual) continue;
          target = new URL(actual);
        }
        if (target.protocol !== "https:" || /duckduckgo|wikipedia|reddit|youtube|linkedin|facebook|x\.com|medium\.com/i.test(target.hostname)) continue;
        const title = cleanHtml(m[2]);
        const docsLike = /developer|documentation|api|oauth|authorization|integration/i.test(`${title} ${target.href}`);
        if (docsLike) links.push({ url: target.href, title });
      } catch {}
    }
    const key = name.toLowerCase().replace(/[^a-z0-9]/g, "");
    const rank = item => (item.url.toLowerCase().replace(/[^a-z0-9]/g, "").includes(key) ? 5 : 0) + (/developer|developers|docs|api/i.test(new URL(item.url).hostname) ? 4 : 0) + (/oauth|auth|developer|documentation/i.test(`${item.title} ${item.url}`) ? 3 : 0);
    const results = [...new Map(links.map(x => [new URL(x.url).hostname, x])).values()].sort((a,b) => rank(b)-rank(a)).slice(0, 5);
    if (!results.length) throw new Error("Search did not find a likely official developer docs page. Paste its public docs URL to continue.");
    return results;
  } finally { clearTimeout(timer); }
}

function linksFrom(html, base, originHost) {
  const links = [];
  const re = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html)) && links.length < 100) {
    const label = cleanHtml(m[2]);
    if (!/(oauth|auth|approval|review|marketplace|verification|security|scope|permission|production|app directory|publish|distribution)/i.test(`${label} ${m[1]}`)) continue;
    try {
      const target = new URL(m[1], base);
      if (target.protocol === "https:" && target.hostname === originHost && !target.hash && target.href !== new URL(base).href) links.push({ url: target.href, label: label || target.pathname });
    } catch {}
  }
  const unique = [...new Map(links.map(x => [x.url, x])).values()];
  const rank = x => /publish|distribut|review|approval|marketplace|verification/i.test(`${x.label} ${x.url}`) ? 0 : /oauth|auth|scope|permission/i.test(`${x.label} ${x.url}`) ? 1 : 2;
  return unique.sort((a,b) => rank(a)-rank(b));
}

function extractFacts(text) {
  const sentences = text.split(/(?<=[.!?])\s+/).filter(s => s.length > 45 && s.length < 460 && !/for ai agents: the docs index/i.test(s));
  const unique = [...new Set(sentences)];
  const select = (re, limit = 5) => unique.filter(s => re.test(s)).slice(0, limit);
  const prioritized = (re, score, limit = 8) => unique.filter(s => re.test(s)).sort((a,b) => score(b)-score(a)).slice(0, limit);
  return {
    oauth: prioritized(/oauth|authorization code|redirect uri|callback|client id|client secret|developer console/i, s => /register(?:ed|ing)? an app|developer console|redirect (?:url|uri)|client secret|permission scopes|authorization code grant|token exchange|state parameter/i.test(s) ? 2 : 1),
    review: prioritized(/submit(?:ting)?\s+(?:your\s+)?app(?:lication)?\s+for\s+(?:review|approval)|submit\s+for\s+review|app\s+review|review\s+process|review\s+requirements|approval\s+process|approval\s+required|must\s+be\s+approved|public\s+(?:distribution|access)[^.]{0,100}review|marketplace[^.]{0,100}review|review[^.]{0,100}(?:required|approval|submission|\d+\s*(?:business\s*)?(?:days?|weeks?))|requires?\s+(?:app\s+)?(?:review|approval|verification)|need\s+to[^.]{0,60}(?:submit|approval)|submit[^.]{0,100}(?:publish|marketplace)/i, s => /not required|not necessary|only need|if you intend|internal tool|testing/i.test(s) ? 6 : /any (?:asana )?workspace|app directory|publicly/i.test(s) ? 5 : /submit for review|review process/i.test(s) ? 2 : 1),
    permissions: prioritized(/scope|permission|access.*(data|resource)|restricted|sensitive/i, s => /pre-approved scopes|permission scopes|scope|least privilege/i.test(s) ? 2 : 1),
    security: select(/security assessment|security review|privacy policy|data deletion|retention|encryption/i),
    timing: select(/(?:review|approval|verification|response|processing|queue|submission|publishing|publish).{0,120}\b\d+\s*(?:business\s*)?(?:day|week|month)s?\b|\b\d+\s*(?:business\s*)?(?:day|week|month)s?\b.{0,120}(?:review|approval|verification|response|processing|queue|submission|publishing|publish)/i, 4)
  };
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST to research a documentation page." });
  try {
    const name = String(req.body?.name || "").trim().slice(0, 100);
    const goal = String(req.body?.goal || "").trim().slice(0, 500);
    if (!name) return res.status(400).json({ error: "Enter an app or provider name." });
    let discovery = "";
    let discoveryCandidates = [];
    let start;
    if (String(req.body?.url || "").trim()) start = safeUrl(String(req.body.url));
    else {
      discoveryCandidates = await discoverDocs(name);
      start = safeUrl(discoveryCandidates[0].url);
      discovery = `Search selected ${discoveryCandidates[0].title} (${start.hostname}). Confirm this is the provider’s official documentation.`;
    }
    const first = await readPage(start.href);
    const found = linksFrom(first.html, first.url, start.hostname).slice(0, 4);
    const pages = [{ url: first.url, label: "Documentation page" }];
    const extraPages = await Promise.all(found.map(async link => {
      try { const page = await readPage(link.url); return { url: page.url, label: link.label, html: page.html }; }
      catch { return { url: link.url, label: link.label, unavailable: true }; }
    }));
    pages.push(...extraPages);
    if (!pages[0].html) pages[0].html = first.html;
    const factsByPage = pages.filter(p => p.html).map(p => {
      const facts = extractFacts(cleanHtml(p.html));
      return { url: p.url, label: p.label, facts };
    });
    const all = key => [...new Map(factsByPage.flatMap(p => p.facts[key].map(text => ({ text, url: p.url, label: p.label }))).map(item => [`${item.url}|${item.text}`, item])).values()];
    const oauth = all("oauth"), review = all("review"), permissions = all("permissions"), security = all("security"), timing = all("timing");
    const registrationFact = oauth.find(item => /register.{0,50}app|developer console|redirect (?:url|uri)|callback/i.test(item.text))?.text;
    const scopeFact = permissions.find(item => /pre-approved scopes|permission scopes|least privilege/i.test(item.text))?.text;
    const flowFact = oauth.find(item => /authorization code grant|token exchange/i.test(item.text))?.text;
    const noReviewQuote = review.find(item => /not required|not necessary|internal tool|testing/i.test(item.text))?.text;
    const reviewGateQuote = review.find(item => /only need to submit|any (?:asana )?workspace|app directory/i.test(item.text))?.text;
    const steps = [
      [registrationFact ? "Register the OAuth app and configure its callback" : "Find the provider’s OAuth app registration flow", registrationFact || "The scanned pages did not clearly state how to create an OAuth app. Find the provider’s registration page and confirm which app type supports external users.", "Research"],
      ["Map your feature to the minimum permissions", `${goal ? `Use case: ${goal}. ` : ""}${scopeFact || "List the exact user actions and data needed, then identify the narrowest matching permissions. The available scope names still need to be checked."}`, "Research"],
      ["Implement the provider’s authorization flow", flowFact || "Use the authorization-code flow, validate state on callback, exchange the code on your server, and protect client secrets and tokens.", "Build + test"],
      [review.length ? "Check the documented review or publishing gate" : "Ask the provider whether public access requires review", [noReviewQuote, reviewGateQuote].filter(Boolean).join(" ") || review.slice(0,2).map(s=>s.text).join(" ") || "No review requirement was found in the pages scanned. Treat this as unknown, not as proof that review is unnecessary.", "Unverified"],
      ["Test the full install and removal flow", "Test consent, denied access, token refresh, revoked access, and uninstall with a separate account or workspace.", "Build + test"]
    ];
    const evidenceItems = [...oauth.slice(0, 3), ...review.slice(0, 2), ...permissions.slice(0, 2), ...security.slice(0, 2), ...timing.slice(0, 2)];
    const sourceMap = new Map(factsByPage.map(p => [p.url, p.label]));
    const blockerText = reviewGateQuote ? `Review depends on where you distribute the app. ${reviewGateQuote} ${noReviewQuote || ""}` : [...review, ...permissions, ...security].slice(0, 3).map(item => item.text).join(" ") || "No specific review gate was found in the pages scanned. Confirm public-access and marketplace requirements with the provider.";
    const timingValues = [...new Set(timing.map(x => (x.text.match(/\b\d+\s*(?:business\s*)?(?:day|week|month)s?\b/i)||[])[0]?.toLowerCase()).filter(Boolean))];
    const conflict = new Set(timingValues.map(v => v.replace(/\s+/g,""))).size > 1 ? `Scanned pages mention different review periods (${timingValues.join("; ")}). Open each source and check which process it describes.` : "";
    return res.status(200).json({ name, goal, startUrl: start.href, discovery, discoveryCandidates, pages: [...sourceMap].map(([url, label]) => ({ url, label })), facts: { oauth, review, permissions, security, timing }, steps, blocker: blockerText, scanned: factsByPage.length, evidenceItems, conflict });
  } catch (error) {
    return res.status(400).json({ error: error.name === "AbortError" ? "The docs page took too long to respond. Try a specific, public docs page." : error.message || "Could not research that documentation page." });
  }
};
