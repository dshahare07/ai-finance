from expense_prediction import predict_expense
import json
import sys


if __name__ == "__main__":
    raw = sys.stdin.read() or "{}"
    payload = json.loads(raw)
    print(json.dumps(predict_expense(payload)))
