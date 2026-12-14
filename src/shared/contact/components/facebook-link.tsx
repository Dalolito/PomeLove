import { getButtonClassName } from '@/shared/components/ui/button-styles';
import FacebookIcon from '@/shared/components/ui/facebook-icon';
import { SOCIAL_FACEBOOK_URL } from '@/shared/config/site';

type FacebookLinkProps = {
  label: string;
};

export default function FacebookLink({ label }: FacebookLinkProps) {
  return (
    <a
      href={SOCIAL_FACEBOOK_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={getButtonClassName('facebook')}
    >
      <FacebookIcon className="h-5 w-5" />
      {label}
    </a>
  );
}
