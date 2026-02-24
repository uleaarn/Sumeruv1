import { ScreenContainer } from '@/components/ui/ScreenContainer'
import { SacredHeading, Label, Body, SacredDivider } from '@/components/ui/Typography'
import Link from 'next/link'

export const metadata = {
  title: 'Sumeru — About',
}

export default function AboutPage() {
  return (
    <ScreenContainer>
      <div className="space-y-10 animate-fade-in">
        <div className="space-y-1">
          <Label>About</Label>
          <SacredHeading>Sumeru</SacredHeading>
        </div>

        <SacredDivider />

        <div className="space-y-6">
          <Body>
            Sumeru is a sacred practice operating system — built to protect the integrity of a vow
            (Sankalpa) without interfering with it.
          </Body>

          <Body>
            It counts. It remembers. It does not judge, reward, or teach.
          </Body>

          <Body>
            No streaks. No badges. No reminders. No internet required.
            Your practice belongs to you alone.
          </Body>

          <Body>
            The continuity record is immutable. What was offered cannot be taken back.
            What was missed can only be acknowledged.
          </Body>
        </div>

        <SacredDivider />

        <div className="space-y-4">
          <Label>The Sankalpa</Label>
          <Body>
            A sankalpa is a sacred vow — a resolve made with full awareness.
            One vow at a time. Honored through repetition, not perfection.
          </Body>
        </div>

        <SacredDivider />

        <Link
          href="/"
          className="block font-inter text-xs text-stone hover:text-bone transition-colors tracking-widest uppercase"
        >
          ← Return
        </Link>
      </div>
    </ScreenContainer>
  )
}
