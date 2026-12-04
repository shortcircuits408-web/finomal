"""Synthetic account-network used only for the FINOMAL hackathon demo."""
import networkx as nx

GRAPH = nx.DiGraph()
GRAPH.add_edges_from([
    ("ACC1001", "ACC2001"),
    ("ACC4001", "ACC2001"),
    ("ACC5001", "ACC2001"),
    ("ACC2001", "ACC3001"),
    ("ACC6001", "ACC7001"),
    ("ACC8001", "ACC9001"),
])

# These are synthetic demo labels, not real-world accusations.
FLAGGED_ACCOUNTS = {"ACC2001", "ACC3001"}


def inspect_receiver(receiver_id: str) -> dict:
    """Return whether a receiver has a demo link to a flagged account."""
    predecessors = list(GRAPH.predecessors(receiver_id)) if receiver_id in GRAPH else []
    successors = list(GRAPH.successors(receiver_id)) if receiver_id in GRAPH else []
    direct_flag = receiver_id in FLAGGED_ACCOUNTS
    linked_flagged = [account for account in predecessors + successors if account in FLAGGED_ACCOUNTS]
    is_suspicious = direct_flag or bool(linked_flagged)

    reasons = []
    if direct_flag:
        reasons.append("Receiver is marked in the synthetic demo watchlist")
    if linked_flagged and not direct_flag:
        reasons.append("Receiver is connected to a synthetic demo watchlist account")

    return {
        "network_risk": is_suspicious,
        "network_reasons": reasons,
        "related_accounts": sorted(set(predecessors + successors)),
    }


def network_snapshot() -> dict:
    nodes = [
        {"id": node, "suspicious": node in FLAGGED_ACCOUNTS}
        for node in sorted(GRAPH.nodes())
    ]
    edges = [{"source": source, "target": target} for source, target in GRAPH.edges()]
    return {"nodes": nodes, "edges": edges, "flagged_accounts": sorted(FLAGGED_ACCOUNTS)}
