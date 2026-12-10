/** Invitation presentation settings — not Event facts. */
export type InvitationAccent = 'bronze' | 'wine' | 'stone' | 'forest'

export interface InvitationConfig {
  /** Optional welcome/intro line shown under the headline. */
  intro?: string | null
  accent?: InvitationAccent
  showDate?: boolean
  showVenue?: boolean
}

export const INVITATION_ACCENTS: InvitationAccent[] = ['bronze', 'wine', 'stone', 'forest']

export const DEFAULT_INVITATION_CONFIG: Required<
  Pick<InvitationConfig, 'accent' | 'showDate' | 'showVenue'>
> & { intro: string | null } = {
  intro: null,
  accent: 'bronze',
  showDate: true,
  showVenue: true,
}
