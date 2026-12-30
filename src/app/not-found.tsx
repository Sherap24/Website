import Link from 'next/link';
import { Playbook } from '@/components/site/Playbook';
import { Shell } from '@/components/site/Shell';

export default function NotFound() {
  return (
    <Shell>
      <div className="on-white">
        <div className="wrap min-h-[70svh]">
          <div className="page-header">
          <h1 className="wide size-title">This page was a log.</h1>
          <p className="lead mt-6 max-w-[40ch]">
            Substitution jutsu. Whatever you were chasing swapped itself out at the last second (error 404).
          </p>
          <p className="links ui mt-6">
            <Link href="/">Home</Link>
            <Link href="/projects">Projects</Link>
          </p>
          <Playbook play="swirl" />
          </div>
        </div>
      </div>
    </Shell>
  );
}
