import { useState } from 'react'
import { Box, Button, Flex, Grid, HStack, Icon, IconButton, Text } from '@chakra-ui/react'
import { ArrowDownLeft, ArrowUpRight } from '@phosphor-icons/react'
import { Bell, Broom, ChevronLeft, ChevronRight, Gear, Plus, TrendingDown, TrendingUp, Users } from '../../components/ui/icons'
import type { HouseholdDashboard } from '../../types'
import { useI18n } from '../../i18n'
import NuHero, { NuHeroGlow } from '../dashboard/components/NuHero'

interface HouseholdHeaderProps {
  household: HouseholdDashboard
  onAddExpense: () => void
  onManage: () => void
  onMembersOverview: () => void
  onNotifications: () => void
  onOpenCleaning: () => void
}

const monthKey = (date: Date) => date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0')

export default function HouseholdHeader({ household, onAddExpense, onManage, onMembersOverview, onNotifications, onOpenCleaning }: HouseholdHeaderProps) {
  const { formatNumber, t } = useI18n()
  const outgoing = household.debts.reduce((sum, debt) =>
    sum + (debt.fromMemberId === household.currentMemberId ? Math.round(debt.amount * 100) : 0), 0) / 100
  const incoming = household.debts.reduce((sum, debt) =>
    sum + (debt.toMemberId === household.currentMemberId ? Math.round(debt.amount * 100) : 0), 0) / 100
  const memberLabel = t(household.members.length === 1 ? 'household.header.activeMembers.one' : 'household.header.activeMembers.other', { count: formatNumber(household.members.length) })
  const unread = household.unreadNotificationCount
  const glass = {
    h: '40px', minW: '40px', borderRadius: 'full', color: 'white',
    bg: 'whiteAlpha.200', _hover: { bg: 'whiteAlpha.300' },
  }
  return (
    <NuHero
      compact
      decoration={<><NuHeroGlow /><HouseLineArt subtle /></>}
      title={(
        <Text as="h1" title={household.name} noOfLines={1} fontSize={{ base: 'xl', md: '2xl' }} fontWeight={700} letterSpacing="-0.02em">
          {household.name}
        </Text>
      )}
      action={(
        <HStack spacing={2}>
          <Button {...glass} px={3} fontSize="sm" aria-label={memberLabel} title={memberLabel}
            leftIcon={<Icon as={Users} boxSize={4} />} onClick={onMembersOverview}>
            {formatNumber(household.members.length)}
          </Button>
          <Box position="relative">
            <IconButton {...glass} aria-label={unread ? t('household.header.unread', { count: formatNumber(unread) }) : t('household.header.shortcut.alerts')}
              title={t('household.header.shortcut.alerts')} icon={<Icon as={Bell} boxSize={5} />} onClick={onNotifications} />
            {unread > 0 && (
              <Text position="absolute" top="-4px" right="-4px" bg="#c53232" border="1px solid white"
                borderRadius="full" minW="18px" px={1} fontSize="10px" textAlign="center" fontWeight={700} pointerEvents="none">
                {unread > 99 ? '99+' : formatNumber(unread)}
              </Text>
            )}
          </Box>
          {household.currentMemberRole === 'OWNER' && (
            <IconButton {...glass} aria-label={t('household.header.manageAria', { name: household.name })}
              title={t('household.header.shortcut.settings')} icon={<Icon as={Gear} boxSize={5} />} onClick={onManage} />
          )}
        </HStack>
      )}
    >
      <Grid mt={{ base: 4, md: 6 }} mb={1} gap={{ base: 4, md: 6 }}
        templateColumns={{ base: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(275px, 34%)' }}
        templateAreas={{ base: '"balances" "month" "actions"', md: '"balances month" "actions month"' }}>
        <Grid gridArea="balances" templateColumns="repeat(2, minmax(0, 1fr))" maxW="620px">
          {[
            { value: outgoing, label: t('household.header.outgoing'), icon: ArrowUpRight, color: '#ffd1c5' },
            { value: incoming, label: t('household.header.incoming'), icon: ArrowDownLeft, color: '#a7f8d5' },
          ].map(({ value, label, icon, color }, index) => (
            <Box key={label} minW={0} borderLeft={index ? '1px solid rgba(255,255,255,.28)' : undefined}
              pl={index ? { base: 4, md: 6 } : 0} pr={index ? 0 : 2}>
              <Flex align="center" gap={1.5} fontSize="sm" fontWeight={600}>
                <Icon as={icon} weight="bold" color={color} boxSize={4} />
                {label}
              </Flex>
              <Text mt={1} lineHeight="1.2" fontWeight={750} letterSpacing="-.035em" overflowWrap="anywhere"
                fontSize={value >= 10000 ? { base: 'lg', lg: '3xl' } : { base: 'clamp(20px, 6.5vw, 28px)', lg: '4xl' }}
                sx={{ fontVariantNumeric: 'tabular-nums' }}>
                {formatNumber(value, { style: 'currency', currency: household.currency })}
              </Text>
            </Box>
          ))}
        </Grid>
        <MonthSpend household={household} />
        <Flex gridArea="actions" gap={2.5} wrap="wrap">
          <Button h="44px" flex={{ base: 1, md: 'none' }} borderRadius="full" bg="white" color="var(--accent-deep)"
            fontSize="sm" px={{ base: 3, md: 5 }} leftIcon={<Icon as={Plus} weight="bold" />} onClick={onAddExpense}>
            {t('household.header.addExpense')}
          </Button>
          <Button {...glass} h="44px" fontSize="sm" px={{ base: 3, md: 5 }} leftIcon={<Icon as={Broom} />}
            onClick={onOpenCleaning}>{t('household.header.cleaning')}</Button>
        </Flex>
      </Grid>
    </NuHero>
  )
}

function MonthSpend({ household }: { household: HouseholdDashboard }) {
  const { formatDate, formatNumber, t } = useI18n()
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const currentMonthKey = monthKey(new Date())
  const selectedMonthKey = monthKey(selectedMonth)
  const previousMonth = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() - 1, 1)
  const spending = household.monthSummaries?.find((item) => item.month === selectedMonthKey)?.spend
    ?? (selectedMonthKey === currentMonthKey ? household.monthSpend : 0)
  const previousSpending = household.monthSummaries?.find((item) => item.month === monthKey(previousMonth))?.spend ?? 0
  const change = previousSpending === 0
    ? spending === 0 ? 0 : null
    : Math.round((spending - previousSpending) * 100) / previousSpending
  const magnitude = Math.abs(change ?? 0)
  const changeLabel = change === null ? '—'
    : (change > 0 ? '+' : change < 0 ? '−' : '')
      + (magnitude > 0 && magnitude < 0.1 ? '<' + formatNumber(0.1) : formatNumber(magnitude, { maximumFractionDigits: 1 })) + '%'
  const money = (value: number) => formatNumber(value, { style: 'currency', currency: household.currency || 'GBP' })
  const comparisonLabel = change === null
    ? t('household.header.noPreviousSpending')
    : t('household.header.changeAria', { change: changeLabel, month: formatDate(previousMonth, { month: 'long', year: 'numeric' }) })

  function navigateMonth(offset: number) {
    const candidate = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + offset, 1)
    if (monthKey(candidate) <= currentMonthKey) setSelectedMonth(candidate)
  }

  const step = {
    minW: '34px', h: '34px', borderRadius: 'full', variant: 'ghost', color: 'white',
    _hover: { bg: 'whiteAlpha.200' },
  }
  return (
    <Flex gridArea="month" direction="column" justify="center" px={{ base: 3, md: 5 }} py={{ base: 2, md: 3 }}
      borderRadius="18px" border="1px solid rgba(255,255,255,.22)" bg="blackAlpha.200">
      <Flex justify="space-between" align="center" wrap="wrap" gap={1}>
        <Text fontSize="sm" fontWeight={600}>{t('household.header.spentTitle')}</Text>
        <HStack spacing={0} mr={-2}>
          <IconButton {...step} aria-label={t('period.previous')} icon={<ChevronLeft />} onClick={() => navigateMonth(-1)} />
          <Text fontSize="xs" fontWeight={600} _firstLetter={{ textTransform: 'uppercase' }} textAlign="center">
            {formatDate(selectedMonth, { month: 'short', year: 'numeric' })}
          </Text>
          <IconButton {...step} aria-label={t('period.next')} icon={<ChevronRight />} onClick={() => navigateMonth(1)}
            isDisabled={selectedMonthKey >= currentMonthKey} />
        </HStack>
      </Flex>
      <Flex align={{ base: 'center', md: 'flex-start' }} justify="space-between" direction={{ base: 'row', md: 'column' }}
        gap={1.5} wrap="wrap" aria-live="polite" aria-atomic="true">
        <Text fontWeight={700} fontSize={{ base: 'lg', md: '2xl' }} letterSpacing="-.02em">{money(spending)}</Text>
        <Flex gap={1} align="center" fontSize="xs" color="whiteAlpha.900" aria-label={comparisonLabel} title={comparisonLabel}>
          {change !== null && change !== 0 && <Icon as={change > 0 ? TrendingUp : TrendingDown} boxSize={4} />}
          {change === null ? comparisonLabel : changeLabel + ' ' + t('household.header.vsPreviousMonth')}
        </Flex>
      </Flex>
    </Flex>
  )
}

