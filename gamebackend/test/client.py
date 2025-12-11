import json
import os
import sys
from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError


BASE_URL = os.environ.get("GAME_BACKEND_BASE_URL", "http://localhost:3000")


def post_json(path: str, payload: dict) -> dict:
    url = f"{BASE_URL}{path}"
    data = json.dumps(payload).encode("utf-8")
    req = Request(url=url, data=data, headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urlopen(req, timeout=15) as resp:
            body = resp.read().decode("utf-8")
            return json.loads(body)
    except HTTPError as e:
        try:
            err_body = e.read().decode("utf-8")
        except Exception:
            err_body = ""
        print(f"HTTPError {e.code}: {err_body}")
        raise
    except URLError as e:
        print(f"URLError: {e}")
        raise


def main():
    triggered = []
    last_summary = "玩家初到森林"
    for round_idx in range(1, 6):
        payload = {
            "round": round_idx,
            "triggered": triggered,
            "lastSummary": last_summary,
        }
        print("\n=== Round", round_idx, "===")
        res = post_json("/story/next", payload)

        if round_idx == 5:
            print("Ending:", res.get("ending"))
            print("Transition:", res.get("transition"))
            break

        event = res.get("event")
        if not event:
            print(res)
            break
        print("EventID:", event.get("id"))
        print("Title:", event.get("title"))
        print("NPC:", event.get("npc"))
        print("Task:", event.get("task"))
        print("Transition:", res.get("transition"))

        eid = event.get("id")
        if isinstance(eid, str) and eid not in triggered:
            triggered.append(eid)
        last_summary = res.get("transition") or last_summary


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print("Test client error:", exc)
        sys.exit(1)
    sys.exit(0)


