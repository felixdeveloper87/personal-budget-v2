import { Box, Button, Flex, Text, VStack } from '@chakra-ui/react'
import { useI18n } from '../../i18n'
import type { HouseholdDashboard, HouseholdDebt } from '../../types'

export function PersonalBalances({ household, onViewBalances }: {
  household: HouseholdDashboard
  onViewBalances: () => void
}) {
  const { t, formatCurrency } = useI18n()
  const { currentMemberId, debts } = household
  const mine = [
    ...debts.filter(d => d.fromMemberId === currentMemberId),
    ...debts.filter(d => d.toMemberId === currentMemberId),
  ]
  return (
    <VStack align="stretch" spacing={3}>
      <Flex align="center" justify="space-between" gap={2}>
        <Text as="h2" fontFamily="var(--pb-serif)" fontSize={{ base: 'xl', md: '2xl' }} fontWeight={600}>
          {t('household.balances.title')}
        </Text>
        <Button flexShrink={0} borderRadius="full" fontSize="sm" bg="var(--nu-brand-tint)"
          color="var(--nu-brand)" onClick={onViewBalances}>
          {t('household.balances.view')}
        </Button>
      </Flex>
      {!mine.length && (
        <Text color="var(--pb-ink-soft)" fontSize="sm">
          {t(debts.length ? 'household.balances.mineSettled' : 'household.balances.everyoneSettled')}
        </Text>
      )}
      {mine.map(debt => {
        const pay = debt.fromMemberId === currentMemberId
        return (
          <Box key={pay ? debt.toMemberId : debt.fromMemberId} bg="var(--pb-surface)"
            border="1px solid var(--pb-hair)" borderRadius="18px" p={4}>
            <Flex align="baseline" justify="space-between" gap={2} wrap="wrap" fontWeight={700}>
              <Text overflowWrap="anywhere" color="var(--pb-ink)">
                {pay ? t('household.balances.youOweName', { name: debt.toMemberName })
                  : t('household.balances.owesYou', { name: debt.fromMemberName })}
              </Text>
              <Text color={pay ? 'var(--pb-coral)' : 'var(--pb-income)'} fontSize="xl">
                {formatCurrency(debt.amount)}
              </Text>
            </Flex>
            <DebtEquation debt={debt} currentMemberId={currentMemberId} />
          </Box>
        )
      })}
    </VStack>
  )
}

export function DebtEquation({ debt, currentMemberId }: { debt: HouseholdDebt; currentMemberId: number }) {
  const { t, formatCurrency } = useI18n()
  if (!debt.breakdown?.length) return null
  const terms = debt.breakdown.map(line => {
    const payment = line.kind === 'PAYMENT'
    const from = payment ? line.amount < 0 : line.amount > 0
    const you = (from ? debt.fromMemberId : debt.toMemberId) === currentMemberId
    const name = you ? t('household.common.you') : from ? debt.fromMemberName : debt.toMemberName
    const bill = line.description || t('household.header.shortcut.expense')
    const label = line.kind === 'PREVIOUS' ? t('household.balances.previous')
      : payment ? t('household.balances.paid', { name })
        : you ? t('household.balances.yourShare', { bill }) : t('household.balances.share', { name, bill })
    return { label, value: formatCurrency(Math.abs(line.amount)), sign: line.amount < 0 ? '−' : '+' }
  })
  return (
    <VStack mt={2} align="stretch" spacing={1} fontSize="sm" color="var(--pb-ink-soft)"
      sx={{ fontVariantNumeric: 'tabular-nums' }}>
      {terms.map(({ label, value, sign }, index) => (
        <Flex key={index} justify="space-between" gap={3}>
          <Text overflowWrap="anywhere">{label}</Text>
          <Text flexShrink={0}>{sign} {value}</Text>
        </Flex>
      ))}
      {terms.length > 1 && (
        <Text pt={2} mt={1} borderTop="1px solid var(--pb-hair)" textAlign="right" color="var(--pb-ink)" fontWeight={700}>
          {terms.map(({ sign, value }, index) => index ? ' ' + sign + ' ' + value : value).join('')} = {formatCurrency(debt.amount)}
        </Text>
      )}
    </VStack>
  )
}
