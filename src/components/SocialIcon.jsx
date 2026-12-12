import { FaInstagram, FaLinkedinIn, FaGithub, FaWhatsapp, FaXTwitter, FaYoutube, FaDiscord } from 'react-icons/fa6';
import { FiMail, FiLink } from 'react-icons/fi';

const ICONS = {
  instagram: FaInstagram,
  linkedin: FaLinkedinIn,
  github: FaGithub,
  whatsapp: FaWhatsapp,
  x: FaXTwitter,
  twitter: FaXTwitter,
  youtube: FaYoutube,
  discord: FaDiscord,
  email: FiMail,
};

export function SocialIcon({ platform, ...rest }) {
  const Icon = ICONS[platform] || FiLink;
  return <Icon aria-hidden="true" {...rest} />;
}
