const $ = id => document.getElementById(id);
const blues = ["#13315c", "#1d6fb8", "#5eb1ef", "#9fd3f5", "#0b2545"];
let reading = JSON.parse(localStorage.getItem("readingList") || "[]");
let allBooks = [];

async function loadStats() {
  const s = await (await fetch("/api/stats")).json();
  $("s-books").textContent = s.total_books;
  $("s-rating").textContent = s.avg_rating + " ★";
  $("s-reviews").textContent = s.total_reviews.toLocaleString();
  $("s-price").textContent = "$" + s.avg_price;
  s.years.forEach(y => { const o = document.createElement("option"); o.textContent = y; $("year").appendChild(o); });
  new Chart($("genreChart"), { type: "doughnut", data: { labels: s.by_genre.labels, datasets: [{ data: s.by_genre.values, backgroundColor: blues }] } });
  new Chart($("yearChart"), { type: "bar", data: { labels: s.by_year.labels, datasets: [{ label: "Books", data: s.by_year.values, backgroundColor: "#1d6fb8", borderRadius: 8 }] } });
  new Chart($("scatterChart"), { type: "scatter", data: { datasets: [{ label: "Books", data: s.scatter, backgroundColor: "#5eb1ef" }] },
    options: { scales: { x: { title: { display: true, text: "User rating" } }, y: { title: { display: true, text: "Reviews" } } },
    plugins: { tooltip: { callbacks: { label: c => c.raw.title + " · " + c.raw.x + "★ · " + c.raw.y.toLocaleString() + " reviews" } } } } });
  $("authors").innerHTML = s.top_authors.map(a => `<div><span>${a.author}</span><strong>${a.count} books</strong></div>`).join("");
  $("insights").innerHTML = s.insights.map(i => `<li>${i}</li>`).join("");
}

async function loadBooks() {
  const params = new URLSearchParams({ q: $("search").value, genre: $("genre").value, year: $("year").value, sort: $("sort").value });
  const books = await (await fetch("/api/books?" + params)).json();
  if (!allBooks.length) allBooks = await (await fetch("/api/books")).json();
  $("count").textContent = `Showing ${books.length} bestsellers`;
  $("books").innerHTML = books.map(b => `
    <article class="book">
      <span class="badge">${b.Genre} · ${b.Year}</span>
      <h4>${b.Name}</h4>
      <p class="author">by ${b.Author}</p>
      <p>⭐ ${b["User Rating"]} rating</p>
      <p>💬 ${b.Reviews.toLocaleString()} reviews</p>
      <p>💲 ${b.Price}</p>
      <button class="${reading.includes(b.Name) ? "saved" : ""}" onclick="toggleRead('${b.Name.replace(/'/g, "\\'")}')">
        ${reading.includes(b.Name) ? "🔖 In my reading list" : "＋ Want to read"}
      </button>
    </article>`).join("") || "<p>No books match your filters.</p>";
  renderReadingList();
}

function renderReadingList() {
  const name = localStorage.getItem("readerName") || "";
  if (document.activeElement !== $("reader-name")) $("reader-name").value = name;
  $("list-title").textContent = name ? `📖 ${name}'s Reading List` : "📖 My Reading List";
  const saved = allBooks.filter(b => reading.includes(b.Name));
  $("list-count").textContent = saved.length
    ? `${saved.length} book${saved.length > 1 ? "s" : ""} saved for later`
    : "No books saved yet — tap “Want to read” on any book.";
  $("reading-list").innerHTML = saved.map(b => `
    <div class="reading-item">
      <strong>${b.Name}</strong>
      <span>${b.Author} · ⭐ ${b["User Rating"]} · ${b.Genre}</span><br>
      <button onclick="toggleRead('${b.Name.replace(/'/g, "\\'")}')">Remove</button>
    </div>`).join("");
}

function toggleRead(title) {
  reading = reading.includes(title) ? reading.filter(t => t !== title) : [...reading, title];
  localStorage.setItem("readingList", JSON.stringify(reading));
  loadBooks();
}

$("reader-name").addEventListener("input", e => {
  localStorage.setItem("readerName", e.target.value.trim());
  renderReadingList();
});

["search", "genre", "year", "sort"].forEach(id => $(id).addEventListener("input", loadBooks));
loadStats(); loadBooks();