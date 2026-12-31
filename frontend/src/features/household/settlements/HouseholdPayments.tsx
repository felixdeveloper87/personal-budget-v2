import { Flex } from '@chakra-ui/react'
import { ActivityRow, RecentActivity } from '../components/RecentActivity'
import { ArrowsLeftRight } from '@phosphor-icons/react'
import { useI18n } from '../../../i18n'
import type { HouseholdDashboard, HouseholdSettlementStatus } from '../../../types'

/** Icon circle colours per status. */
export const settlementStatusColors: Record<HouseholdSettlementStatus, { background: string; color: string }> = {
  CONFIRMED: { background: 'var(--pb-tint-income)', color: 'var(--pb-income)' },
  PENDING: { background: '#FBF1DC', color: '#8A5A00' },
  REJECTED: { background: 'var(--pb-tint-coral)', color: 'var(--pb-coral)' },
  CANCELLED: { background: 'var(--pb-surface-3)', color: 'var(--pb-ink-soft)' },
}

/** Rejected / cancelled transfers never moved money. */
export const settlementVoided = (status: HouseholdSettlementStatus) => status === 'REJECTED' || status === 'CANCELLED'

/** Status-coloured transfer icon, same size as the expense category icons. */
export function SettlementIcon({ status, size = 28 }: { status: HouseholdSettlementStatus; size?: number }) {
  const { t } = useI18n()
  const palette = settlementStatusColors[status]
  const label = t(`household.status.${status}`, undefined, status)
  return (
    <Flex
      w={`${size}px`} h={`${size}px`} flexShrink={0} align="center" justify="center" borderRadius="full"
      bg={palette.background} color={palette.color} title={label}
    >
      <ArrowsLeftRight size={Math.round(size * 0.52)} weight="bold" aria-hidden="true" />
    </Flex>
  )
}

export function HouseholdPayments({
  household,
  onViewPayments,
  onOpenAttachments,
}: {
  household: HouseholdDashboard
  onOpenAttachments: (id: number) => void
  onViewPayments: () => void
}) {
  const { t } = useI18n()
  const recentPayments = [...household.settlements]
    .sort((a, b) => b.settlementDate.localeCompare(a.settlementDate) || b.id - a.id)
    .slice(0, 5)

  return (
    <RecentActivity id="household-payments" title={t('household.settlements.recentTitle')}
      action={t('household.settlements.viewAll')} actionLabel={t('household.settlements.openAria')} onView={onViewPayments}
      emptyTitle={t('household.settlements.emptyTitle')} emptyDescription={t('household.settlements.emptyDescription')}>
      {recentPayments.map(payment => (
        <ActivityRow key={payment.id} icon={<SettlementIcon status={payment.status} size={34} />}
          title={`${payment.fromMemberName} → ${payment.toMemberName}`}
          detail={t(`household.status.${payment.status}`, undefined, payment.status)}
          date={payment.settlementDate} amount={payment.amount} voided={settlementVoided(payment.status)}
          attachments={payment.attachments} onOpen={() => onOpenAttachments(payment.id)}
          proofLabel={t('household.settlements.proofAria', { name: payment.fromMemberName })} />
      ))}
    </RecentActivity>
  )
}
