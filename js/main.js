/**
 * The OSO — Main JS
 * Berisi: Nav toggle, AOS init, Tab switcher, Lightbox (+ keyboard),
 *         Swiper init, KPR modal, Scroll-to-top
 */

/* =========================================================
   NAV MENU TOGGLE (Mobile)
   ========================================================= */
const btn  = document.getElementById("menuBtn");
const menu = document.getElementById("navMenu");

btn.addEventListener("click", () => {
    const isHidden = menu.classList.contains("hidden");
    menu.classList.toggle("hidden", !isHidden);
    menu.classList.toggle("flex",    isHidden);
});

menu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
        if (window.innerWidth < 768) {
            menu.classList.add("hidden");
            menu.classList.remove("flex");
        }
    });
});

/* =========================================================
   AOS INIT
   ========================================================= */
AOS.init({ once: true, offset: 100 });

/* =========================================================
   TAB SWITCHER
   ========================================================= */
const TAB_COLORS = {
    wise:      ["border-blue-600",    "text-blue-600"],
    kaes:      ["border-purple-600",  "text-purple-600"],
    trust:     ["border-blue-800",    "text-blue-800"],
    fath:      ["border-yellow-500",  "text-yellow-600"],
    hib:       ["border-emerald-600", "text-emerald-600"],
    boulevard: ["border-indigo-600",  "text-indigo-600"],
};

const ALL_TAB_CLASSES = Object.values(TAB_COLORS).flat().concat(["active"]);

function switchTab(tabId) {
    // Sembunyikan semua konten
    document.querySelectorAll(".tab-content").forEach(el => {
        el.classList.add("hidden");
        el.classList.remove("block");
    });

    // Tampilkan tab yang dipilih
    const target = document.getElementById(tabId);
    if (target) {
        target.classList.remove("hidden");
        target.classList.add("block");
    }

    // Reset semua button
    document.querySelectorAll(".tab-btn").forEach(b => {
        b.classList.remove(...ALL_TAB_CLASSES);
    });

    // Aktifkan button yang sesuai
    const activeBtn = document.querySelector(`button[onclick*="switchTab('${tabId}')"]`);
    if (activeBtn) {
        activeBtn.classList.add("active", ...(TAB_COLORS[tabId] || []));
    }
}

// Set tab default saat halaman load
switchTab("wise");

/* =========================================================
   LIGHTBOX (dengan keyboard navigation)
   ========================================================= */
const lightbox        = document.getElementById("lightbox");
const lightboxImg     = document.getElementById("lightbox-img");
const lightboxCaption = document.getElementById("lightbox-caption");

// Kumpulkan semua gambar yang bisa dibuka lightbox
function getLightboxImages() {
    return Array.from(document.querySelectorAll("[onclick='openLightbox(this)'], [onclick=\"openLightbox(this)\"]"));
}

let currentLightboxIndex = -1;

function openLightbox(element) {
    const all = getLightboxImages();
    currentLightboxIndex = all.indexOf(element);

    lightboxImg.src         = element.src;
    lightboxCaption.innerText = element.alt || "";

    lightbox.classList.remove("hidden");
    setTimeout(() => lightbox.classList.remove("opacity-0"), 10);
    document.body.style.overflow = "hidden";
}

function closeLightbox() {
    lightbox.classList.add("opacity-0");
    setTimeout(() => {
        lightbox.classList.add("hidden");
        document.body.style.overflow = "";
    }, 300);
    currentLightboxIndex = -1;
}

function navigateLightbox(direction) {
    const all = getLightboxImages();
    if (!all.length || currentLightboxIndex === -1) return;
    currentLightboxIndex = (currentLightboxIndex + direction + all.length) % all.length;
    const el = all[currentLightboxIndex];
    lightboxImg.src           = el.src;
    lightboxCaption.innerText = el.alt || "";
}

// Keyboard navigation
document.addEventListener("keydown", e => {
    if (lightbox.classList.contains("hidden")) return;
    if (e.key === "Escape")      closeLightbox();
    if (e.key === "ArrowRight")  navigateLightbox(1);
    if (e.key === "ArrowLeft")   navigateLightbox(-1);
});

