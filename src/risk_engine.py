def calculate_risk(persons, helmets, vests, fall_count=0, zone_violations=0):
    """
    Event-based Risk Engine.
    Computes compliance rates and calculates realistic, normalized risk scores (0-100)
    using ratio-based safety metrics rather than raw accumulators. This prevents runaway
    unrealistic scores (e.g. 24680) or violation tallies when run over many frames.
    
    Risk Levels:
    - LOW: 0 - 25
    - MEDIUM: 26 - 54
    - HIGH: 55 - 79
    - CRITICAL: 80 - 100
    """
    # Safeguard inputs
    persons = max(0, int(persons))
    helmets = min(persons, max(0, int(helmets)))
    vests = min(persons, max(0, int(vests)))
    fall_count = max(0, int(fall_count))
    zone_violations = max(0, int(zone_violations))

    # Calculate missing PPE
    missing_helmets = max(0, persons - helmets)
    missing_vests = max(0, persons - vests)

    # Compute compliance rate
    if persons == 0:
        compliance = 100
    else:
        helmet_compliance = helmets / persons
        vest_compliance = vests / persons
        compliance = round(((helmet_compliance + vest_compliance) / 2.0) * 100)

    # Compute risk score (0 to 100)
    # Risk is calculated out of 100, consisting of two main components:
    # 1. PPE non-compliance penalty (up to 40 points)
    #    Calculated as a direct penalty proportional to missing PPE ratio.
    ppe_penalty = 0
    if persons > 0:
        missing_helmet_ratio = missing_helmets / persons
        missing_vest_ratio = missing_vests / persons
        # Weighting: Helmet importance is 25 max points, Vest is 15 max points
        ppe_penalty += missing_helmet_ratio * 25
        ppe_penalty += missing_vest_ratio * 15

    # 2. Critical Event Penalties (up to 60 points)
    #    Restricted Zone intrusions and falls are critical site hazards.
    event_penalty = 0
    if zone_violations > 0:
        # 25 points base penalty for zone violations, scaled slightly for multiple occurrences (max 35)
        event_penalty += min(35, 25 + (zone_violations * 2))
    
    if fall_count > 0:
        # Fall events are immediately high-risk (40 points base penalty, max 50)
        event_penalty += min(50, 40 + (fall_count * 5))

    # Total score calculation: Sum penalties and clip strictly to [0, 100]
    risk_score = min(100, max(0, int(ppe_penalty + event_penalty)))

    # Determine risk level based on the computed score
    if risk_score >= 80:
        risk_level = "CRITICAL"
    elif risk_score >= 55:
        risk_level = "HIGH"
    elif risk_score >= 25:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    # Generate Professional AI Insight observations
    insights = []
    
    if persons > 0:
        if missing_helmets > 0:
            insights.append({"type": "warning", "message": "Worker detected without helmet."})
        if missing_vests > 0:
            insights.append({"type": "warning", "message": "Worker detected without vest."})

    if zone_violations > 0:
        insights.append({"type": "critical", "message": "Restricted zone intrusion detected."})

    if fall_count > 0:
        insights.append({"type": "critical", "message": "Potential fall detected."})

    if risk_level in ["HIGH", "CRITICAL"]:
        insights.append({"type": "critical", "message": "High-risk work environment."})
        insights.append({"type": "critical", "message": "Immediate supervisor intervention recommended."})
    elif persons >= 5:
        insights.append({"type": "info", "message": "High-density work area. Enhanced monitoring recommended."})
    
    if compliance < 70 and persons > 0:
        insights.append({"type": "warning", "message": "Safety compliance level below acceptable standard."})

    if not insights and persons > 0:
        insights.append({"type": "success", "message": "All workers compliant. Site safety standards met."})

    # Limit lists to prevent overflow UI issues
    violations = []
    if missing_helmets > 0:
        violations.append({"type": "Missing Helmet", "count": min(persons, missing_helmets)})
    if missing_vests > 0:
        violations.append({"type": "Missing Vest", "count": min(persons, missing_vests)})
    if fall_count > 0:
        violations.append({"type": "Fall Detected", "count": min(persons, fall_count)})
    if zone_violations > 0:
        violations.append({"type": "Zone Violation", "count": min(persons, zone_violations)})

    return {
        "persons": persons,
        "helmets": helmets,
        "vests": vests,
        "missing_helmets": missing_helmets,
        "missing_vests": missing_vests,
        "fall_count": fall_count,
        "zone_violations": zone_violations,
        "risk_score": risk_score,
        "risk_level": risk_level,
        "compliance": compliance,
        "insights": insights,
        "violations": violations,
        # CamelCase mappings for React API consumer compatibility
        "missingHelmets": missing_helmets,
        "missingVests": missing_vests,
        "riskScore": risk_score,
        "riskLevel": risk_level,
    }