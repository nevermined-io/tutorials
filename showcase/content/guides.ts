// Screenshot-led guides: one normalized shape (lib/types.ts → Guide), rendered by
// components/GuidePage.tsx at /t/<slug> and listed under their protocol on the home page.
// Keep to `import type` and no path aliases at runtime: scripts/check-guides.mjs loads this
// file with plain Node before every build.
import type { Guide } from "@/lib/types";

export const guides: Guide[] = [
  {
    slug: "publish-a-service-to-the-catalog",
    title: "Publish your AI service to the Catalog",
    tagline:
      "List a pay-per-call service in the Nevermined Catalog yourself: check your endpoint, publish it from the app, and fix anything validation flags. Your first service needs no paid plan.",
    protocol: "catalog",
    updated: "2026-12-31",
    before: [
      "A service with a public URL that answers HTTP 402 with an x402 (or MPP) payment challenge, or a gateway origin whose OpenAPI or x402 document lists paths that do. Any x402 server works, including one built with a Nevermined SDK.",
      "The wallet address that should receive the money, set as `payTo` in that challenge, on a network the Router can fund (Base for Live).",
      "An email address to sign in to the Nevermined app. An individual can list one service with no plan and no company; for more, use an organization tier.",
      "About ten minutes. The Catalog is the Live environment: sandbox listings are only visible in Sandbox.",
    ],
    steps: [
      {
        title: "Check your endpoint first",
        body: [
          "Almost every rejection can be seen in ten seconds, so look before you publish. Call your service's paid URL without paying anything:",
          "You need `HTTP/2 402` and a payment challenge in one of these forms: a JSON body with an `accepts` list (x402 v1, like this trimmed one), a `payment-required` header with the challenge base64-encoded (x402 v2), or a `www-authenticate: Payment …` header (MPP).",
        ],
        code: {
          caption: "For a POST-only route, add -X POST and send no body, as the monitor does",
          lang: "bash",
          code: `curl -i https://your-service.example/api

HTTP/2 402
content-type: application/json

{
  "x402Version": 1,
  "accepts": [{
    "scheme": "exact",
    "network": "base",
    "maxAmountRequired": "10000",
    "resource": "https://your-service.example/api",
    "payTo": "0xYourWalletAddress",
    "asset": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    "extra": { "name": "USD Coin", "version": "2" }
  }]
}`,
        },
        afterCode: [
          "`extra.name` and `extra.version` are required for an `exact` entry and must match the token's signing domain exactly, as strings: `USD Coin` and `2` for USDC on Base. Leave them out and the challenge passes this check but is refused as not fundable. A 200, a 401, an HTML page or a timeout will not validate. If your service is an MCP server, do not use its `/mcp` URL: it normally reports the 402 inside an HTTP 200, so the monitor never sees a challenge. Use the paid HTTP route instead.",
          "The monitor sends a GET with no body first. If that gets an answer below 500 without a challenge, such as a 405, it sends a POST with no body. So a POST-only route must answer a POST with no body with the 402: check payment before you validate the body. Later checks of a listed POST route can send an empty JSON object, `{}`, as the body, so answer that with the 402 too.",
          "Enter the URL without a query string (`?…`) or a path template such as `{id}` or `:id`. The form accepts either, but publishing refuses it, so the URL must answer the 402 on its own.",
        ],
      },
      {
        title: "Sign in on Live",
        body: [
          "Open nevermined.app and continue with your email. You receive a six-digit code: enter it to sign in. There is no password, and no plan is needed for your first service.",
          "Make sure the environment switch at the top right is on **Live**. That is the public Catalog.",
        ],
        shot: {
          src: "/media/publish-a-service-to-the-catalog/sign-in.png",
          alt: "The Nevermined sign-in page with an email field and a Sign in button",
          caption: "Sign in with your email. You are sent a six-digit code.",
        },
      },
      {
        title: "Complete your profile (first sign-in only)",
        body: [
          "A new account is asked for a full name and country, and to accept the Terms of Service and Privacy Policy. Leave **Sell services** selected and select **Continue to Dashboard**.",
        ],
        shot: {
          src: "/media/publish-a-service-to-the-catalog/profile.png",
          alt: "The Complete your profile dialog with name, country, Sell services selected and the terms checkbox ticked",
        },
      },
      {
        title: "Register the agent and turn on the listing",
        body: [
          "Open Agents, then Register Agent. Fill in the name and description buyers will see.",
          "Choose a **Category**. In the Catalog listing section, turn on **Also list in the Catalog** and paste your **Service endpoint**: the exact URL you just checked with curl.",
          "Review the summary under **Check before you publish**: the owner (your Personal account for a first service), the environment (Live) and what buyers will see. The owner cannot change after publishing.",
          "Select **Publish to the Catalog**.",
        ],
        shot: {
          src: "/media/publish-a-service-to-the-catalog/register-form.png",
          alt: "The Register Agent form filled in, with Also list in the Catalog ticked, a Service endpoint and the Check before you publish summary",
          caption: "The summary on the right shows what will be published, and to which environment.",
        },
      },
      {
        title: "Wait for validation",
        body: [
          "The listing shows **Validating your endpoint**. A monitor calls your URL, confirms it answers with a valid payment challenge on a network the Router can fund, and lists it on its own. There is no manual approval. In our tests a correct endpoint went live in about 30 seconds.",
          "If the endpoint does not pass, the card changes within seconds to **Your endpoint did not pass our check**. Read the reason: it says what the monitor saw and what to change. A failed verdict stands until you restart the check: remove the listing in Settings, then select **Re-submit for validation** in Overview. The Troubleshooting table below covers the common ones.",
        ],
        shot: {
          src: "/media/publish-a-service-to-the-catalog/validating.png",
          alt: "The agent page with a Catalog listing card reading Not listed and Validating your endpoint",
        },
      },
      {
        title: "See it in the Catalog",
        body: [
          "When the status reads **Operational** and **Listed**, select **View in catalog**. Buyers' agents can now discover your service and pay your quoted price on the wire. The money goes to the `payTo` wallet in your challenge; Nevermined adds a routing fee on top, charged to the buyer.",
        ],
        shot: {
          src: "/media/publish-a-service-to-the-catalog/listed.png",
          alt: "The agent page showing Catalog Operational and the Catalog listing card marked Listed with a View in Catalog button",
        },
      },
      {
        title: "Change or remove it later",
        body: [
          "An individual can list one service, and in the app a personal listing cannot be edited after you publish it: not its endpoint, and not its title, description, category, logo, tags or features. To change any of them, open the agent's **Settings** tab and select the red **Remove** button under **Catalog presence** (not **Unpublish**, which unpublishes the agent itself). That frees your slot; then register a new agent and publish that one. Re-submitting a removed listing checks it again exactly as it was, so it does not help with a wrong URL or wrong details. If the URL was right, bring the listing back with **Re-submit for validation** in Overview while your slot is free.",
          "An organization can change the endpoint in place from Settings; that returns the listing to Validating.",
          "The monitor keeps checking every listing after it goes live. If your service stops answering it shows as degraded, and if it stays unhealthy for days it is unlisted; the card then offers **Re-submit for validation**.",
        ],
        shot: {
          src: "/media/publish-a-service-to-the-catalog/settings-remove.png",
          alt: "The agent Settings tab showing Catalog presence Listed and a red Remove button",
        },
      },
    ],
    troubleshooting: [
      {
        symptom: "Under the field: “Enter a valid HTTPS service endpoint.”",
        cause: "The URL is not an `https://` address: it is `http://`, or not a URL.",
        fix: "Use your service's public HTTPS address, exactly as in your curl check. Nothing was created yet.",
      },
      {
        symptom:
          "“Agent registered. The Catalog listing couldn't be published.” with “The service endpoint must be a public http(s) URL…”",
        cause:
          "The address is private, loopback or link-local. The agent itself was created and is kept, so nothing is lost.",
        fix: "Serve the endpoint from a public hostname, then select **Retry listing**.",
      },
      {
        symptom:
          "“Agent registered. The Catalog listing couldn't be published.” with “The service endpoint must be a canonical http(s) origin or path-bearing endpoint…”",
        cause:
          "The URL has a query string (`?…`) or a path template such as `{id}` or `:id`. The form accepts it, but publishing refuses it. The agent itself was created and is kept.",
        fix: "Remove the query string or template from the endpoint, then select **Retry listing**. The URL must answer the 402 on its own.",
      },
      {
        symptom: "“Listing limit reached (1 of 1).”",
        cause: "An individual can list one service, and a listed or still-validating one uses the slot.",
        fix: "Remove the existing listing in its agent's Settings tab, or publish from an organization with a larger tier.",
      },
      {
        symptom: "Your endpoint did not pass our check: “The endpoint answered, but with no valid x402 or MPP payment challenge that the Router can fund.”",
        cause:
          "The URL answers, but not with a challenge the Router can fund: typically an MCP `/mcp` URL, a free 200, a 401 or 400, a challenge on a network or token the Router cannot fund, or an `exact` entry whose `extra.name` or `extra.version` is missing or does not match the token's signing domain.",
        fix: "Run the curl check on the exact URL. It must print 402 with a payment challenge in one of the forms from step 1 (or, for a gateway origin, its OpenAPI or x402 document must list paths that do), on a network and in a token the Router can fund: USDC on Base for Live. For x402, the entry needs `asset` and `extra.name` / `extra.version` matching the token's signing domain (`USD Coin` / `2` for USDC on Base). Fixed your service at the same URL? Remove the listing in Settings, then select **Re-submit for validation** in Overview (re-submit is refused while a listing is Validating). Wrong URL? An organization changes the endpoint in Settings; an individual removes the listing and registers a new agent with the right one.",
        shot: {
          src: "/media/publish-a-service-to-the-catalog/fail-notpayable.png",
          alt: "The agent Overview with a Catalog listing card headed Your endpoint did not pass our check, saying the endpoint answered with no valid x402 or MPP payment challenge, with the fix and the remove-and-re-submit instructions",
        },
      },
      {
        symptom:
          "Your endpoint did not pass our check, for a route that only serves POST: “The endpoint answered, but with no valid x402 or MPP payment challenge that the Router can fund.”",
        cause:
          "The monitor's POST carries no body, and the route refused it, for example with a 400 or 422, before it checked payment.",
        fix: "Check payment before you validate the body, so that `curl -i -X POST` on the URL, with no body, prints the 402. On a gateway origin, a POST operation is called only when it is declared paid, such as with a `402` response in its OpenAPI entry, or `method` and `accepts` in its x402 manifest entry. Then remove the listing in Settings and select **Re-submit for validation** in Overview.",
      },
      {
        symptom: "Your endpoint did not pass our check: “No documented candidate returned a supported payment challenge.”",
        cause:
          "You entered a gateway origin, but none of the paths listed in its OpenAPI or x402 document answered with a 402 the Router can fund. A POST route listed in the x402 manifest as a plain string, or without `method`, is called with GET.",
        fix: "Run the curl check on each listed path with its method and correct the ones that do not print a valid 402. In the x402 manifest, set `x402Version` to 1 or 2 and write each entry in `resources` as an object: the full URL in `resource`, `method` when it is not GET, and an `accepts` list like your 402's. A `services` list, or a `url` key in place of `resource`, is not read. Then remove the listing in Settings and select **Re-submit for validation** in Overview: the failed verdict stands until you do.",
      },
      {
        symptom:
          "Your endpoint did not pass our check: “Discovery metadata exceeds its bounded limits; no endpoints were filled.”",
        cause:
          "A document on your gateway origin is over a discovery limit: it is 1 MiB or larger, or your documents list more than 125 operations to call (free operations and templated paths do not count). An OpenAPI document also allows at most 500 paths, 20 servers on your origin and 500 operations counted once per server, and an x402 manifest at most 500 entries. Anything served with a 200 at `/openapi.json` or `/.well-known/x402(.json)` counts, such as an app's fallback page.",
        fix: "Make the document smaller, or mark free operations with `\"x-payment\": { \"protocol\": \"none\" }`, then remove the listing in Settings and select **Re-submit for validation** in Overview. Or list one paid route's URL instead of the origin: an organization changes the endpoint in Settings, and an individual removes the listing and registers a new agent.",
      },
      {
        symptom: "Your endpoint did not pass our check: “Your service returned a server error (5xx) when the monitor called it.”",
        cause: "Your server failed on the monitor's request.",
        fix: "Check your service logs for that request. Once it is fixed, remove the listing in Settings, then select **Re-submit for validation** in Overview: the failed verdict stands until you do.",
        shot: {
          src: "/media/publish-a-service-to-the-catalog/fail-servererror.png",
          alt: "The agent Overview with a Catalog listing card headed Your endpoint did not pass our check, saying the service returned a server error and to check the service logs",
        },
      },
      {
        symptom: "Your endpoint did not pass our check: “The monitor could not reach the endpoint.”",
        cause: "A timeout, a DNS failure, a refused connection or an invalid certificate.",
        fix: "Make sure the URL is publicly reachable, answers within a few seconds, and (over HTTPS) has a valid certificate. Once it is fixed, remove the listing in Settings, then select **Re-submit for validation** in Overview: the failed verdict stands until you do.",
        shot: {
          src: "/media/publish-a-service-to-the-catalog/fail-unreachable.png",
          alt: "The agent Overview with a Catalog listing card headed Your endpoint did not pass our check, saying the monitor could not reach the endpoint",
        },
      },
      {
        symptom: "Your endpoint did not pass our check: “The endpoint refused the check with a temporary HTTP error (429, 408 or 425).”",
        cause: "A rate limiter, a firewall or a slow response turned the monitor away.",
        fix: "Allow the monitor's requests through your rate limiter or WAF, and make sure the service answers within a few seconds. Once it is fixed, remove the listing in Settings, then select **Re-submit for validation** in Overview: the failed verdict stands until you do.",
      },
      {
        symptom:
          "Your endpoint did not pass our check: “The endpoint resolves to a private or internal address that the monitor cannot check.”",
        cause: "The hostname points at a private network or localhost.",
        fix: "Serve the endpoint from a public hostname. Localhost and private networks are refused.",
      },
      {
        symptom: "“Couldn't validate — not listed”",
        cause: "The endpoint did not pass our checks, so the agent is not listed. A listing that never answers healthily within 24 hours ends up here too.",
        fix: "Fix what the card names, then select **Re-submit for validation**. If the URL itself was wrong, an organization changes the endpoint in Settings, and an individual removes the listing and registers a new agent with the right endpoint.",
      },
      {
        symptom: "A listed service shows as degraded, or is no longer listed.",
        cause: "The monitor found the endpoint unhealthy.",
        fix: "Fix your service. A degraded listing stays visible and returns to Live on the next healthy check. One that stays unhealthy for days is unlisted: the card then offers **Re-submit for validation**.",
      },
      {
        symptom: "“Removed by Nevermined moderation”",
        cause: "A Nevermined moderator unlisted the service.",
        fix: "Only moderation can restore it, and it cannot be re-submitted while the hold is in place. The card says how to reach support.",
      },
    ],
    links: [
      {
        label: "Docs: Publish to the Catalog",
        href: "https://nevermined.ai/docs/products/catalog/publish-ai-service",
      },
      {
        label: "Docs: the Catalog health lifecycle",
        href: "https://nevermined.ai/docs/products/catalog/ai-services",
      },
      {
        label: "Docs: organization tiers and listing limits",
        href: "https://nevermined.ai/docs/solutions/organizations/plans-and-billing",
      },
      { label: "Open the Nevermined app", href: "https://nevermined.app" },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}
