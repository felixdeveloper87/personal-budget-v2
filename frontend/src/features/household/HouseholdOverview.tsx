import { Flex } from '@chakra-ui/react'
import { ActivityRow, RecentActivity } from './components/RecentActivity'
import { useI18n } from '../../i18n'
import type { HouseholdDashboard } from '../../types'
import { getHouseholdCategoryConfig } from './expenses/expenseConfig'

export function HouseholdOverview({
  household,
  onViewExpenses,
  onOpenAttachments,
}: {
  household: HouseholdDashboard
  onOpenAttachments: (id: number) => void
  onViewExpenses: () => void
}) {
  const { t } = useI18n()
  const recentExpenses = [...household.expenses]
    .sort((a, b) => b.expenseDate.localeCompare(a.expenseDate) || b.id - a.id)
    .slice(0, 5)

  return (
    <RecentActivity id="household-expenses" title={t('household.expenses.title')}
      action={t('household.activity.viewAll')} actionLabel={t('household.activity.viewAllAria')} onView={onViewExpenses}
      emptyTitle={t('household.expenses.emptyTitle')} emptyDescription={t('household.expenses.emptyDescription')}>
      {recentExpenses.map(expense => {
        const { icon: CategoryIcon, bg, color } = getHouseholdCategoryConfig(expense.category)
        const title = expense.description || t(`household.category.${expense.category}`, undefined, expense.category)
        return (
          <ActivityRow key={expense.id} title={title} detail={t('household.expenses.paidBy', { name: expense.payerName })}
            date={expense.expenseDate} amount={expense.amount} attachments={expense.attachments}
            proofLabel={t('household.expenses.proofAria', { description: title })} onOpen={() => onOpenAttachments(expense.id)}
            icon={(
              <Flex boxSize="34px" flexShrink={0} align="center" justify="center" borderRadius="full" bg={bg} color={color}>
                <CategoryIcon size={18} weight="duotone" aria-hidden="true" />
              </Flex>
            )} />
        )
      })}
    </RecentActivity>
  )
}
