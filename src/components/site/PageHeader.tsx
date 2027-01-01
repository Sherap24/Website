import { Playbook, type Play } from './Playbook';

/** The top of an overview page: a big title, a line under it and, if it has one, its play on the right. */
export function PageHeader({ title, play, children }: { title: string; play?: Play; children: React.ReactNode }) {
  return (
    <header className="wrap page-header">
      <h1 className="wide size-title">{title}</h1>
      <p className="lead mt-6 max-w-[42ch]">{children}</p>
      {play && <Playbook play={play} />}
    </header>
  );
}
