export const SITE = {
  name: 'The OSO Group',
  tagline: 'Hunian Modern Smart & Green Living',
  url: 'https://theosogroup.id',
  phoneDisplay: '+62 812-3118-6234',
  waNumber: '6281231186234',
  email: 'perumtheoso.official@gmail.com',
  instagram: '@theosogroup.id',
  instagramUrl: 'https://instagram.com/theosogroup.id',
  address: 'Jl. Gajah Putih No.86, Kp. Baru, Tambakoso, Kec. Waru, Kabupaten Sidoarjo, Jawa Timur 61256',
  shortAddress: 'Tambakoso, Waru, Sidoarjo',
  openingHours: 'Setiap Hari • 08.00 – 17.00 WIB',
  coordinates: {
    lat: -7.355299872370387,
    lng: 112.80393917588106,
  },
  mapsUrl: 'https://maps.google.com/?q=The+OSO+Group+Sidoarjo',
  siteplanUrl: 'https://theosoofficial.id/siteplan.html',
  mapsEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4868.949427423689!2d112.80393917588106!3d-7.355299872370387!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd7e500060aa463%3A0x1d430d2dfcea5a47!2sThe%20OSO%20Group!5e1!3m2!1sid!2sid!4v1771995642846!5m2!1sid!2sid',
  distances: [
    {
      waktu: '± 5 Menit',
      judul: 'Pintu Tol Waru & Tambak Sumur',
      detail: 'Akses langsung ke jaringan tol Surabaya–Sidoarjo–Malang',
    },
    {
      waktu: '± 10–15 Menit',
      judul: 'Bandara Internasional Juanda',
      detail: 'Mobilitas cepat untuk perjalanan bisnis maupun keluarga',
    },
    {
      waktu: 'Dekat',
      judul: 'Sekolah, RS & Pusat Belanja',
      detail: 'RS Mitra Keluarga Waru, UPH Surabaya, City of Tomorrow',
    },
  ],
  defaultWaText:
    'Halo The OSO Group, saya ingin jadwalkan survei lokasi dan minta info promo terbaru.',
} as const;

export function buildWaLink(text: string = SITE.defaultWaText): string {
  return `https://wa.me/${SITE.waNumber}?text=${encodeURIComponent(text)}`;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}
