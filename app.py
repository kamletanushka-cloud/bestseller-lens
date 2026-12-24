from flask import Flask, render_template, jsonify, request
import pandas as pd
import os

app = Flask(__name__)
DATA = os.path.join(os.path.dirname(__file__), "data", "books.csv")

def load():
    df = pd.read_csv(DATA)
    df.columns = [c.strip() for c in df.columns]
    return df

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/books")
def books():
    df = load()
    q = request.args.get("q", "").lower()
    genre = request.args.get("genre", "All")
    year = request.args.get("year", "All")
    sort = request.args.get("sort", "reviews")
    if q:
        df = df[df["Name"].str.lower().str.contains(q) | df["Author"].str.lower().str.contains(q)]
    if genre != "All":
        df = df[df["Genre"] == genre]
    if year != "All":
        df = df[df["Year"] == int(year)]
    keys = {"reviews": "Reviews", "rating": "User Rating", "price_low": "Price", "price_high": "Price", "year": "Year"}
    df = df.sort_values(keys.get(sort, "Reviews"), ascending=(sort == "price_low"))
    return jsonify(df.to_dict(orient="records"))

@app.route("/api/stats")
def stats():
    df = load()
    top_authors = df.groupby("Author").size().sort_values(ascending=False).head(5)
    by_year = df.groupby("Year").size()
    by_genre = df.groupby("Genre").size()
    best = df.loc[df["User Rating"].idxmax()]
    most_reviewed = df.loc[df["Reviews"].idxmax()]
    fiction_avg = df[df.Genre == "Fiction"]["User Rating"].mean()
    nonfiction_avg = df[df.Genre == "Non Fiction"]["User Rating"].mean()
    return jsonify({
        "total_books": int(len(df)),
        "avg_rating": round(float(df["User Rating"].mean()), 2),
        "total_reviews": int(df["Reviews"].sum()),
        "avg_price": round(float(df["Price"].mean()), 2),
        "years": [int(y) for y in sorted(df["Year"].unique())],
        "by_year": {"labels": [int(y) for y in by_year.index], "values": [int(v) for v in by_year.values]},
        "by_genre": {"labels": list(by_genre.index), "values": [int(v) for v in by_genre.values]},
        "scatter": [{"x": float(r["User Rating"]), "y": int(r["Reviews"]), "title": r["Name"]} for _, r in df.iterrows()],
        "top_authors": [{"author": a, "count": int(c)} for a, c in top_authors.items()],
        "insights": [
            f"Highest rated bestseller: {best['Name']} by {best['Author']} ({best['User Rating']} stars).",
            f"Most reviewed book: {most_reviewed['Name']} with {int(most_reviewed['Reviews']):,} reviews.",
            f"Non-fiction averages {nonfiction_avg:.2f} stars vs fiction at {fiction_avg:.2f} stars.",
            f"The average bestseller costs ${df['Price'].mean():.2f} — great books rarely need a high price tag.",
            f"{df['Year'].mode()[0]} produced the most bestsellers in this dataset."
        ]
    })

if __name__ == "__main__":
    app.run(debug=True, port=5002)