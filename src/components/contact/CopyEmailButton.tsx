import { siteData } from '@/content/siteData';
import { CopyButton } from './CopyButton';

const { email } = siteData.personal;

export function CopyEmailButton({ className }: { className: string }) {
  return (
    <CopyButton
      text={email}
      label="Copy email"
      copied="Email copied"
      failed={`Couldn't copy. The address is ${email}`}
      className={className}
    />
  );
}
