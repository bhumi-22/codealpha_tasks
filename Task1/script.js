// ---------- Data ----------
// Each image: id, category, a picsum photo id (stable), title, and a size hint for the grid.
const IMAGES = [
  { id: 1,  category: "nature", title: "Ridge Line",      picsumId: 28,  size: "tall" },
  { id: 2,  category: "urban",  title: "Glass & Steel",   picsumId: 160, size: "" },
  { id: 3,  category: "people", title: "Quiet Moment",    picsumId: 64,  size: "" },
  { id: 4,  category: "animals",title: "Field Watch",     picsumId: 582, size: "wide" },
  { id: 5,  category: "nature", title: "Low Tide",        picsumId: 110, size: "" },
  { id: 6,  category: "urban",  title: "Night Grid",      picsumId: 201, size: "" },
  { id: 7,  category: "people", title: "Passing By",      picsumId: 91,  size: "tall" },
  { id: 8,  category: "animals",title: "Coastal Runner",  picsumId: 237, size: "" },
  { id: 9,  category: "nature", title: "Canopy",          picsumId: 15,  size: "" },
  { id: 10, category: "urban",  title: "Stairwell",       picsumId: 164, size: "" },
  { id: 11, category: "people", title: "Waiting Room",    picsumId: 338, size: "" },
  { id: 12, category: "animals",title: "Still Water",     picsumId: 219, size: "wide" },
  { id: 13, category: "nature", title: "Frost Line",      picsumId: 141, size: "" },
  { id: 14, category: "urban",  title: "Underpass",       picsumId: 122, size: "" },
  { id: 15, category: "people", title: "Market Day",      picsumId: 177, size: "" },
  { id: 16, category: "animals",title: "Wingspan",        picsumId: 1074,size: "" },
];

const imgUrl = (picsumId, w = 600, h = 600) => `https://picsum.photos/id/${picsumId}/${w}/${h}`;

// ---------- DOM refs ----------
const galleryEl = document.getElementById("gallery");
const filtersEl = document.getElementById("filters");
const lightbox = document.getElementById("lightbox");
const lbImage = document.getElementById("lbImage");
const lbCaption = document.getElementById("lbCaption");
const lbCount = document.getElementById("lbCount");
const lbClose = document.getElementById("lbClose");
const lbPrev = document.getElementById("lbPrev");
const lbNext = document.getElementById("lbNext");

let currentList = IMAGES;   // the currently filtered/visible set
let currentIndex = 0;       // index within currentList that's open in the lightbox

// ---------- Render gallery ----------
function renderGallery(list) {
  galleryEl.innerHTML = "";

  list.forEach((item, i) => {
    const fig = document.createElement("figure");
    fig.className = `g-item ${item.size ? "is-" + item.size : ""}`;
    fig.style.animationDelay = `${i * 40}ms`;
    fig.dataset.index = i;

    fig.innerHTML = `
      <span class="frame-no">#${String(item.id).padStart(2, "0")}</span>
      <img src="${imgUrl(item.picsumId)}" alt="${item.title}" loading="lazy">
      <figcaption class="g-overlay">
        <span class="g-title">${item.title}</span>
        <span class="g-cat">${item.category}</span>
      </figcaption>
    `;

    fig.addEventListener("click", () => openLightbox(i));
    galleryEl.appendChild(fig);
  });
}

// ---------- Filtering ----------
filtersEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;

  filtersEl.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("is-active"));
  btn.classList.add("is-active");

  const filter = btn.dataset.filter;
  currentList = filter === "all" ? IMAGES : IMAGES.filter((img) => img.category === filter);
  renderGallery(currentList);
});

// ---------- Lightbox ----------
function openLightbox(index) {
  currentIndex = index;
  updateLightboxImage();
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function updateLightboxImage() {
  const item = currentList[currentIndex];
  // brief fade while swapping the source
  lbImage.style.opacity = 0;
  const src = imgUrl(item.picsumId, 1200, 900);
  const preload = new Image();
  preload.onload = () => {
    lbImage.src = src;
    lbImage.alt = item.title;
    lbImage.style.opacity = 1;
  };
  preload.src = src;

  lbCaption.textContent = `${item.title} — ${item.category}`;
  lbCount.textContent = `${currentIndex + 1} / ${currentList.length}`;
}

function showPrev() {
  currentIndex = (currentIndex - 1 + currentList.length) % currentList.length;
  updateLightboxImage();
}

function showNext() {
  currentIndex = (currentIndex + 1) % currentList.length;
  updateLightboxImage();
}

lbClose.addEventListener("click", closeLightbox);
lbPrev.addEventListener("click", showPrev);
lbNext.addEventListener("click", showNext);

// click outside the figure closes the lightbox
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

// keyboard navigation
document.addEventListener("keydown", (e) => {
  if (!lightbox.classList.contains("is-open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") showPrev();
  if (e.key === "ArrowRight") showNext();
});

// ---------- Init ----------
renderGallery(currentList);