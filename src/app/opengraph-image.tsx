import { ImageResponse } from 'next/og';
import { siteData } from '@/content/siteData';

export const runtime = 'edge';
export const alt = `${siteData.personal.name}, ${siteData.personal.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const INK = '#0d0f16';
const PAPER = '#f4f0e6';
const ORANGE = '#ff7a24';

export default function OpengraphImage() {
  const { name, role, fact } = siteData.personal;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: INK, color: PAPER, padding: 56 }}>
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            border: `4px solid ${PAPER}`,
            boxShadow: `16px 16px 0 ${ORANGE}`,
            padding: '48px 56px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', fontSize: 30 }}>
            <div style={{ width: 22, height: 22, background: ORANGE, transform: 'rotate(45deg)', marginRight: 24 }} />
            asahilamasherpa.com
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 100, lineHeight: 1.05, letterSpacing: -3 }}>{name}</div>
            <div style={{ fontSize: 56, marginTop: 20, color: ORANGE }}>{role}</div>
          </div>
          <div style={{ fontSize: 30 }}>{fact}</div>
        </div>
      </div>
    ),
    size,
  );
}
