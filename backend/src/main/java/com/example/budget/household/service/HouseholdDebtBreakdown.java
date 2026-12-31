package com.example.budget.household.service;

import com.example.budget.household.dto.HouseholdPageDTO.DebtLine;
import com.example.budget.household.model.HouseholdExpenseShare;
import com.example.budget.household.model.HouseholdSettlement;
import com.example.budget.household.model.HouseholdSettlementStatus;
import com.example.budget.household.service.HouseholdDebtCalculator.DebtPosition;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Explain the authoritative balance from the debtor's perspective. */
final class HouseholdDebtBreakdown {
    private static final int MAX_LINES = 10;
    private record Pair(long low, long high) {
        static Pair of(long a, long b) {
            return new Pair(Math.min(a, b), Math.max(a, b));
        }
    }
    private record Entry(LocalDateTime recorded, Long from, String kind, String description, BigDecimal delta) {}
    private final Map<Pair, List<Entry>> entries = new HashMap<>();

    HouseholdDebtBreakdown(List<HouseholdExpenseShare> shares, List<HouseholdSettlement> settlements) {
        for (var share : shares) {
            var expense = share.getExpense();
            Long from = share.getMember().getId();
            Long to = expense.getPayer().getId();
            if (!from.equals(to) && share.getAmount().signum() != 0) {
                entries.computeIfAbsent(Pair.of(from, to), key -> new ArrayList<>())
                        .add(new Entry(expense.getCreatedAt(), from, "SHARE",
                                expense.getDescription(), share.getAmount()));
            }
        }
        for (var payment : settlements) {
            if (payment.getStatus() != HouseholdSettlementStatus.CONFIRMED) continue;
            Long from = payment.getFromMember().getId();
            Long to = payment.getToMember().getId();
            entries.computeIfAbsent(Pair.of(from, to), key -> new ArrayList<>())
                    .add(new Entry(payment.getConfirmedAt() != null ? payment.getConfirmedAt() : payment.getCreatedAt(),
                            from, "PAYMENT", null, payment.getAmount().negate()));
        }
    }

    List<DebtLine> linesFor(DebtPosition debt) {
        var history = entries.get(Pair.of(debt.fromId(), debt.toId()));
        history.sort(Comparator.comparing(Entry::recorded, Comparator.nullsLast(Comparator.reverseOrder())));
        BigDecimal remaining = debt.amount();
        List<DebtLine> lines = new ArrayList<>();
        // Walk back to the last zero balance. Bound the dashboard payload for long histories.
        for (Entry entry : history) {
            BigDecimal delta = entry.from().equals(debt.fromId()) ? entry.delta() : entry.delta().negate();
            lines.add(new DebtLine(entry.kind(), entry.description(), delta));
            remaining = remaining.subtract(delta);
            if (remaining.signum() == 0 || lines.size() == MAX_LINES) break;
        }
        if (remaining.signum() != 0) lines.add(new DebtLine("PREVIOUS", null, remaining));
        lines.sort(Comparator.comparingInt(line -> -line.amount().signum()));
        return lines;
    }
}
