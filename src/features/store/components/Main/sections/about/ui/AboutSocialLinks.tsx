'use client';

import {
  ArrowUpRightIcon,
  FacebookLogoIcon,
  GlobeIcon,
  InstagramLogoIcon,
  TiktokLogoIcon,
} from '@phosphor-icons/react';
import Button from '@/shared/components/Button';
import type { StorefrontSocialLinks } from '@/features/store/api/store.api';

interface Props {
  businessName: string;
  socialLinks: StorefrontSocialLinks;
}

const SOCIAL_META: Record<
  string,
  { label: string; Icon: typeof GlobeIcon }
> = {
  instagram: { label: 'Instagram', Icon: InstagramLogoIcon },
  facebook: { label: 'Facebook', Icon: FacebookLogoIcon },
  tiktok: { label: 'TikTok', Icon: TiktokLogoIcon },
  website: { label: 'Sitio web', Icon: GlobeIcon },
};

function formatSocialLabel(key: string): string {
  const known = SOCIAL_META[key.toLowerCase()];
  if (known) return known.label;
  return key.charAt(0).toUpperCase() + key.slice(1);
}

export default function AboutSocialLinks({ businessName, socialLinks }: Props) {
  const entries = Object.entries(socialLinks).filter(
    (entry): entry is [string, string] =>
      typeof entry[1] === 'string' && /^https?:\/\//i.test(entry[1].trim())
  );

  if (entries.length === 0) {
    return null;
  }

  return (
    <section
      data-about-band
      aria-labelledby="about-social-heading"
      className="w-full border-t border-primary/8 bg-primary/2 px-6 py-16 text-center sm:px-8 sm:py-20"
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center">
        <h2
          id="about-social-heading"
          data-about-reveal
          className="text-2xl font-semibold tracking-[-0.03em] text-primary sm:text-3xl"
        >
          Síguenos en redes
        </h2>
        <p
          data-about-reveal
          className="mt-2.5 max-w-lg text-sm font-normal leading-relaxed text-foreground/70 sm:text-base"
        >
          Descubre novedades y lanzamientos de {businessName} en nuestros canales oficiales.
        </p>

        <ul
          data-about-reveal
          className="mt-7 flex flex-wrap items-center justify-center gap-3"
        >
          {entries.map(([key, url]) => {
            const lowerKey = key.toLowerCase();
            const Icon = SOCIAL_META[lowerKey]?.Icon ?? GlobeIcon;
            const label = formatSocialLabel(key);

            return (
              <li key={key}>
                <Button
                  href={url.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outline"
                  shape="pill"
                  size="md"
                  leftIcon={<Icon size={18} weight="regular" aria-hidden="true" />}
                  rightIcon={
                    <ArrowUpRightIcon
                      size={14}
                      weight="bold"
                      className="text-foreground/45"
                      aria-hidden="true"
                    />
                  }
                  aria-label={`${label} de ${businessName}`}
                >
                  {label}
                </Button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
