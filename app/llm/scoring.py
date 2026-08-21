def calculate_weighted_score(
    criteria: list[dict],
    evaluations: list[dict],
) -> int:

    criteria_map = {
        criterion["name"]: criterion
        for criterion in criteria
    }

    total_score = 0.0

    for evaluation in evaluations:

        criterion = criteria_map.get(
            evaluation["criterion"]
        )

        if not criterion:
            raise ValueError(
                f"Unknown criterion: {evaluation['criterion']}"
            )

        score = evaluation["score"]
        max_score = criterion["max_score"]
        weight = criterion["weight"]

        if score < 0 or score > max_score:
            raise ValueError(
                f"Invalid score for {evaluation['criterion']}"
            )

        weighted_score = (
            score / max_score
        ) * weight

        total_score += weighted_score

    return round(total_score)