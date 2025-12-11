import json
import os
import sys
import time
from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError

BASE_URL = os.environ.get("GAME_BACKEND_BASE_URL", "http://localhost:3000")


def post_json(path: str, payload: dict) -> dict:
    url = f"{BASE_URL}{path}"
    data = json.dumps(payload).encode("utf-8")
    req = Request(url=url, data=data, headers={"Content-Type": "application/json"}, method="POST")
    with urlopen(req, timeout=30) as resp:
        body = resp.read().decode("utf-8")
        return json.loads(body)


def get_json(path: str) -> dict:
    url = f"{BASE_URL}{path}"
    req = Request(url=url, headers={"Content-Type": "application/json"}, method="GET")
    with urlopen(req, timeout=30) as resp:
        body = resp.read().decode("utf-8")
        return json.loads(body)


action_prompt = "一间有着精致窗户的花店，漂亮的木质门，摆放着花朵"


def main():
    try:
        print("Creating text-to-image task...")
        create_res = post_json(
            "/ai/image",
            {
                "prompt": action_prompt,
                "size": "1024*1024",
                "n": 1,
                "watermark": False,
            },
        )
        output = create_res.get("output") or {}
        task_id = (output or {}).get("task_id")
        if not task_id:
            print("Create response:", create_res)
            raise RuntimeError("No task_id in response")
        print("task_id:", task_id)

        # Poll until SUCCEEDED/FAILED/CANCELED
        max_wait_s = int(os.environ.get("IMG_MAX_WAIT", "180"))
        interval_s = float(os.environ.get("IMG_POLL_INTERVAL", "2.5"))
        deadline = time.time() + max_wait_s
        while True:
            if time.time() > deadline:
                raise TimeoutError("Polling timed out")
            try:
                status_res = get_json(f"/ai/image/{task_id}")
            except HTTPError as e:
                try:
                    print("HTTPError while polling:", e.code, e.read().decode("utf-8"))
                except Exception:
                    print("HTTPError while polling:", e.code)
                time.sleep(interval_s)
                continue
            except URLError as e:
                print("URLError while polling:", e)
                time.sleep(interval_s)
                continue

            out = status_res.get("output") or {}
            state = out.get("task_status") or out.get("status")
            print("status:", state)
            if state in ("SUCCEEDED", "FAILED", "CANCELED", "UNKNOWN"):
                print(json.dumps(status_res, ensure_ascii=False, indent=2))
                if state == "SUCCEEDED":
                    results = (out.get("results") or [])
                    if results:
                        first = results[0]
                        url = first.get("url")
                        if url:
                            print("Image URL:", url)
                break
            time.sleep(interval_s)

    except Exception as exc:
        print("Image test client error:", exc)
        sys.exit(1)
    sys.exit(0)


if __name__ == "__main__":
    main()
