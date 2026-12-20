import Image from 'next/image'
import type { FC } from 'react'
import { LuGithub, LuInstagram, LuLinkedin, LuMail } from 'react-icons/lu'
import packageJson from '../../package.json'

const socialLinks = [
  { href: 'https://github.com/hiroyamaguch', Icon: LuGithub, label: 'GitHub' },
  { href: 'https://instagram.com/hiroyamaguch/', Icon: LuInstagram, label: 'Instagram' },
  { href: 'https://linkedin.com/in/hiroyamaguch/', Icon: LuLinkedin, label: 'LinkedIn' },
  { href: 'mailto:hiroyamaguch@proton.me', Icon: LuMail, label: 'Email' }
]

const linkClasses = 'text-muted hover:text-foreground transition-colors'

// Read at build time: the page is static. Vercel sets the VERCEL_GIT_* variables
// during the build; locally there is no commit, so only the version shows.
const appVersion = `v${packageJson.version}`
const commitSha = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7)
const repoOwner = process.env.VERCEL_GIT_REPO_OWNER
const repoSlug = process.env.VERCEL_GIT_REPO_SLUG
const commitUrl =
  commitSha && repoOwner && repoSlug
    ? `https://github.com/${repoOwner}/${repoSlug}/commit/${process.env.VERCEL_GIT_COMMIT_SHA}`
    : undefined

const VersionInfo: FC = () => {
  const label = (
    <>
      {appVersion}
      {commitSha && <span className="hidden sm:inline"> · {commitSha}</span>}
    </>
  )

  return commitUrl ? (
    <a
      href={commitUrl}
      target="_blank"
      rel="noopener noreferrer"
      title={`Running ${appVersion} (${commitSha})`}
      className={`text-xs tabular-nums ${linkClasses}`}
    >
      {label}
    </a>
  ) : (
    <span className="text-xs tabular-nums text-muted" title={`Running ${appVersion}`}>
      {label}
    </span>
  )
}

export const Footer: FC = () => {
  return (
    <footer className="fixed bottom-0 left-0 right-0 flex items-center justify-center gap-3 sm:gap-4 px-4 sm:px-6 h-12 bg-surface border-t border-border">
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

      <div className="h-3 w-px bg-border" aria-hidden="true" />

      <VersionInfo />
    </footer>
  )
}