// Expose ke HTML (onclick masih pakai nama global)
window.openLightbox  = openLightbox;
window.closeLightbox = closeLightbox;

/* =========================================================
   SWIPER INIT
   ========================================================= */
const swiperCommonSettings = {
    slidesPerView: 1.2,
    spaceBetween: 20,
    loop: false,
    centeredSlides: true,
    grabCursor: true,
    speed: 800,
    pagination: { el: ".swiper-pagination", clickable: true },
    autoplay: { delay: 3000, disableOnInteraction: false },
    breakpoints: {
        640:  { slidesPerView: 2.2 },
        1024: { slidesPerView: 3.2 },
    },
};

new Swiper(".mySwiper-lingkungan", {
    ...swiperCommonSettings,
    autoplay: { delay: 2500, disableOnInteraction: false, pauseOnMouseEnter: false },
    breakpoints: { 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } },
});

new Swiper(".mySwiper-fasilitas", {
    ...swiperCommonSettings,
    autoplay: { delay: 3000, disableOnInteraction: false, pauseOnMouseEnter: false },
    breakpoints: { 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } },
});

new Swiper(".mySwiper-unit", {
    ...swiperCommonSettings,
    autoplay: { delay: 3500, disableOnInteraction: false, pauseOnMouseEnter: false },
    breakpoints: { 640: { slidesPerView: 2 }, 1024: { slidesPerView: 4 } },
});

new Swiper(".mySwiper-fitur", {
    ...swiperCommonSettings,
    autoplay: { delay: 3500, disableOnInteraction: false, pauseOnMouseEnter: false },
    breakpoints: { 640: { slidesPerView: 2 }, 1024: { slidesPerView: 4 } },
});

/* =========================================================
   KPR MODAL
   ========================================================= */
const modal      = document.getElementById("modalKPR");
const closeModal = document.getElementById("closeModal");

document.querySelectorAll(".card-modal").forEach(card => {
    card.addEventListener("click", () => {
        document.getElementById("harga").value = card.dataset.harga;
        modal.classList.remove("hidden");
        modal.classList.add("flex");
        hitungKPR();
    });
});

closeModal.addEventListener("click", () => {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
});

modal.addEventListener("click", e => {
    if (e.target === modal) {
        modal.classList.add("hidden");
        modal.classList.remove("flex");
    }
});

function formatRupiah(angka) {
    return "Rp " + Math.round(angka).toLocaleString("id-ID");
}

function hitungKPR() {
    const harga       = parseFloat(document.getElementById("harga").value) || 0;
    const dpPersen    = parseFloat(document.getElementById("dp").value)    || 0;
    const bungaTahunan = parseFloat(document.getElementById("bunga").value) || 0;
    const tenorTahun  = parseFloat(document.getElementById("tenor").value) || 0;

    if (harga <= 0) return;

    const dp       = harga * (dpPersen / 100);
    const pinjaman = harga - dp;
    const bungaBulanan = bungaTahunan / 100 / 12;
    const jumlahBulan  = tenorTahun * 12;

    let cicilan = 0;
    if (bungaBulanan > 0) {
        cicilan = (pinjaman * (bungaBulanan * Math.pow(1 + bungaBulanan, jumlahBulan)))
                / (Math.pow(1 + bungaBulanan, jumlahBulan) - 1);
    } else {
        cicilan = pinjaman / jumlahBulan;
    }

    document.getElementById("hasilDP").innerText      = formatRupiah(dp);
    document.getElementById("hasilPinjaman").innerText = formatRupiah(pinjaman);
    document.getElementById("hasilCicilan").innerText  = formatRupiah(cicilan) + " / bulan";
}

["harga", "dp", "bunga", "tenor"].forEach(id => {
    document.getElementById(id).addEventListener("input", hitungKPR);
});

/* =========================================================
   SCROLL-TO-TOP BUTTON
   ========================================================= */
const scrollTopBtn = document.getElementById("scrollTopBtn");

window.addEventListener("scroll", () => {
    if (window.scrollY > 400) {
        scrollTopBtn.classList.add("show");
    } else {
        scrollTopBtn.classList.remove("show");
    }
}, { passive: true });

scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});
