import { ChargeRasengan } from '@/components/fx/ChargeRasengan';
import { siteData } from '@/content/siteData';

const { personal, footer } = siteData;

/** `compact` drops the large email line on the page that already has the contact form. */
export function Footer({ compact = false }: { compact?: boolean }) {
  return (
    <footer className={`on-pink no-print ${compact ? '' : 'site-footer'}`} aria-label="Site footer">
      <div className={`wrap pb-6 ${compact ? 'pt-10' : 'pt-20 md:pt-28'}`}>
        {!compact && (
          <>
            <p className="lead">{footer.line}</p>
            <a
              href={`mailto:${personal.email}`}
              className="wide mt-3 inline-block text-[clamp(1.3rem,6.1vw,5.6rem)] !leading-[1.1] decoration-[0.05em]"
            >
              {personal.email}
            </a>
          </>
        )}
        <div
          className={`ui flex flex-wrap items-center justify-between gap-x-10 gap-y-2 ${compact ? '' : 'mt-10 md:mt-16'}`}
        >
          <p className="links">
            <a href={personal.github}>GitHub</a>
            <a href={personal.linkedin}>LinkedIn</a>
            <a href={personal.resumePath}>Résumé (PDF)</a>
            <a href={personal.academicCvPath}>Academic CV (PDF)</a>
          </p>
          <p className="keyboard-only">{footer.buildNote}</p>
          <ChargeRasengan lift={96} className="touch-only charge-note">{footer.touchNote}</ChargeRasengan>
        </div>
      </div>
    </footer>
  );
}
