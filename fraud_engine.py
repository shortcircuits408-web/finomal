"""Transparent, illustrative rules for the FINOMAL hackathon prototype."""


def calculate_risk(data: dict) -> dict:
    score = 0
    reasons = []
    signal_breakdown = []

    checks = [
        (bool(data.get("unfamiliar_device")), 20, "Unfamiliar device or session"),
        (bool(data.get("unusual_location")), 15, "Unusual transaction location"),
        (bool(data.get("new_beneficiary")), 15, "New beneficiary"),
        (float(data.get("amount", 0)) > 50000, 15, "Amount exceeds the demo threshold of ₹50,000"),
        (int(data.get("recent_transaction_count", 0)) >= 5, 15, "Five or more recent transactions"),
        (bool(data.get("network_risk")), 20, "Suspicious synthetic account-network connection"),
    ]

    for triggered, points, description in checks:
        if triggered:
            score += points
            reasons.append(description)
            signal_breakdown.append({"signal": description, "points": points})

    score = min(score, 100)
    if score >= 70:
        level = "HIGH"
        recommendation = "Analyst review before authorization"
    elif score >= 30:
        level = "MEDIUM"
        recommendation = "Request additional customer verification"
    else:
        level = "LOW"
        recommendation = "Continue with the bank's normal authorization checks"

    if not reasons:
        reasons.append("No configured demo risk rules were triggered")

    return {
        "risk_score": score,
        "risk_level": level,
        "recommendation": recommendation,
        "reasons": reasons,
        "signal_breakdown": signal_breakdown,
        "disclaimer": "Illustrative synthetic demo score. Not a bank decision or validated fraud probability.",
    }
