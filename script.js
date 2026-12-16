
// =====================================
// MUSIFY - MUSIC PLAYER
// =====================================

const searchInput = document.getElementById("searchInput");
const musicCards = document.querySelectorAll(".music-card");
const genreButtons = document.querySelectorAll(".genre-btn");

const audioPlayer = new Audio();

const playButtons = document.querySelectorAll(".play-card");
const mainPlayButton = document.getElementById("playBtn");

const songTitle = document.getElementById("songTitle");
const songArtist = document.getElementById("songArtist");

const progressBar = document.getElementById("progressBar");
const progressContainer = document.getElementById("progressContainer");

const currentTimeDisplay = document.getElementById("currentTime");
const totalTimeDisplay = document.getElementById("totalTime");

const volumeSlider = document.getElementById("volumeSlider");

let selectedGenre = "All";
let isPlaying = false;

// SONG FILES
const songs = {
    "Blinding Lights": "songs/The Weeknd - Blinding Lights (Official Video) - TheWeekndVEVO.mp3",
    "God's Plan": "songs/Drake - God's Plan - DrakeVEVO.mp3",
    "Bohemian Rhapsody": "songs/bohemian-rhapsody.mp3",
    "Fly Me to the Moon": "songs/Frank Sinatra - Fly Me To The Moon (Audio) ft. Count Basie And His Orchestra - FrankSinatraVEVO.mp3",
    "Faded": "songs/Alan Walker - Faded - Alan Walker.mp3"
};

// =====================================
// SEARCH SONGS
// =====================================

searchInput.addEventListener("input", filterMusic);

function filterMusic() {
    const searchText = searchInput.value.toLowerCase();

    musicCards.forEach(card => {
        const title = card.querySelector("h3").textContent.toLowerCase();
        const artist = card.querySelector("p").textContent.toLowerCase();
        const genre = card.dataset.genre;

        const matchesSearch =
            title.includes(searchText) ||
            artist.includes(searchText);

        const matchesGenre =
            selectedGenre === "All" ||
            genre === selectedGenre;

        card.style.display =
            matchesSearch && matchesGenre ? "block" : "none";
    });
}

// =====================================
// GENRE FILTER
// =====================================

genreButtons.forEach(button => {
    button.addEventListener("click", function () {

        genreButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        selectedGenre = this.dataset.genre;

        filterMusic();
    });
});

// =====================================
// LIKE SONGS
// =====================================

document.querySelectorAll(".like-btn").forEach(button => {

    button.addEventListener("click", function () {

        this.classList.toggle("liked");

        const icon = this.querySelector("i");

        if (this.classList.contains("liked")) {
            icon.classList.replace("fa-regular", "fa-solid");
        } else {
            icon.classList.replace("fa-solid", "fa-regular");
        }

    });

});

// =====================================
// FORMAT SONG TIME
// =====================================

function formatTime(seconds) {

    if (!Number.isFinite(seconds)) {
        return "0:00";
    }

    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return minutes + ":" + String(secs).padStart(2, "0");
}

// =====================================
// UPDATE PLAY BUTTON
// =====================================

function updatePlayer() {

    const icon = mainPlayButton.querySelector("i");

    if (isPlaying) {
        icon.className = "fa-solid fa-pause";
    } else {
        icon.className = "fa-solid fa-play";
    }

}

// =====================================
// PLAY SONG AND PLAY/PAUSE BUTTON
// =====================================

let currentSong = "";

async function playSong(title, artist) {
    if (!songs[title]) {
        console.error("Song not found:", title);
        return;
    }

    if (currentSong !== title) {
        currentSong = title;
        audioPlayer.src = songs[title];
        audioPlayer.load();

        songTitle.textContent = title;
        songArtist.textContent = artist;

        currentTimeDisplay.textContent = "0:00";
        totalTimeDisplay.textContent = "0:00";
        progressBar.style.width = "0%";
    }

    try {
        await audioPlayer.play();
    } catch (error) {
        console.error("Playback failed:", error);
    }
}

playButtons.forEach(button => {
    button.addEventListener("click", function () {
        playSong(this.dataset.title, this.dataset.artist);
    });
});

mainPlayButton.addEventListener("click", function () {
    console.log("BUTTON CLICKED");
    console.log("Paused:", audioPlayer.paused);
    console.log("Source:", audioPlayer.src);
    console.log("Ready state:", audioPlayer.readyState);
    console.log("Network state:", audioPlayer.networkState);

    if (audioPlayer.paused) {
        audioPlayer.play().then(() => {
            console.log("RESUMED SUCCESSFULLY");
        }).catch(error => {
            console.error("RESUME FAILED:", error);
        });
    } else {
        audioPlayer.pause();
        console.log("PAUSED");
    }
});
audioPlayer.addEventListener("play", () => {
    isPlaying = true;
    updatePlayer();
});

audioPlayer.addEventListener("pause", () => {
    isPlaying = false;
    updatePlayer();
});
// =====================================
// LOAD SONG DURATION
// =====================================

audioPlayer.addEventListener("loadedmetadata", function () {

    totalTimeDisplay.textContent =
        formatTime(audioPlayer.duration);

});

// =====================================
// UPDATE SONG PROGRESS
// =====================================

audioPlayer.addEventListener("timeupdate", function () {

    if (!Number.isFinite(audioPlayer.duration)) {
        return;
    }

    const progress =
        (audioPlayer.currentTime / audioPlayer.duration) * 100;

    progressBar.style.width = progress + "%";

    currentTimeDisplay.textContent =
        formatTime(audioPlayer.currentTime);

});

// =====================================
// RESET WHEN SONG ENDS
// =====================================

audioPlayer.addEventListener("ended", function () {

    isPlaying = false;

    updatePlayer();

    progressBar.style.width = "0%";

    currentTimeDisplay.textContent = "0:00";

});

// =====================================
// SKIP THROUGH SONG
// =====================================

progressContainer.addEventListener("click", function (event) {

    if (!Number.isFinite(audioPlayer.duration)) {
        return;
    }

    const rect = progressContainer.getBoundingClientRect();

    const position =
        (event.clientX - rect.left) / rect.width;

    const percentage = Math.max(0, Math.min(1, position));

    audioPlayer.currentTime =
        percentage * audioPlayer.duration;

});

// =====================================
// VOLUME CONTROL
// =====================================

audioPlayer.volume = 0.7;

volumeSlider.addEventListener("input", function () {

    audioPlayer.volume = this.value / 100;

});

// =====================================
// AUDIO ERROR CHECK
// =====================================

audioPlayer.addEventListener("error", function () {

    console.error(
        "Could not load audio file:",
        audioPlayer.src
    );

});
