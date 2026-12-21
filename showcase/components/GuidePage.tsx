import Link from "next/link";
import type { ReactNode } from "react";
import CodeBlock from "@/components/CodeBlock";
import { ArrowLeft, External } from "@/components/icons";
import { PROTOCOL_LABEL } from "@/lib/types";
import type { Guide, GuideShot } from "@/lib/types";

// Guide copy is plain text with two inline marks: **bold** and `code`.
function Inline({ text }: { text: string }): ReactNode {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part, i) => {
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    return part;
  });
}

function Shot({ shot }: { shot: GuideShot }) {
  return (
    <figure className="shot">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={shot.src} alt={shot.alt} loading="lazy" />
      {shot.caption ? <figcaption>{shot.caption}</figcaption> : null}
    </figure>
  );
}

export default function GuidePage({ guide }: { guide: Guide }) {
  return (
    <div className="container">
      <div className="tut-head">
        <div className="tut-top">
          <Link href="/" className="backlink">
            <ArrowLeft size={14} /> all tutorials
          </Link>
        </div>
        <div className="tut-taglist">
          <span className="t-proto">{PROTOCOL_LABEL[guide.protocol]}</span>
          <span className="tier guide">guide · step by step</span>
        </div>
        <h1>{guide.title}</h1>
        <p className="sub">{guide.tagline}</p>
        <span className="repo">last checked against the live app on {guide.updated}</span>
      </div>

      <div className="content guide-page">
        <section className="block" id="before">
          <div className="h2">Before you start</div>
          <ul className="learn">
            {guide.before.map((b, i) => (
              <li key={i}>
                <span className="b" aria-hidden="true" />
                <span>
                  <Inline text={b} />
                </span>
              </li>
            ))}
          </ul>
        </section>

        {guide.steps.map((step, i) => (
          <section className="block" id={`step-${i + 1}`} key={step.title}>
            <div className="h2">
              <span className="num">{i + 1}</span> {step.title}
            </div>
            {step.body.map((p, j) => (
              <p key={j}>
                <Inline text={p} />
              </p>
            ))}
            {step.code ? (
              <div className="guide-code">
                <CodeBlock code={step.code.code} caption={step.code.caption} lang={step.code.lang} />
              </div>
            ) : null}
            {step.afterCode?.map((p, j) => (
              <p key={`after-${j}`}>
                <Inline text={p} />
              </p>
            ))}
            {step.shot ? <Shot shot={step.shot} /> : null}
          </section>
        ))}

        <section className="block" id="troubleshooting">
          <div className="h2">Troubleshooting</div>
          <p>Find what you see on screen, then follow the fix.</p>
          <div className="fixes">
            {guide.troubleshooting.map((row) => (
              <div className="fix" key={row.symptom}>
                <h3>
                  <Inline text={row.symptom} />
                </h3>
                <p>
                  <strong>Why:</strong> <Inline text={row.cause} />
                </p>
                <p>
                  <strong>Fix:</strong> <Inline text={row.fix} />
                </p>
                {row.shot ? <Shot shot={row.shot} /> : null}
              </div>
            ))}
          </div>
        </section>

        <section className="block" id="more">
          <div className="h2">More</div>
          <ul className="guide-links">
            {guide.links.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noreferrer">
                  {l.label} <External size={13} />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
