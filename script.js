

/*

<!-- FAVORITES FUNCTIONS --!>

*/

// Favorites are stored in localStorage and persist across pages
const FAVORITES_KEY = "hobokenCafeFavorites";

function getFavorites() {
    try {
        const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        return [];
    }
}

function saveFavorites(favorites) {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

function updateHeartButton(button, isFavorite) {
    button.textContent = isFavorite ? "♥ Remove Favorite" : "♡ Add to Favorites";
    button.setAttribute("aria-pressed", String(isFavorite));
}

function initializeCafePage() {
    const table = document.getElementById("cafe-table");
    if (!table) return;

    const status = document.getElementById("favorite-status");

    table.querySelectorAll("tbody tr").forEach(function(row) {
        const button = row.querySelector(".favorite-toggle");
        const isFavorite = getFavorites().some(function(cafe) {
            return cafe.id === row.dataset.cafeId;
        });
        updateHeartButton(button, isFavorite);
    });

    table.addEventListener("click", function(event) {
        const button = event.target.closest(".favorite-toggle");
        if (!button) return;

        const row = button.closest("tr");
        const cafe = {
            id: row.dataset.cafeId,
            name: row.cells[0].textContent.trim(),
            location: row.cells[1].textContent.trim(),
            hours: row.cells[2].textContent.trim()
        };

        let favorites = getFavorites();
        const alreadySaved = favorites.some(function(item) {
            return item.id === cafe.id;
        });

        if (alreadySaved) {
            favorites = favorites.filter(function(item) {
                return item.id !== cafe.id;
            });
            updateHeartButton(button, false);
            status.textContent = cafe.name + " removed from favorites.";
        } else {
            favorites.push(cafe);
            updateHeartButton(button, true);
            status.textContent = cafe.name + " added to favorites.";
        }

        saveFavorites(favorites);
    });
}

function initializeFavoritesPage() {
    const list = document.getElementById("favorites-list");
    const table = document.getElementById("favorites-table");
    const emptyMessage = document.getElementById("favorites-empty");
    const status = document.getElementById("favorites-status");

    if (!list || !table || !emptyMessage) return;

    function renderFavorites() {
        const favorites = getFavorites();
        list.replaceChildren();

        favorites.forEach(function(cafe) {
            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = cafe.name;

            const locationCell = document.createElement("td");
            locationCell.textContent = cafe.location;

            const hoursCell = document.createElement("td");
            hoursCell.textContent = cafe.hours;

            const removeCell = document.createElement("td");
            const button = document.createElement("button");
            button.type = "button";
            button.className = "favorite-toggle";
            button.dataset.cafeId = cafe.id;
            button.textContent = "♥ Remove Favorite";
            button.setAttribute("aria-pressed", "true");

            removeCell.appendChild(button);
            row.append(nameCell, locationCell, hoursCell, removeCell);
            list.appendChild(row);
        });

        const hasFavorites = favorites.length > 0;
        table.hidden = !hasFavorites;
        emptyMessage.hidden = hasFavorites;
    }

    list.addEventListener("click", function(event) {
        const button = event.target.closest(".favorite-toggle");
        if (!button) return;

        const cafeId = button.dataset.cafeId;
        const remainingFavorites = getFavorites().filter(function(cafe) {
            return cafe.id !== cafeId;
        });

        saveFavorites(remainingFavorites);
        renderFavorites();

        if (status) {
            status.textContent = "Cafe removed from your favorites.";
        }
    });

    renderFavorites();
}

initializeCafePage();
initializeFavoritesPage();

// Happy Hour Finder Form
const happyHourForm = document.getElementById("happy-hour-form");

if (happyHourForm) {
    happyHourForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const day = document.getElementById("day").value;
        const result = document.getElementById("hh-result");

        const happyHours = {
            Monday: "Dear Maud, The Madison Bar & Grill",

            Tuesday: "Dear Maud, Belo Bar and Kitchen, The Madison Bar & Grill, With Love, Valentina",

            Wednesday: "Dear Maud, Belo Bar and Kitchen, The Madison Bar & Grill, With Love, Valentina",

            Thursday: "The LOLA, Dear Maud, Belo Bar and Kitchen, The Madison Bar & Grill, With Love, Valentina",

            Friday: "The LOLA, Dear Maud, Belo Bar and Kitchen, The Madison Bar & Grill",

            Saturday: "Belo Bar and Kitchen",

            Sunday: "The LOLA, Belo Bar and Kitchen, With Love, Valentina"
        };

        const additionalRestaurants = [
            "Elysian Cafe",
            "Grand Vin",
            "Anthony David's",
            "La Isla",
            "Urban CoalHouse"
        ];

        // Grand Vin is closed on Mondays
        const openRestaurants = additionalRestaurants.filter(function(restaurant) {
            return day !== "Monday" || restaurant !== "Grand Vin";
        });

        result.textContent = "Happy hour spots for " + day + ": "
            + happyHours[day]
            + ". Other restaurants open on " + day + ": "
            + openRestaurants.join(", ")
            + ". Check with these restaurants for happy hour specials.";
    });
}

