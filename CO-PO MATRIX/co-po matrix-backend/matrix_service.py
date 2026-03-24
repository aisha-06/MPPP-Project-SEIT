def correlation(score):

    if score > 0.7:
        return 3
    elif score > 0.4:
        return 2
    elif score > 0.2:
        return 1
    else:
        return 0


def explanation(level):

    if level == 3:
        return "Strong mapping"
    elif level == 2:
        return "Moderate mapping"
    elif level == 1:
        return "Low mapping"
    else:
        return "No relation"