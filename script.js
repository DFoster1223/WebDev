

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

        result.textContent = "Happy hour spots for " + day + ": " 
            + happyHours[day] 
            + ". Additional restaurants to explore (specials and hours unconfirmed): " 
            + additionalRestaurants.join(", ") + ".";
    });
}
