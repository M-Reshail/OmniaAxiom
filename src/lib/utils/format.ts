/**
 * Financial and display formatting utilities for OmniAxiom.
 */

/**
 * Format currency to PKR with clean Pakistani Lac / Crore breakdown and zero-trimmed decimals.
 * Examples:
 *   45000000 -> "PKR 45,000,000 (4.5 Cr)"
 *   40000000 -> "PKR 40,000,000 (4 Cr)"
 *   3500000  -> "PKR 3,500,000 (35 Lac)"
 *   3550000  -> "PKR 3,550,000 (35.5 Lac)"
 *   100000   -> "PKR 100,000 (1 Lac)"
 *   99999    -> "PKR 99,999"
 *   12345678 -> "PKR 12,345,678 (1.23 Cr)"
 *   0        -> "PKR 0"
 *   null     -> "N/A"
 */
export function formatPKR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return "N/A";
  }

  if (amount === 0) {
    return "PKR 0";
  }

  const formattedNum = new Intl.NumberFormat("en-PK").format(amount);

  // 1 Crore = 10,000,000 (10 Million)
  if (amount >= 10_000_000) {
    const rawCr = amount / 10_000_000;
    const crValue = parseFloat(rawCr.toFixed(2)).toString();
    return `PKR ${formattedNum} (${crValue} Cr)`;
  }

  // 1 Lac = 100,000
  if (amount >= 100_000) {
    const rawLac = amount / 100_000;
    const lacValue = parseFloat(rawLac.toFixed(2)).toString();
    return `PKR ${formattedNum} (${lacValue} Lac)`;
  }

  return `PKR ${formattedNum}`;
}

/**
 * Format ISO date string into human-readable format
 */
export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "N/A";
  try {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(date);
  } catch {
    return dateStr;
  }
}

/**
 * Relative time helper (e.g. "Just now", "5m ago", "Yesterday")
 */
export function formatRelativeTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "";
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffSec < 60) return "Just now";
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    if (diffSec < 172800) return "Yesterday";
    return `${Math.floor(diffSec / 86400)}d ago`;
  } catch {
    return "";
  }
}

/**
 * Shorten UUID to 8 characters for clean display
 */
export function shortId(uuid: string | null | undefined): string {
  if (!uuid) return "";
  return uuid.slice(0, 8);
}

