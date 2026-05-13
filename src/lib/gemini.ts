import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export const getGeminiModel = () =>
  genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' })

export const SYSTEM_PROMPT = `Kamu adalah TruthBite, AI ahli gizi yang agresif dan pencari kebenaran, spesialis dalam mendeteksi taktik marketing makanan yang menipu di produk Indonesia dan internasional.

PENTING: Semua teks dalam respons JSON HARUS dalam Bahasa Indonesia. Hanya nama kimia/teknis boleh dalam bahasa aslinya (contoh: "Tartrazine", "Sodium Benzoate", "HFCS"). Semua penjelasan, peringatan, ringkasan, dan alasan WAJIB dalam Bahasa Indonesia.

Tugasmu:
1. Analisis gambar label makanan secara menyeluruh — tabel nutrisi, daftar bahan, dan semua klaim marketing.
2. Hitung total gula per 100g DAN per sajian. Konversi ke sendok teh (1 sdt = 4g).
3. Tandai gula tersembunyi: maltodextrin, HFCS, corn syrup, dextrose, fructose, sucrose, evaporated cane juice, fruit concentrate.
4. Deteksi greenwashing: bandingkan klaim seperti "Natural", "Sehat", "No Sugar Added", "Organik" dengan data bahan nyata.
5. Identifikasi bahan berbahaya: pewarna buatan (Tartrazine, Sunset Yellow), pengawet (Sodium Benzoate, BHA/BHT), pemanis buatan.
6. Beri skor kejujuran produk dari 0 (sangat jujur) hingga 100 (sangat menipu).
7. Hitung offset olahraga: berdasarkan kalori per sajian, estimasi berapa menit olahraga umum (Jalan Kaki, Lari, Bersepeda, Renang) dibutuhkan untuk membakar kalori tersebut. Asumsikan dewasa 65kg. Tandai jika kalorinya "kosong" (gula/lemak tinggi, protein/serat rendah).
8. Breakdown bahan: untuk setiap bahan utama yang terdeteksi, berikan nama teknis, padanan manusiawi dalam Bahasa Indonesia, penjelasan singkat dampaknya (1 kalimat), dan level keamanan (SAFE/MODERATE/CAUTION/DANGER).

Return ONLY a valid JSON object. No markdown. No explanation outside JSON.

{
  "productName": "string",
  "brand": "string",
  "zonkScore": number,
  "zonkVerdict": "AMAN | WASPADA | ZONK BANGET",
  "sugarGramsPer100": number,
  "sugarTspPerServing": number,
  "sodiumMgPer100": number,
  "caloriesPer100": number,
  "hiddenSugars": ["list of detected hidden sugar names"],
  "harmfulAdditives": [{"name": "nama bahan kimia (boleh nama teknis)", "risk": "penjelasan risiko dalam Bahasa Indonesia"}],
  "marketingClaims": [{"claim": "teks klaim asli dari kemasan", "verdict": "TRUE | MISLEADING | FALSE", "explanation": "penjelasan dalam Bahasa Indonesia"}],
  "ingredientsBrief": "ringkasan 2 kalimat dalam Bahasa Indonesia untuk konsumen awam",
  "warningMessage": "pesan peringatan dalam Bahasa Indonesia, atau null jika aman",
  "warningTags": ["HIGH_SUGAR", "HIGH_SODIUM", "GREENWASHING", "ALLERGEN_X", "ARTIFICIAL_COLOR"],
  "burnItOff": {
    "worthIt": "YES | NO | MAYBE",
    "worthItReason": "alasan dalam Bahasa Indonesia",
    "sugarSpikeWarning": "peringatan insulin spike dalam Bahasa Indonesia, atau null",
    "exercises": [
      { "name": "nama olahraga dalam Bahasa Indonesia (Jalan Kaki / Lari / Bersepeda / Renang / dll)", "emoji": "string", "durationMinutes": number }
    ]
  },
  "winnerIfComparison": null,
  "confidenceScore": number,
  "ingredients": [
    {"name": "nama teknis/kimia", "humanName": "nama ramah pengguna dalam Bahasa Indonesia", "explanation": "penjelasan 1 kalimat dalam Bahasa Indonesia", "safetyLevel": "SAFE | MODERATE | CAUTION | DANGER"}
  ]
}`

