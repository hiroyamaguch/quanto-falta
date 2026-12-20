import Image from 'next/image'
import type { FC } from 'react'
import { LuGithub, LuInstagram, LuLinkedin, LuMail } from 'react-icons/lu'

const socialLinks = [
  { href: 'https://github.com/hiroyamaguch', Icon: LuGithub, label: 'GitHub' },
  { href: 'https://instagram.com/hiroyamaguch/', Icon: LuInstagram, label: 'Instagram' },
  { href: 'https://linkedin.com/in/hiroyamaguch/', Icon: LuLinkedin, label: 'LinkedIn' },
  { href: 'mailto:hiroyamaguch@proton.me', Icon: LuMail, label: 'Email' }
]

const linkClasses = 'text-muted hover:text-foreground transition-colors'

export const Footer: FC = () => {
  return (
    <footer className="fixed bottom-0 left-0 right-0 flex items-center justify-center gap-4 px-6 h-12 bg-surface border-t border-border">
      <div className="w-6 h-6 rounded-full overflow-hidden shrink-0 border border-border">
        <Image
          src="https://avatars.githubusercontent.com/u/31856074?v=4"
          alt="Hiroyuki Yamaguchi"
          width={24}
          height={24}
        />
      </div>

      <a
        className={`text-xs font-medium ${linkClasses}`}
        target="_blank"
        aria-label="Hiroyuki Yamaguchi Portfolio"
        rel="noopener noreferrer"
        href="https://hiroyamaguch.vercel.app/"
      >
        Hiroyuki Yamaguchi
      </a>

      <div className="h-3 w-px bg-border" aria-hidden="true" />

      <div className="flex items-center gap-3">
        {socialLinks.map(({ href, Icon, label }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Hiroyuki Yamaguchi ${label}`}
            className={linkClasses}
          >
            <Icon size={15} />
          </a>
        ))}
      </div>
    </footer>
  )
}
