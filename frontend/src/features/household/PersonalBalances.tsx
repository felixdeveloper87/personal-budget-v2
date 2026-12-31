import { useState } from 'react'
import { Box, Button, Flex, Grid, Icon, Text, VStack } from '@chakra-ui/react'
import { ArrowDownLeft, ArrowUpRight, CheckCircle, CaretRight } from '@phosphor-icons/react'
import { useI18n } from '../../i18n'
import type { HouseholdDashboard, HouseholdDebt } from '../../types'

export function PersonalBalances({ household, onViewBalances, onRecord }: {
  household: HouseholdDashboard
  onViewBalances: () => void
  onRecord: (memberId: number) => void
}) {
  const { t, formatCurrency } = useI18n()
  const { currentMemberId, debts } = household
  const mine = [
    ...debts.filter(d => d.fromMemberId === currentMemberId),
    ...debts.filter(d => d.toMemberId === currentMemberId),
  ]
  return (
    <Box as="section">
      <Flex align="center" justify="space-between" gap={2} mb={3} wrap="wrap">
        <Text as="h2" fontSize={{ base: 'xl', md: '2xl' }} fontWeight={700} letterSpacing="-.025em">
          {t('household.balances.personal')}
        </Text>
        <Button borderRadius="full" fontSize="sm" bg="var(--nu-brand-tint)" color="var(--nu-brand)"
          _hover={{ bg: 'var(--accent-border)' }} onClick={onViewBalances} rightIcon={<CaretRight weight="bold" />}>
          {t('household.balances.all')}
        </Button>
      </Flex>
      {!mine.length && (
        <Flex align="center" gap={3} bg="var(--pb-tint-income)" borderRadius="18px" p={4}>
          <Icon as={CheckCircle} color="var(--pb-income)" boxSize={6} weight="fill" />
          <Text fontWeight={600} fontSize="sm">
            {t(debts.length ? 'household.balances.mineSettled' : 'household.balances.everyoneSettled')}
          </Text>
        </Flex>
      )}
      <Grid gap={{ base: 3, md: 5 }} templateColumns={{ base: 'minmax(0,1fr)', md: 'repeat(2,minmax(0,1fr))' }}>
        {mine.map((debt, index) => {
          const pay = debt.fromMemberId === currentMemberId
          const color = pay ? 'var(--pb-coral)' : 'var(--pb-income)'
          const fullRow = index % 2 === 0 && index === mine.length - 1
          const split = fullRow && !!debt.breakdown?.length
          return (
            <Grid key={pay ? debt.toMemberId : debt.fromMemberId} as="article" minW={0}
              gridColumn={fullRow ? '1 / -1' : undefined}
              templateColumns={split ? { md: 'repeat(2, minmax(0, 1fr))' } : undefined}
              templateRows={split ? { base: 'auto 1fr auto', md: '1fr auto' } : 'auto 1fr auto'}
              columnGap={6}
              border="1px solid var(--pb-hair-2)" borderRadius="18px" p={{ base: 4, md: 5 }}>
              <Flex align="center" gap={2.5} wrap="wrap">
                <Flex boxSize="34px" align="center" justify="center" borderRadius="full" color={color}
                  bg={pay ? 'var(--pb-tint-coral)' : 'var(--pb-tint-income)'}>
                  <Icon as={pay ? ArrowUpRight : ArrowDownLeft} boxSize={5} weight="bold" />
                </Flex>
                <Text as="h3" flex="1 1 90px" fontSize="md" fontWeight={700} overflowWrap="anywhere">
                  {pay ? t('household.balances.youOweName', { name: debt.toMemberName })
                    : t('household.balances.owesYou', { name: debt.fromMemberName })}
                </Text>
                <Text ml="auto" color={color} fontSize="xl" fontWeight={750} letterSpacing="-.025em">
                  {formatCurrency(debt.amount)}
                </Text>
              </Flex>
              <Box gridArea={split ? { md: '1 / 2 / 3 / 3' } : undefined}
                alignSelf={split ? 'center' : 'start'} mt={split ? { base: 3, md: 0 } : 3}>
                <DebtEquation debt={debt} currentMemberId={currentMemberId} compact />
              </Box>
              <Flex mt={3} pt={3} borderTop="1px solid var(--pb-hair)" align="center" minH="48px">
                {pay ? (
                  <Button size="sm" h="36px" px={4} borderRadius="full" color="white" bg="var(--nu-brand)"
                    _hover={{ bg: 'var(--nu-brand-deep)' }} rightIcon={<CaretRight weight="bold" />}
                    aria-label={t('household.balances.registerTo', { name: debt.toMemberName })}
                    onClick={() => onRecord(debt.toMemberId)}>
                    {t('household.balances.register')}
                  </Button>
                ) : (
                  <Text color="var(--pb-ink-soft)" fontSize="sm">{t('household.balances.receiveHint')}</Text>
                )}
              </Flex>
            </Grid>
          )
        })}
      </Grid>
    </Box>
  )
}

export function DebtEquation({ debt, currentMemberId, compact }: {
  debt: HouseholdDebt
  currentMemberId: number
  compact?: boolean
}) {
  const { t, formatCurrency, formatNumber } = useI18n()
  const [expanded, setExpanded] = useState(false)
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
  const collapsible = compact && terms.length > 3
  const visibleTerms = collapsible && !expanded ? terms.slice(0, 2) : terms
  return (
    <VStack mt={compact ? 0 : 3} align="stretch" spacing={1.5} fontSize="sm" color="var(--pb-ink-soft)"
      sx={{ fontVariantNumeric: 'tabular-nums' }}>
      {visibleTerms.map(({ label, value, sign }, index) => (
        <Flex key={index} justify="space-between" gap={3}>
          <Text overflowWrap="anywhere">{label}</Text>
          <Text flexShrink={0} color="var(--pb-ink)" fontWeight={500}>{sign} {value}</Text>
        </Flex>
      ))}
      {collapsible && (
        <Button alignSelf="start" size="sm" variant="link" minH="32px" color="var(--nu-brand)"
          aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? t('household.balances.less') : t('household.balances.more', { count: formatNumber(terms.length) })}
        </Button>
      )}
      {terms.length > 1 && visibleTerms.length === terms.length && (
        <Text mt={1} py={2} px={3} borderRadius="10px" bg="var(--pb-surface)" textAlign="right"
          color="var(--pb-ink)" fontWeight={600} overflowWrap="anywhere">
          {terms.map(({ sign, value }, index) => index ? ' ' + sign + ' ' + value : value).join('')} = {formatCurrency(debt.amount)}
        </Text>
      )}
    </VStack>
  )
}
