# Bestseller Lens 📚

A data-analysis dashboard exploring Amazon best-selling books —
ratings, reviews, prices, genres and authors — built with
Python and pandas.

**Live demo:** https://bestseller-lens.onrender.com

   ![Bestseller Lens](lens1.png)
   ![Charts and insights](lens2.png)
   

## Features

- Pandas-powered analysis of a bestsellers CSV dataset
- Stat cards: books analysed, average rating, total reviews, average price
- Charts: fiction vs non-fiction, bestsellers per year, rating vs reviews
- Top authors leaderboard and auto-generated insights from the data
- Search, genre/year filters and sorting
- Personal named reading list saved in the browser

## Tech Stack

- Backend: Python, Flask, pandas
- Frontend: HTML, CSS, JavaScript, Chart.js
- Data: CSV dataset of Amazon bestsellers

## Run Locally

    python3 -m venv .venv
    source .venv/bin/activate
    pip install -r requirements.txt
    python app.py

Then open http://127.0.0.1:5002
