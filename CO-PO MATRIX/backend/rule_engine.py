def map_score(similarity):
    if similarity >= 0.6:
        return 3
    elif similarity >= 0.4:
        return 2
    elif similarity >= 0.2:
        return 1
    else:
        return 0