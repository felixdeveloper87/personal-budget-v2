package com.example.budget.household.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record HouseholdPageDTO(
        Dashboard household,
        List<Invitation> pendingInvitations
) {
    public record Dashboard(
            Long id,
            String name,
            String currency,
            Long currentMemberId,
            String currentMemberRole,
            BigDecimal currentUserBalance,
            BigDecimal monthSpend,
            List<MonthSummary> monthSummaries,
            CleaningRotation cleaningRotation,
            List<Member> members,
            List<MemberInvitation> pendingMemberInvitations,
            List<Debt> debts,
            List<Expense> expenses,
            List<Settlement> settlements,
            long unreadNotificationCount,
            List<Notification> notifications
    ) {}

    public record MonthSummary(
            String month,
            BigDecimal spend,
            long expenseCount
    ) {}

    public record Member(
            Long id,
            Long userId,
            String name,
            String email,
            String role,
            BigDecimal totalPaid,
            BigDecimal totalShare,
            BigDecimal balance,
            /** Purchases this member posted as payer (all time, voided ones excluded). */
            int purchaseCount,
            LocalDate lastPurchaseDate,
            /** What this member paid for the household in the current month. */
            BigDecimal monthPaid
    ) {}

    public record MemberInvitation(
            Long id,
            String targetName,
            String targetEmail,
            LocalDateTime createdAt
    ) {}

    public record DebtLine(String kind, String description, BigDecimal amount) {}

    public record Debt(
            Long fromMemberId,
            String fromMemberName,
            Long toMemberId,
            String toMemberName,
            BigDecimal amount,
            List<DebtLine> breakdown
    ) {}

    public record Expense(
            Long id,
            String description,
            String category,
            BigDecimal amount,
            LocalDate expenseDate,
            Long payerMemberId,
            String payerName,
            boolean canEdit,
            List<Share> shares,
            List<Attachment> attachments,
            LocalDateTime createdAt
    ) {}

    public record Share(Long memberId, String memberName, BigDecimal amount) {}

    public record Attachment(
            Long id,
            String originalFilename,
            String contentType,
            long sizeBytes,
            String uploadedByName,
            String status,
            boolean canDelete,
            LocalDateTime createdAt,
            LocalDateTime expiresAt
    ) {}

    public record Settlement(
            Long id,
            Long fromMemberId,
            String fromMemberName,
            Long toMemberId,
            String toMemberName,
            BigDecimal amount,
            LocalDate settlementDate,
            String status,
            boolean canAttach,
            List<Attachment> attachments,
            LocalDateTime createdAt
    ) {}

    public record Notification(
            Long id,
            String type,
            Long actorMemberId,
            String actorName,
            Long referenceId,
            String subject,
            BigDecimal amount,
            BigDecimal recipientAmount,
            LocalDateTime createdAt,
            LocalDateTime readAt
    ) {}

    public record CleaningRotation(
            boolean configured,
            boolean active,
            boolean canManage,
            LocalDate startDate,
            List<Long> participantMemberIds,
            CleaningAssignment currentWeek,
            List<CleaningAssignment> upcomingWeeks
    ) {}

    public record CleaningAssignment(
            Long id,
            LocalDate weekStart,
            LocalDate weekEnd,
            Long assignedMemberId,
            String assignedMemberName,
            String status,
            boolean canComplete,
            LocalDateTime completedAt,
            List<CleaningDuty> duties
    ) {}

    public record CleaningDuty(
            String key,
            String label,
            String schedule,
            boolean completed,
            boolean canToggle,
            LocalDateTime completedAt
    ) {}

    public record Invitation(
            Long id,
            Long householdId,
            String householdName,
            String invitedByName,
            LocalDateTime createdAt
    ) {}
}