// Cafe search: text, time of day, and saved-only checkbox filter the table.
function initializeCafeSearch() {
    const form = document.getElementById("cafe-search-form");
    const table = document.getElementById("cafe-table");
    if (!form || !table) return;

    const result = document.getElementById("cafe-search-result");
    const rows = Array.from(table.querySelectorAll("tbody tr"));

    const timeWindows = {
        morning: [5 * 60, 12 * 60],
        midday: [11 * 60, 14 * 60],
        afternoon: [12 * 60, 17 * 60],
        evening: [17 * 60, 21 * 60]
    };

    function parseClock(value) {
        const match = value.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
        if (!match) return null;

        let hours = Number(match[1]);
        const minutes = Number(match[2]);
        const meridiem = match[3].toUpperCase();
        if (meridiem === "PM" && hours !== 12) hours += 12;
        if (meridiem === "AM" && hours === 12) hours = 0;
        return hours * 60 + minutes;
    }

    function busyHoursOverlap(hoursText, windowMinutes) {
        const ranges = hoursText.split("&");
        for (let i = 0; i < ranges.length; i++) {
            const parts = ranges[i].split("-");
            if (parts.length < 2) continue;

            const start = parseClock(parts[0]);
            const end = parseClock(parts[1]);
            if (start === null || end === null) continue;
            if (start < windowMinutes[1] && end > windowMinutes[0]) return true;
        }
        return false;
    }

    function showAllRows() {
        rows.forEach(function(row) {
            row.hidden = false;
        });
    }

    function filterSummary(query, timeOfDay, favoritesOnly) {
        const parts = [];
        if (query) parts.push(query);
        if (timeOfDay) parts.push(timeOfDay);
        if (favoritesOnly) parts.push("saved cafes only");
        return parts.join(", ");
    }

    form.addEventListener("submit", function(event) {
        event.preventDefault();

        const query = document.getElementById("search").value.trim().toLowerCase();
        const timeOfDay = document.getElementById("time-of-day").value;
        const favoritesOnly = document.getElementById("favorites-only").checked;

        if (!query && !timeOfDay && !favoritesOnly) {
            showAllRows();
            result.textContent = "Enter a cafe name, pick a time of day, or choose saved cafes.";
            return;
        }

        const savedIds = getFavorites().map(function(cafe) {
            return cafe.id;
        });
        let matchCount = 0;

        rows.forEach(function(row) {
            const name = row.cells[0].textContent.toLowerCase();
            const address = row.cells[1].textContent.toLowerCase();
            const hours = row.cells[2].textContent;
            const nameMatches = !query || name.includes(query) || address.includes(query);
            const timeMatches = !timeOfDay || busyHoursOverlap(hours, timeWindows[timeOfDay]);
            const favoriteMatches = !favoritesOnly || savedIds.indexOf(row.dataset.cafeId) !== -1;
            const matches = nameMatches && timeMatches && favoriteMatches;

            row.hidden = !matches;
            if (matches) matchCount += 1;
        });

        const summary = filterSummary(query, timeOfDay, favoritesOnly);
        if (matchCount === 0) {
            result.textContent = "No cafes match for " + summary + ".";
        } else if (matchCount === 1) {
            result.textContent = "1 cafe matches for " + summary + ".";
        } else {
            result.textContent = matchCount + " cafes match for " + summary + ".";
        }
    });

    form.addEventListener("reset", function() {
        showAllRows();
        result.textContent = "Showing all cafes.";
    });
}

initializeCafeSearch();
