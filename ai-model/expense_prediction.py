import json
import sys
from pathlib import Path

import pandas as pd
from sklearn.linear_model import LinearRegression


def train_model():
    csv_path = Path(__file__).with_name("training_data.csv")
    data = pd.read_csv(csv_path)
    features = data[["income", "budget", "savings", "recurring_bills", "emi", "subscriptions"]]
    target = data["expense"]
    model = LinearRegression()
    model.fit(features, target)
    return model


def predict_expense(payload):
    model = train_model()
    transactions = payload.get("transactions", [])
    budgets = payload.get("budgets", [])
    reminders = payload.get("reminders", [])

    income = payload.get("user", {}).get("monthlyIncome", 0) or sum(
        float(item.get("amount", 0)) for item in transactions if item.get("type") == "income"
    )
    expense = sum(float(item.get("amount", 0)) for item in transactions if item.get("type") == "expense")
    budget = sum(float(item.get("monthlyLimit", 0)) for item in budgets)
    recurring_bills = sum(float(item.get("amount", 0)) for item in reminders if item.get("type") == "Bill")
    emi = sum(float(item.get("amount", 0)) for item in reminders if item.get("type") == "EMI")
    subscriptions = sum(
        float(item.get("amount", 0))
        for item in transactions
        if item.get("type") == "expense" and item.get("category") == "Subscription"
    )
    savings = max(0, float(income) - float(expense))

    frame = pd.DataFrame(
        [
            {
                "income": income,
                "budget": budget,
                "savings": savings,
                "recurring_bills": recurring_bills,
                "emi": emi,
                "subscriptions": subscriptions,
            }
        ]
    )

    predicted_expense = float(model.predict(frame)[0])
    predicted_savings = max(0, float(income) - predicted_expense)
    ratio = predicted_expense / income if income else 1

    if ratio <= 0.6:
        risk = "Low"
    elif ratio <= 0.85:
        risk = "Medium"
    else:
        risk = "High"

    categories = {}
    for item in transactions:
        if item.get("type") == "expense":
            categories[item.get("category", "Other")] = categories.get(item.get("category", "Other"), 0) + float(
                item.get("amount", 0)
            )

    top_categories = [
        {"name": name, "value": value}
        for name, value in sorted(categories.items(), key=lambda entry: entry[1], reverse=True)[:3]
    ]

    suggestions = [
        "Reduce shopping and subscription leakage by 10-15%.",
        "Allocate savings automatically right after salary credit.",
        "Review recurring bills before the month begins.",
    ]

    if top_categories:
        suggestions[0] = f"Reduce {top_categories[0]['name'].lower()} spending by 10-15%."

    return {
        "predictedExpense": round(predicted_expense),
        "predictedSavings": round(predicted_savings),
        "riskLevel": risk,
        "categoryPrediction": top_categories,
        "message": f"Your {top_categories[0]['name'].lower()} expense may increase next month."
        if top_categories
        else "Your spending pattern looks stable for next month.",
        "suggestions": suggestions,
    }


if __name__ == "__main__":
    raw = sys.stdin.read() or "{}"
    payload = json.loads(raw)
    result = predict_expense(payload)
    print(json.dumps(result))
