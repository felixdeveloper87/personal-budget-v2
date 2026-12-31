import type { ReactNode } from 'react'
import { Box, Button, Flex, Icon, IconButton, Text, VStack } from '@chakra-ui/react'
import { ReceiptText } from '../../../components/ui/icons'
import { useI18n } from '../../../i18n'
import type { HouseholdAttachment } from '../../../types'

interface ActivityProps {
  id: string
  title: string
  action: string
  actionLabel: string
  onView: () => void
  emptyTitle: string
  emptyDescription: string
  children: ReactNode[]
}

export function RecentActivity({ id, title, action, actionLabel, onView, emptyTitle, emptyDescription, children }: ActivityProps) {
  return (
    <Flex as="section" direction="column" id={id} scrollMarginTop="90px" minW={0}>
      <Flex align="center" justify="space-between" gap={2} mb={3} minH="40px">
        <Text as="h2" fontSize={{ base: 'lg', lg: 'xl' }} letterSpacing="-.02em" fontWeight={700} lineHeight={1.15}>
          {title}
        </Text>
        {children.length > 0 && (
          <Button h="40px" px={3} borderRadius="full" flexShrink={0} bg="var(--nu-brand-tint)"
            color="var(--nu-brand)" fontSize="sm" fontWeight={600} aria-label={actionLabel} onClick={onView}
            _hover={{ bg: 'var(--accent-border)' }}>
            {action}
          </Button>
        )}
      </Flex>
      <VStack flex={1} align="stretch" spacing={0} bg="var(--pb-surface)" borderRadius="18px" px={{ base: 3, lg: 4 }}
        divider={<Box h="1px" bg="var(--pb-hair-2)" />}>
        {children.length ? children : (
          <Box my="auto" p={4} textAlign="center">
            <Text fontSize="sm" fontWeight={700}>{emptyTitle}</Text>
            <Text mt={1.5} fontSize="sm" color="var(--pb-ink-soft)">{emptyDescription}</Text>
          </Box>
        )}
      </VStack>
    </Flex>
  )
}

interface ActivityRowProps {
  icon: ReactNode
  title: string
  detail: string
  date: string
  amount: number
  voided?: boolean
  attachments: HouseholdAttachment[]
  proofLabel: string
  onOpen: () => void
}

export function ActivityRow({ icon, title, detail, date, amount, voided, attachments, proofLabel, onOpen }: ActivityRowProps) {
  const { formatCurrency, formatDate } = useI18n()
  return (
    <Flex align="center" gap={2} py={3}>
      {icon}
      <Box flex={1} minW={0}>
        <Text title={title} fontSize="sm" fontWeight={600} noOfLines={2} overflowWrap="anywhere">{title}</Text>
        <Text mt={0.5} title={detail} fontSize="xs" color="var(--pb-ink-soft)" noOfLines={1}>{detail}</Text>
      </Box>
      {attachments.some(item => item.status === 'AVAILABLE') && (
        <IconButton aria-label={proofLabel} title={proofLabel} icon={<Icon as={ReceiptText} boxSize={4} weight="fill" />}
          size="sm" boxSize="36px" borderRadius="full" variant="ghost" color="var(--accent)"
          _hover={{ bg: 'var(--accent-tint)', color: 'var(--accent)' }} onClick={onOpen} />
      )}
      <Box textAlign="right" flexShrink={0}>
        <Text fontSize="sm" fontWeight={700} color={voided ? 'var(--pb-ink-soft)' : 'var(--pb-ink)'}
          textDecoration={voided ? 'line-through' : undefined} sx={{ fontVariantNumeric: 'tabular-nums' }}>
          {formatCurrency(amount)}
        </Text>
        <Text mt={0.5} fontSize="xs" color="var(--pb-ink-soft)">
          {formatDate(date, { day: 'numeric', month: 'short' })}
        </Text>
      </Box>
    </Flex>
  )
}