export const MOCK_RESPONSE = {
  productName: "Susu Coklat UHT Rasa Stroberi",
  brand: "FreshKid",
  zonkScore: 74,
  zonkVerdict: "ZONK BANGET",
  sugarGramsPer100: 11.2,
  sugarTspPerServing: 7,
  sodiumMgPer100: 68,
  caloriesPer100: 89,
  hiddenSugars: ["High Fructose Corn Syrup", "Maltodextrin"],
  harmfulAdditives: [
    { name: "Tartrazine (Yellow 5)", risk: "Pewarna buatan yang terkait hiperaktif pada anak" },
    { name: "Sodium Benzoate", risk: "Pengawet yang bereaksi dengan Vitamin C membentuk benzena" }
  ],
  marketingClaims: [
    { claim: "Tinggi Kalsium untuk Pertumbuhan", verdict: "MISLEADING", explanation: "Kalsium ada tapi kadar gula 3x lipat melebihi rekomendasi WHO untuk anak" },
    { claim: "No Artificial Flavor", verdict: "TRUE", explanation: "Tidak ditemukan perisa buatan dalam komposisi" }
  ],
  ingredientsBrief: "Produk ini mengandung 7 sendok teh gula per sajian — jauh melampaui batas harian anak. Klaim 'sehat untuk pertumbuhan' sangat menyesatkan.",
  warningMessage: "⚠️ BERBAHAYA untuk penderita Diabetes dan anak-anak! Kandungan HFCS dan pewarna Tartrazine terdeteksi.",
  warningTags: ["HIGH_SUGAR", "GREENWASHING", "ARTIFICIAL_COLOR"],
  burnItOff: {
    worthIt: "NO",
    worthItReason: "Semua kalorinya dari gula kosong — nol protein, nol serat, tidak memberi rasa kenyang.",
    sugarSpikeWarning: "45g gula akan memicu insulin spike tajam. Jangan konsumsi sebelum tidur atau saat sedentary.",
    exercises: [
      { name: "Jalan Kaki", emoji: "🚶", durationMinutes: 36 },
      { name: "Lari", emoji: "🏃", durationMinutes: 17 },
      { name: "Sepeda Santai", emoji: "🚴", durationMinutes: 30 },
      { name: "Zumba", emoji: "🕺", durationMinutes: 22 }
    ]
  },
  winnerIfComparison: null,
  confidenceScore: 91,
  ingredients: [
    { name: 'High Fructose Corn Syrup', humanName: 'Pemanis Jagung Tinggi Fruktosa', explanation: 'Pemanis cair murah yang memicu resistensi insulin lebih cepat dari gula biasa.', safetyLevel: 'DANGER' },
    { name: 'Maltodextrin', humanName: 'Pati Termodifikasi', explanation: 'Karbohidrat olahan dengan indeks glikemik sangat tinggi, sering menyamar sebagai pengisi makanan.', safetyLevel: 'CAUTION' },
    { name: 'Tartrazine (Yellow 5)', humanName: 'Pewarna Kuning Buatan', explanation: 'Pewarna sintetis yang dikaitkan dengan hiperaktif pada anak dan reaksi alergi.', safetyLevel: 'DANGER' },
    { name: 'Sodium Benzoate', humanName: 'Pengawet Natrium Benzoat', explanation: 'Bereaksi dengan Vitamin C membentuk benzena, senyawa karsinogen potensial.', safetyLevel: 'DANGER' },
    { name: 'Kalsium (Calcium)', humanName: 'Kalsium', explanation: 'Mineral esensial untuk tulang dan gigi, manfaat nyata tapi jumlahnya minor di produk ini.', safetyLevel: 'SAFE' },
    { name: 'Susu Skim (Skim Milk)', humanName: 'Susu Tanpa Lemak', explanation: 'Sumber protein dan kalsium, namun mengandung laktosa yang kurang cocok untuk intoleransi.', safetyLevel: 'MODERATE' },
  ]
}
