const songs = [
    {
        title: "Dreams",
        artist: "Artist One",
        src: "songs/song1.mp3",
        cover: "images/cover.jpg"
    },
    {
        title: "Sunrise",
        artist: "Artist Two",
        src: "songs/song2.mp3",
        cover: "images/cover.jpg"
    },
    {
        title: "Night Sky",
        artist: "Artist Three",
        src: "songs/song3.mp3",
        cover: "images/cover.jpg"
    }
];

const audio = document.getElementById("audio");
const playBtn = document.getElementById("play");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");

const progress = document.getElementById("progress");
const volume = document.getElementById("volume");

const title = document.getElementById("title");
const artist = document.getElementById("artist");
const cover = document.getElementById("cover");

const currentTime = document.getElementById("currentTime");
const duration = document.getElementById("duration");

const playlist = document.getElementById("playlist");

let currentSong = 0;

// Load Song
function loadSong(index) {

    title.innerText = songs[index].title;
    artist.innerText = songs[index].artist;

    audio.src = songs[index].src;
    cover.src = songs[index].cover;

    highlightSong();
}

loadSong(currentSong);

// Play Song
function playSong() {

    audio.play();

    playBtn.innerHTML =
    '<i class="fa-solid fa-pause"></i>';
}

// Pause Song
function pauseSong() {

    audio.pause();

    playBtn.innerHTML =
    '<i class="fa-solid fa-play"></i>';
}

// Play/Pause Button
playBtn.addEventListener("click", () => {

    if(audio.paused){
        playSong();
    }
    else{
        pauseSong();
    }

});

// Next Song
nextBtn.addEventListener("click", () => {

    currentSong++;

    if(currentSong >= songs.length){
        currentSong = 0;
    }

    loadSong(currentSong);
    playSong();

});

// Previous Song
prevBtn.addEventListener("click", () => {

    currentSong--;

    if(currentSong < 0){
        currentSong = songs.length - 1;
    }

    loadSong(currentSong);
    playSong();

});

// Progress Bar
audio.addEventListener("timeupdate", () => {

    if(audio.duration){

        progress.value =
        (audio.currentTime / audio.duration) * 100;

        currentTime.innerText =
        formatTime(audio.currentTime);

        duration.innerText =
        formatTime(audio.duration);

    }

});

// Seek Song
progress.addEventListener("input", () => {

    audio.currentTime =
    (progress.value / 100) * audio.duration;

});

// Volume
volume.addEventListener("input", () => {

    audio.volume = volume.value;

});

// Format Time
function formatTime(time){

    let min = Math.floor(time / 60);
    let sec = Math.floor(time % 60);

    if(sec < 10){
        sec = "0" + sec;
    }

    return min + ":" + sec;

}

// Playlist
songs.forEach((song,index)=>{

    const li = document.createElement("li");

    li.innerHTML =
    `<strong>${song.title}</strong><br>${song.artist}`;

    li.addEventListener("click",()=>{

        currentSong = index;

        loadSong(currentSong);

        playSong();

    });

    playlist.appendChild(li);

});

// Highlight Current Song
function highlightSong(){

    const items = playlist.querySelectorAll("li");

    items.forEach((item)=>{

        item.classList.remove("active");

    });

    items[currentSong].classList.add("active");

}

// Auto Play Next Song
audio.addEventListener("ended",()=>{

    nextBtn.click();

});