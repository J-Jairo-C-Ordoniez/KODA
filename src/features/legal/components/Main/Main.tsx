"use client";

import { Fragment } from "react";
import Link from "next/link";
import { dateFormatter } from "@/lib/formatters";
import type { LegalDocumentKey } from "../../api/legal.api";
import useLegal from "../../hooks/useLegal";
import Loader from "@/shared/components/Loader";
import Error from "@/shared/components/Error";

interface Props {
  documentKey: LegalDocumentKey;
}

const LINK_OR_EMAIL_REGEX = /(https?:\/\/[^\s]+|www\.[^\s]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;

function renderFormattedText(text: string) {
  const parts = text.split(LINK_OR_EMAIL_REGEX);

  return parts.map((part, index) => {
    if (!part) return null;

    const isHttpUrl = /^https?:\/\//i.test(part);
    const isWwwUrl = /^www\./i.test(part);
    const isEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(part);

    if (isHttpUrl || isWwwUrl) {
      const match = part.match(/^(.*?)([.,;:!?)]*)$/);
      const cleanUrl = match?.[1] ?? part;
      const trailing = match?.[2] ?? "";
      const href = isHttpUrl ? cleanUrl : `https://${cleanUrl}`;

      return (
        <Fragment key={index}>
          <Link
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary"
          >
            {cleanUrl}
          </Link>
          {trailing}
        </Fragment>
      );
    }

    if (isEmail) {
      return (
        <Link
          key={index}
          href={`mailto:${part}`}
          className="font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary"
        >
          {part}
        </Link>
      );
    }

    return <Fragment key={index}>{part}</Fragment>;
  });
}

function splitParagraphs(content: string): string[] {
  return content
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export default function LegalContent({ documentKey }: Props) {
  const { policy, isLoading, error } = useLegal(documentKey);

  return (
    <main className="min-h-screen bg-background text-primary">
      <div className="mx-auto w-full max-w-4xl px-4 pt-14 pb-20 sm:px-6 sm:pt-16 sm:pb-24 lg:px-8 lg:pt-28 lg:pb-28">
        {isLoading && (
          <div className="flex min-h-[50vh] items-center justify-center">
            <Loader />
          </div>
        )}

        {error && (
          <div className="py-16">
            <Error message={error} />
          </div>
        )}

        {policy && (
          <article>
            <header className="border-b border-primary/10 pb-10 text-center sm:pb-12">
              <h1 className="mx-auto max-w-3xl text-[clamp(2.25rem,5vw,4.25rem)] font-medium leading-[0.95] tracking-tight text-primary">
                {policy.title}
              </h1>

              <p className="mt-4 text-lg font-normal leading-relaxed text-primary/75 sm:mt-5 sm:text-xl md:text-2xl">
                <time dateTime={policy.content.lastUpdate}>
                  Última actualización: {dateFormatter(new Date(policy.content.lastUpdate))}
                </time>
              </p>
            </header>

            <div className="pt-10 space-y-10 sm:pt-12 sm:space-y-12">
              {policy.content.sections.map((section, index) => {
                const paragraphs = splitParagraphs(section.content);

                return (
                  <section key={index} className="text-left">
                    <h2 className="mb-3 text-2xl font-semibold leading-[1.08] tracking-[-0.035em] text-primary/80 sm:text-3xl">
                      {section.title}
                    </h2>

                    <div className="space-y-4">
                      {paragraphs.map((paragraph, pIndex) => (
                        <p
                          key={pIndex}
                          className="text-lg font-normal leading-relaxed text-primary/75 sm:text-xl md:text-2xl"
                        >
                          {renderFormattedText(paragraph)}
                        </p>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </article>
        )}
      </div>
    </main>
  );
}