/** Faint white line drawing of a little street of houses, anchored bottom-right of the purple header. */
export function HouseLineArt({ subtle = false }: { subtle?: boolean }) {
  return (
    <Box aria-hidden="true" position="absolute" right={0} bottom={0} w={{ base: '78%', md: '52%' }} maxW="680px" h="100%" pointerEvents="none" zIndex={-1}
      opacity={subtle ? 0.35 : 1}>
      <svg width="100%" height="100%" viewBox="0 0 600 260" preserveAspectRatio="xMaxYMax meet" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
        {/* soft glow behind the main house */}
        <defs>
          <radialGradient id="hhGlow" cx="62%" cy="58%" r="45%">
            <stop offset="0" stopColor="var(--accent-200)" stopOpacity="0.22" />
            <stop offset="1" stopColor="var(--accent-200)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="600" height="260" fill="url(#hhGlow)" stroke="none" />

        {/* small house, left */}
        <g strokeOpacity="0.14" strokeWidth="2">
          <path d="M150 236V178l46-36 46 36v58" />
          <path d="M140 186l56-44 56 44" />
          <rect x="182" y="200" width="28" height="36" rx="2" />
          <rect x="160" y="184" width="16" height="14" rx="1" />
        </g>

        {/* main house, centre */}
        <g strokeOpacity="0.24" strokeWidth="2.4">
          <path d="M290 236V150l84-66 84 66v86" />
          <path d="M272 162l102-80 102 80" />
          <path d="M424 112V70h22v59" />
          <rect x="350" y="180" width="48" height="56" rx="3" />
          <circle cx="388" cy="210" r="2.4" fill="#fff" fillOpacity="0.3" stroke="none" />
          <rect x="308" y="164" width="30" height="28" rx="2" />
          <path d="M323 164v28M308 178h30" />
          <rect x="410" y="164" width="30" height="28" rx="2" />
          <path d="M425 164v28M410 178h30" />
          <path d="M360 128h28v22h-28z" />
        </g>
        {/* chimney smoke */}
        <g strokeOpacity="0.16" strokeWidth="2">
          <path d="M435 60c-10-8 8-14-2-24" />
          <path d="M447 50c-8-7 7-12-1-20" />
        </g>

        {/* tall house, right */}
        <g strokeOpacity="0.12" strokeWidth="2">
          <path d="M498 236V132l42-30 42 30v104" />
          <path d="M490 138l50-36 50 36" />
          <rect x="520" y="150" width="18" height="18" rx="1" />
          <rect x="548" y="150" width="18" height="18" rx="1" />
          <rect x="530" y="200" width="22" height="36" rx="2" />
        </g>

        {/* ground line + little tree */}
        <path d="M110 237h490" strokeOpacity="0.18" strokeWidth="2" />
        <g strokeOpacity="0.14" strokeWidth="2">
          <circle cx="262" cy="196" r="16" />
          <path d="M262 212v24" />
        </g>
        {/* stars */}
        <g fill="#fff" stroke="none">
          <circle cx="236" cy="70" r="2" fillOpacity="0.3" />
          <circle cx="520" cy="58" r="1.6" fillOpacity="0.25" />
          <circle cx="300" cy="40" r="1.4" fillOpacity="0.2" />
        </g>
      </svg>
    </Box>
  )
}
