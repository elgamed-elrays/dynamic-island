import { Language } from '../types/island';

export interface PrayerCity {
  nameEn: string;
  nameAr: string;
  offsetMin: number; // Relative solar longitude shift in minutes vs Cairo base
}

export interface PrayerGovernorate {
  nameEn: string;
  nameAr: string;
  offsetMin: number; // Relative solar longitude shift in minutes vs Cairo base
  cities?: PrayerCity[];
}

export interface PrayerCountry {
  nameEn: string;
  nameAr: string;
  defaultCityEn: string;
  defaultMethod: string;
  governorates: PrayerGovernorate[];
}

export const PRAYER_COUNTRIES: PrayerCountry[] = [
  {
    nameEn: 'Algeria',
    nameAr: 'الجزائر',
    defaultCityEn: 'Algiers',
    defaultMethod: 'Egyptian Survey',
    governorates: [
      {
        nameEn: 'Adrar',
        nameAr: 'أدرار',
        offsetMin: 118,
        cities: [
          { nameEn: 'Adrar', nameAr: 'أدرار', offsetMin: 118 },
          { nameEn: 'Reggane', nameAr: 'رقان', offsetMin: 117 },
          { nameEn: 'Timimoun', nameAr: 'تيميمون', offsetMin: 117 },
        ],
      },
      {
        nameEn: 'Algiers',
        nameAr: 'الجزائر العاصمة',
        offsetMin: 112,
        cities: [
          { nameEn: 'Algiers', nameAr: 'الجزائر العاصمة', offsetMin: 112 },
          { nameEn: 'Bab El Oued', nameAr: 'باب الوادي', offsetMin: 112 },
          { nameEn: 'El Harrach', nameAr: 'الحراش', offsetMin: 112 },
          { nameEn: 'Rouiba', nameAr: 'الرويبة', offsetMin: 111 },
        ],
      },
      { nameEn: 'Annaba', nameAr: 'عنابة', offsetMin: 94 },
      { nameEn: 'Batna', nameAr: 'باتنة', offsetMin: 100 },
      { nameEn: 'Bejaia', nameAr: 'بجاية', offsetMin: 105 },
      { nameEn: 'Biskra', nameAr: 'بسكرة', offsetMin: 102 },
      { nameEn: 'Blida', nameAr: 'البليدة', offsetMin: 113 },
      { nameEn: 'Constantine', nameAr: 'قسنطينة', offsetMin: 98 },
      { nameEn: 'Oran', nameAr: 'وهران', offsetMin: 127 },
      { nameEn: 'Setif', nameAr: 'سطيف', offsetMin: 103 },
      { nameEn: 'Tlemcen', nameAr: 'تلمسان', offsetMin: 130 },
    ],
  },
  {
    nameEn: 'Bahrain',
    nameAr: 'البحرين',
    defaultCityEn: 'Manama',
    defaultMethod: 'Umm al-Qura',
    governorates: [
      {
        nameEn: 'Capital',
        nameAr: 'العاصمة',
        offsetMin: -22,
        cities: [
          { nameEn: 'Juffair', nameAr: 'الجفير', offsetMin: -22 },
          { nameEn: 'Manama', nameAr: 'المنامة', offsetMin: -22 },
          { nameEn: 'Sitra', nameAr: 'سترة', offsetMin: -22 },
        ],
      },
      {
        nameEn: 'Muharraq',
        nameAr: 'المحرق',
        offsetMin: -23,
        cities: [
          { nameEn: 'Amwaj Islands', nameAr: 'جزر أمواج', offsetMin: -23 },
          { nameEn: 'Hidd', nameAr: 'الحد', offsetMin: -23 },
          { nameEn: 'Muharraq', nameAr: 'المحرق', offsetMin: -23 },
        ],
      },
      {
        nameEn: 'Northern',
        nameAr: 'الشمالية',
        offsetMin: -21,
        cities: [
          { nameEn: 'Budaiya', nameAr: 'البديع', offsetMin: -21 },
          { nameEn: 'Hamad Town', nameAr: 'مدينة حمد', offsetMin: -21 },
          { nameEn: 'Saar', nameAr: 'سار', offsetMin: -21 },
        ],
      },
      {
        nameEn: 'Southern',
        nameAr: 'الجنوبية',
        offsetMin: -22,
        cities: [
          { nameEn: 'Isa Town', nameAr: 'مدينة عيسى', offsetMin: -22 },
          { nameEn: 'Riffa', nameAr: 'الرفاع', offsetMin: -22 },
          { nameEn: 'Zallaq', nameAr: 'الزلاق', offsetMin: -21 },
        ],
      },
    ],
  },
  {
    nameEn: 'Egypt',
    nameAr: 'مصر',
    defaultCityEn: 'Cairo',
    defaultMethod: 'Egyptian Survey',
    governorates: [
      {
        nameEn: 'Alexandria',
        nameAr: 'الإسكندرية',
        offsetMin: 5,
        cities: [
          { nameEn: 'Abu Qir', nameAr: 'أبو قير', offsetMin: 5 },
          { nameEn: 'Agami', nameAr: 'العجمي', offsetMin: 6 },
          { nameEn: 'Alexandria', nameAr: 'الإسكندرية', offsetMin: 5 },
          { nameEn: 'Amreya', nameAr: 'العامرية', offsetMin: 6 },
          { nameEn: 'Borg El Arab', nameAr: 'برج العرب', offsetMin: 7 },
          { nameEn: 'Montaza', nameAr: 'المنتزه', offsetMin: 5 },
          { nameEn: 'New Borg El Arab', nameAr: 'برج العرب الجديدة', offsetMin: 7 },
          { nameEn: 'Sidi Gaber', nameAr: 'سيدي جابر', offsetMin: 5 },
          { nameEn: 'Smouha', nameAr: 'سموحة', offsetMin: 5 },
        ],
      },
      {
        nameEn: 'Aswan',
        nameAr: 'أسوان',
        offsetMin: -7,
        cities: [
          { nameEn: 'Abu Simbel', nameAr: 'أبو سمبل', offsetMin: -1 },
          { nameEn: 'Aswan', nameAr: 'أسوان', offsetMin: -7 },
          { nameEn: 'Daraw', nameAr: 'دراو', offsetMin: -7 },
          { nameEn: 'Edfu', nameAr: 'إدفو', offsetMin: -6 },
          { nameEn: 'El Sebaiya', nameAr: 'السباعية', offsetMin: -6 },
          { nameEn: 'Kom Ombo', nameAr: 'كوم أمبو', offsetMin: -7 },
          { nameEn: 'Nasr El Nuba', nameAr: 'نصر النوبة', offsetMin: -7 },
          { nameEn: 'New Aswan', nameAr: 'أسوان الجديدة', offsetMin: -7 },
        ],
      },
      {
        nameEn: 'Asyut',
        nameAr: 'أسيوط',
        offsetMin: 1,
        cities: [
          { nameEn: 'Abnoub', nameAr: 'أبنوب', offsetMin: 0 },
          { nameEn: 'Abu Tig', nameAr: 'أبو تيج', offsetMin: 0 },
          { nameEn: 'Al Badari', nameAr: 'البداري', offsetMin: -1 },
          { nameEn: 'Al Ghanayem', nameAr: 'الغنايم', offsetMin: 0 },
          { nameEn: 'Al Qusiya', nameAr: 'القوصية', offsetMin: 2 },
          { nameEn: 'Asyut', nameAr: 'أسيوط', offsetMin: 1 },
          { nameEn: 'Dayrout', nameAr: 'ديروط', offsetMin: 2 },
          { nameEn: 'El Fath', nameAr: 'الفتح', offsetMin: 0 },
          { nameEn: 'Manfalut', nameAr: 'منفلوط', offsetMin: 1 },
          { nameEn: 'New Asyut', nameAr: 'أسيوط الجديدة', offsetMin: 0 },
          { nameEn: 'Sahel Selim', nameAr: 'ساحل سليم', offsetMin: 0 },
          { nameEn: 'Sedfa', nameAr: 'صدفا', offsetMin: 0 },
        ],
      },
      {
        nameEn: 'Beheira',
        nameAr: 'البحيرة',
        offsetMin: 3,
        cities: [
          { nameEn: 'Abu El Matamir', nameAr: 'أبو المطامير', offsetMin: 5 },
          { nameEn: 'Abu Hummus', nameAr: 'أبو حمص', offsetMin: 4 },
          { nameEn: 'Badr (Beheira)', nameAr: 'مركز بدر', offsetMin: 2 },
          { nameEn: 'Damanhour', nameAr: 'دمنهور', offsetMin: 3 },
          { nameEn: 'Delengat', nameAr: 'الدلنجات', offsetMin: 3 },
          { nameEn: 'Edko', nameAr: 'إدكو', offsetMin: 4 },
          { nameEn: 'El Mahmoudiyah', nameAr: 'المحمودية', offsetMin: 3 },
          { nameEn: 'El Nubaria', nameAr: 'النوبارية الجديدة', offsetMin: 5 },
          { nameEn: 'El Rahmaniya', nameAr: 'الرحمانية', offsetMin: 2 },
          { nameEn: 'Etay El Barud', nameAr: 'إيتاي البارود', offsetMin: 2 },
          { nameEn: 'Hosh Essa', nameAr: 'حوش عيسى', offsetMin: 4 },
          { nameEn: 'Kafr El Dawwar', nameAr: 'كفر الدوار', offsetMin: 4 },
          { nameEn: 'Kom Hamada', nameAr: 'كوم حمادة', offsetMin: 2 },
          { nameEn: 'Rashid (Rosetta)', nameAr: 'رشيد', offsetMin: 3 },
          { nameEn: 'Shubrakhit', nameAr: 'شبراخيت', offsetMin: 2 },
          { nameEn: 'Wadi El Natrun', nameAr: 'وادي النطرون', offsetMin: 4 },
        ],
      },
      {
        nameEn: 'Beni Suef',
        nameAr: 'بني سويف',
        offsetMin: 1,
        cities: [
          { nameEn: 'Al Fashn', nameAr: 'الفشن', offsetMin: 1 },
          { nameEn: 'Al Wasta', nameAr: 'الواسطى', offsetMin: 1 },
          { nameEn: 'Beba', nameAr: 'ببا', offsetMin: 1 },
          { nameEn: 'Beni Suef', nameAr: 'بني سويف', offsetMin: 1 },
          { nameEn: 'Ehnasia', nameAr: 'إهناسيا', offsetMin: 2 },
          { nameEn: 'Nasser (Boush)', nameAr: 'ناصر (بوش)', offsetMin: 1 },
          { nameEn: 'New Beni Suef', nameAr: 'بني سويف الجديدة', offsetMin: 1 },
          { nameEn: 'Sumusta', nameAr: 'سمسطا', offsetMin: 2 },
        ],
      },
      {
        nameEn: 'Cairo',
        nameAr: 'القاهرة',
        offsetMin: 0,
        cities: [
          { nameEn: '15th of May City', nameAr: '15 مايو', offsetMin: 0 },
          { nameEn: 'Ain Shams', nameAr: 'عين شمس', offsetMin: 0 },
          { nameEn: 'Badr City', nameAr: 'مدينة بدر', offsetMin: -2 },
          { nameEn: 'Cairo', nameAr: 'القاهرة', offsetMin: 0 },
          { nameEn: 'El Marg', nameAr: 'المرج', offsetMin: 0 },
          { nameEn: 'El Rehab', nameAr: 'الرحاب', offsetMin: -1 },
          { nameEn: 'El Shorouk', nameAr: 'الشروق', offsetMin: -1 },
          { nameEn: 'Heliopolis', nameAr: 'مصر الجديدة', offsetMin: 0 },
          { nameEn: 'Helwan', nameAr: 'حلوان', offsetMin: 0 },
          { nameEn: 'Maadi', nameAr: 'المعادي', offsetMin: 0 },
          { nameEn: 'Madinaty', nameAr: 'مدينتي', offsetMin: -1 },
          { nameEn: 'Mokattam', nameAr: 'المقطم', offsetMin: 0 },
          { nameEn: 'Nasr City', nameAr: 'مدينة نصر', offsetMin: 0 },
          { nameEn: 'New Administrative Capital', nameAr: 'العاصمة الإدارية الجديدة', offsetMin: -2 },
          { nameEn: 'New Cairo', nameAr: 'القاهرة الجديدة', offsetMin: -1 },
          { nameEn: 'Shubra', nameAr: 'شبرا', offsetMin: 0 },
          { nameEn: 'Zamalek', nameAr: 'الزمالك', offsetMin: 0 },
        ],
      },
      {
        nameEn: 'Dakahlia',
        nameAr: 'الدقهلية',
        offsetMin: -1,
        cities: [
          { nameEn: 'Aga', nameAr: 'أجا', offsetMin: 0 },
          { nameEn: 'Bani Ubaid', nameAr: 'بني عبيد', offsetMin: -2 },
          { nameEn: 'Belqas', nameAr: 'بلقاس', offsetMin: 0 },
          { nameEn: 'Dekernes', nameAr: 'دكرنس', offsetMin: -2 },
          { nameEn: 'El Gamaliya', nameAr: 'الجمالية', offsetMin: -3 },
          { nameEn: 'El Kurdi', nameAr: 'الكردي', offsetMin: -2 },
          { nameEn: 'El Matareya (Dakahlia)', nameAr: 'المطرية', offsetMin: -3 },
          { nameEn: 'El Senbellawein', nameAr: 'السنبلاوين', offsetMin: -1 },
          { nameEn: 'Gamasa', nameAr: 'جمصة', offsetMin: 0 },
          { nameEn: 'Mansoura', nameAr: 'المنصورة', offsetMin: -1 },
          { nameEn: 'Manzala', nameAr: 'المنزلة', offsetMin: -3 },
          { nameEn: 'Mit Ghamr', nameAr: 'ميت غمر', offsetMin: 0 },
          { nameEn: 'Mit Salsil', nameAr: 'ميت سلسيل', offsetMin: -3 },
          { nameEn: 'Nabaroh', nameAr: 'نبروه', offsetMin: 0 },
          { nameEn: 'Sherbin', nameAr: 'شربين', offsetMin: -1 },
          { nameEn: 'Talkha', nameAr: 'طلخا', offsetMin: -1 },
          { nameEn: 'Timay El Imdid', nameAr: 'تمي الأمديد', offsetMin: -1 },
        ],
      },
      {
        nameEn: 'Damietta',
        nameAr: 'دمياط',
        offsetMin: -2,
        cities: [
          { nameEn: 'Damietta', nameAr: 'دمياط', offsetMin: -2 },
          { nameEn: 'El Zarqa', nameAr: 'الزرقا', offsetMin: -2 },
          { nameEn: 'Ezbet El Borg', nameAr: 'عزبة البرج', offsetMin: -2 },
          { nameEn: 'Faraskur', nameAr: 'فارسكور', offsetMin: -2 },
          { nameEn: 'Kafr El Battikh', nameAr: 'كفر البطيخ', offsetMin: -2 },
          { nameEn: 'Kafr Saad', nameAr: 'كفر سعد', offsetMin: -2 },
          { nameEn: 'New Damietta', nameAr: 'دمياط الجديدة', offsetMin: -1 },
          { nameEn: 'Ras El Bar', nameAr: 'رأس البر', offsetMin: -2 },
        ],
      },
      {
        nameEn: 'Faiyum',
        nameAr: 'الفيوم',
        offsetMin: 2,
        cities: [
          { nameEn: 'Etsa', nameAr: 'إطسا', offsetMin: 2 },
          { nameEn: 'Faiyum', nameAr: 'الفيوم', offsetMin: 2 },
          { nameEn: 'Ibshaway', nameAr: 'إبشواي', offsetMin: 3 },
          { nameEn: 'New Faiyum', nameAr: 'الفيوم الجديدة', offsetMin: 2 },
          { nameEn: 'Sinnuris', nameAr: 'سنورس', offsetMin: 2 },
          { nameEn: 'Tamiya', nameAr: 'طامية', offsetMin: 1 },
          { nameEn: 'Yusuf El Seddik', nameAr: 'يوسف الصديق', offsetMin: 3 },
        ],
      },
      {
        nameEn: 'Gharbia',
        nameAr: 'الغربية',
        offsetMin: 1,
        cities: [
          { nameEn: 'Basyoun', nameAr: 'بسيون', offsetMin: 2 },
          { nameEn: 'El Mahalla El Kubra', nameAr: 'المحلة الكبرى', offsetMin: 1 },
          { nameEn: 'El Santa', nameAr: 'السنطة', offsetMin: 0 },
          { nameEn: 'Kafr El Zayat', nameAr: 'كفر الزيات', offsetMin: 2 },
          { nameEn: 'Qutour', nameAr: 'قطور', offsetMin: 1 },
          { nameEn: 'Samannoud', nameAr: 'سمنود', offsetMin: 0 },
          { nameEn: 'Tanta', nameAr: 'طنطا', offsetMin: 1 },
          { nameEn: 'Zifta', nameAr: 'زفتى', offsetMin: 0 },
        ],
      },
      {
        nameEn: 'Giza',
        nameAr: 'الجيزة',
        offsetMin: 0,
        cities: [
          { nameEn: '6th of October', nameAr: '6 أكتوبر', offsetMin: 1 },
          { nameEn: 'Al Ayyat', nameAr: 'العياط', offsetMin: 0 },
          { nameEn: 'Al Badrashein', nameAr: 'البدرشين', offsetMin: 0 },
          { nameEn: 'Atfih', nameAr: 'أطفيح', offsetMin: 0 },
          { nameEn: 'Bahariya Oasis', nameAr: 'الواحات البحرية', offsetMin: 9 },
          { nameEn: 'Dokki', nameAr: 'الدقي', offsetMin: 0 },
          { nameEn: 'El Hawamdeya', nameAr: 'الحوامدية', offsetMin: 0 },
          { nameEn: 'El Saff', nameAr: 'الصف', offsetMin: 0 },
          { nameEn: 'Giza', nameAr: 'الجيزة', offsetMin: 0 },
          { nameEn: 'Hadayek October', nameAr: 'حدائق أكتوبر', offsetMin: 1 },
          { nameEn: 'Haram', nameAr: 'الهرم', offsetMin: 0 },
          { nameEn: 'Kerdasa', nameAr: 'كرداسة', offsetMin: 1 },
          { nameEn: 'Mohandessin', nameAr: 'المهندسين', offsetMin: 0 },
          { nameEn: 'New Sphinx', nameAr: 'سفنكس الجديدة', offsetMin: 2 },
          { nameEn: 'Osim', nameAr: 'أوسيم', offsetMin: 0 },
          { nameEn: 'Sheikh Zayed', nameAr: 'الشيخ زايد', offsetMin: 1 },
        ],
      },
      {
        nameEn: 'Ismailia',
        nameAr: 'الإسماعيلية',
        offsetMin: -4,
        cities: [
          { nameEn: 'Abu Suweir', nameAr: 'أبو صوير', offsetMin: -4 },
          { nameEn: 'El Qantara East', nameAr: 'القنطرة شرق', offsetMin: -5 },
          { nameEn: 'El Qantara West', nameAr: 'القنطرة غرب', offsetMin: -4 },
          { nameEn: 'El Tal El Kebir', nameAr: 'التل الكبير', offsetMin: -3 },
          { nameEn: 'Fayed', nameAr: 'فايد', offsetMin: -4 },
          { nameEn: 'Ismailia', nameAr: 'الإسماعيلية', offsetMin: -4 },
          { nameEn: 'Qassasin', nameAr: 'القصاصين', offsetMin: -3 },
        ],
      },
      {
        nameEn: 'Kafr El Sheikh',
        nameAr: 'كفر الشيخ',
        offsetMin: 1,
        cities: [
          { nameEn: 'Baltim', nameAr: 'بلطيم', offsetMin: 1 },
          { nameEn: 'Biyala', nameAr: 'بيلا', offsetMin: 1 },
          { nameEn: 'Burullus', nameAr: 'البرلس', offsetMin: 1 },
          { nameEn: 'Desouk', nameAr: 'دسوق', offsetMin: 2 },
          { nameEn: 'El Hamoul', nameAr: 'الحامول', offsetMin: 1 },
          { nameEn: 'El Reyad', nameAr: 'الرياض', offsetMin: 1 },
          { nameEn: 'Fowa', nameAr: 'فوه', offsetMin: 3 },
          { nameEn: 'Kafr El Sheikh', nameAr: 'كفر الشيخ', offsetMin: 1 },
          { nameEn: 'Metoubes', nameAr: 'مطوبس', offsetMin: 3 },
          { nameEn: 'Qallin', nameAr: 'قلين', offsetMin: 2 },
          { nameEn: 'Sidi Salem', nameAr: 'سيدي سالم', offsetMin: 2 },
        ],
      },
      {
        nameEn: 'Luxor',
        nameAr: 'الأقصر',
        offsetMin: -6,
        cities: [
          { nameEn: 'Armant', nameAr: 'أرمنت', offsetMin: -5 },
          { nameEn: 'El Bayadiya', nameAr: 'البياضية', offsetMin: -6 },
          { nameEn: 'El Tod', nameAr: 'الطود', offsetMin: -6 },
          { nameEn: 'El Zeiniya', nameAr: 'الزينية', offsetMin: -6 },
          { nameEn: 'Esna', nameAr: 'إسنا', offsetMin: -5 },
          { nameEn: 'Luxor', nameAr: 'الأقصر', offsetMin: -6 },
          { nameEn: 'New Tiba', nameAr: 'طيبة الجديدة', offsetMin: -6 },
          { nameEn: 'Qurna', nameAr: 'القرنة', offsetMin: -5 },
        ],
      },
      {
        nameEn: 'Matrouh',
        nameAr: 'مطروح',
        offsetMin: 16,
        cities: [
          { nameEn: 'Dabaa', nameAr: 'الضبعة', offsetMin: 11 },
          { nameEn: 'El Alamein', nameAr: 'العلمين', offsetMin: 9 },
          { nameEn: 'El Hammam', nameAr: 'الحمام', offsetMin: 8 },
          { nameEn: 'El Negila', nameAr: 'النجيلة', offsetMin: 18 },
          { nameEn: 'Marsa Matrouh', nameAr: 'مرسى مطروح', offsetMin: 16 },
          { nameEn: 'New Alamein', nameAr: 'العلمين الجديدة', offsetMin: 9 },
          { nameEn: 'Salloum', nameAr: 'السلوم', offsetMin: 24 },
          { nameEn: 'Sidi Barrani', nameAr: 'سيدي براني', offsetMin: 21 },
          { nameEn: 'Siwa Oasis', nameAr: 'سيوة', offsetMin: 23 },
        ],
      },
      {
        nameEn: 'Minya',
        nameAr: 'المنيا',
        offsetMin: 2,
        cities: [
          { nameEn: 'Abu Qurqas', nameAr: 'أبو قرقاص', offsetMin: 2 },
          { nameEn: 'Beni Mazar', nameAr: 'بني مزار', offsetMin: 2 },
          { nameEn: 'Deir Mawas', nameAr: 'دير مواس', offsetMin: 2 },
          { nameEn: 'El Edwa', nameAr: 'العدوة', offsetMin: 3 },
          { nameEn: 'Maghagha', nameAr: 'مغاغة', offsetMin: 2 },
          { nameEn: 'Mallawi', nameAr: 'ملوي', offsetMin: 2 },
          { nameEn: 'Matay', nameAr: 'مطاي', offsetMin: 2 },
          { nameEn: 'Minya', nameAr: 'المنيا', offsetMin: 2 },
          { nameEn: 'New Minya', nameAr: 'المنيا الجديدة', offsetMin: 2 },
          { nameEn: 'Samalut', nameAr: 'سمالوط', offsetMin: 2 },
        ],
      },
      {
        nameEn: 'Monufia',
        nameAr: 'المنوفية',
        offsetMin: 1,
        cities: [
          { nameEn: 'Ashmoun', nameAr: 'أشمون', offsetMin: 1 },
          { nameEn: 'Bagour', nameAr: 'الباجور', offsetMin: 1 },
          { nameEn: 'Birket El Sab', nameAr: 'بركة السبع', offsetMin: 1 },
          { nameEn: 'El Shohada', nameAr: 'الشهداء', offsetMin: 1 },
          { nameEn: 'Menouf', nameAr: 'منوف', offsetMin: 1 },
          { nameEn: 'Quesna', nameAr: 'قويسنا', offsetMin: 0 },
          { nameEn: 'Sadat City', nameAr: 'مدينة السادات', offsetMin: 3 },
          { nameEn: 'Sers El Layan', nameAr: 'سرس الليان', offsetMin: 1 },
          { nameEn: 'Shibin El Kom', nameAr: 'شبين الكوم', offsetMin: 1 },
          { nameEn: 'Tala', nameAr: 'تلا', offsetMin: 1 },
        ],
      },
      {
        nameEn: 'New Valley',
        nameAr: 'الوادي الجديد',
        offsetMin: 12,
        cities: [
          { nameEn: 'Balat', nameAr: 'بلاط', offsetMin: 8 },
          { nameEn: 'Dakhla (Mut)', nameAr: 'الداخلة', offsetMin: 10 },
          { nameEn: 'Farafra', nameAr: 'الفرافرة', offsetMin: 13 },
          { nameEn: 'Kharga', nameAr: 'الخارجة', offsetMin: 7 },
          { nameEn: 'Paris Oasis', nameAr: 'باريس', offsetMin: 6 },
        ],
      },
      {
        nameEn: 'North Sinai',
        nameAr: 'شمال سيناء',
        offsetMin: -10,
        cities: [
          { nameEn: 'Arish', nameAr: 'العريش', offsetMin: -10 },
          { nameEn: 'Bir El Abd', nameAr: 'بئر العبد', offsetMin: -8 },
          { nameEn: 'El Hasana', nameAr: 'الحسنة', offsetMin: -10 },
          { nameEn: 'Nakhl', nameAr: 'نخل', offsetMin: -10 },
          { nameEn: 'Rafah (Sinai)', nameAr: 'رفح', offsetMin: -12 },
          { nameEn: 'Sheikh Zuweid', nameAr: 'الشيخ زويد', offsetMin: -11 },
        ],
      },
      {
        nameEn: 'Port Said',
        nameAr: 'بورسعيد',
        offsetMin: -4,
        cities: [
          { nameEn: 'Port Fouad', nameAr: 'بورفؤاد', offsetMin: -4 },
          { nameEn: 'Port Said', nameAr: 'بورسعيد', offsetMin: -4 },
          { nameEn: 'West Port Said', nameAr: 'غرب بورسعيد', offsetMin: -4 },
        ],
      },
      {
        nameEn: 'Qalyubia',
        nameAr: 'القليوبية',
        offsetMin: 0,
        cities: [
          { nameEn: 'Banha', nameAr: 'بنها', offsetMin: 0 },
          { nameEn: 'El Khanka', nameAr: 'الخانكة', offsetMin: 0 },
          { nameEn: 'El Qanatir El Khayriya', nameAr: 'القناطر الخيرية', offsetMin: 0 },
          { nameEn: 'Kafr Shukr', nameAr: 'كفر شكر', offsetMin: 0 },
          { nameEn: 'Khosous', nameAr: 'الخصوص', offsetMin: 0 },
          { nameEn: 'Obour', nameAr: 'العبور', offsetMin: -1 },
          { nameEn: 'Qaha', nameAr: 'قها', offsetMin: 0 },
          { nameEn: 'Qalyub', nameAr: 'قليوب', offsetMin: 0 },
          { nameEn: 'Shibin El Qanater', nameAr: 'شبين القناطر', offsetMin: 0 },
          { nameEn: 'Shubra El Kheima', nameAr: 'شبرا الخيمة', offsetMin: 0 },
          { nameEn: 'Toukh', nameAr: 'طوخ', offsetMin: 0 },
        ],
      },
      {
        nameEn: 'Qena',
        nameAr: 'قنا',
        offsetMin: -6,
        cities: [
          { nameEn: 'Abu Tesht', nameAr: 'أبو تشت', offsetMin: -4 },
          { nameEn: 'Dishna', nameAr: 'دشنا', offsetMin: -5 },
          { nameEn: 'El Waqf', nameAr: 'الوقف', offsetMin: -5 },
          { nameEn: 'Farshout', nameAr: 'فرشوط', offsetMin: -4 },
          { nameEn: 'Nag Hammadi', nameAr: 'نجع حمادي', offsetMin: -4 },
          { nameEn: 'Naqada', nameAr: 'نقادة', offsetMin: -6 },
          { nameEn: 'New Qena', nameAr: 'قنا الجديدة', offsetMin: -6 },
          { nameEn: 'Qena', nameAr: 'قنا', offsetMin: -6 },
          { nameEn: 'Qift', nameAr: 'قفط', offsetMin: -6 },
          { nameEn: 'Qus', nameAr: 'قوص', offsetMin: -6 },
        ],
      },
      {
        nameEn: 'Red Sea',
        nameAr: 'البحر الأحمر',
        offsetMin: -10,
        cities: [
          { nameEn: 'El Gouna', nameAr: 'الجونة', offsetMin: -10 },
          { nameEn: 'El Qoseir', nameAr: 'القصير', offsetMin: -12 },
          { nameEn: 'Halayeb', nameAr: 'حلايب', offsetMin: -20 },
          { nameEn: 'Hurghada', nameAr: 'الغردقة', offsetMin: -10 },
          { nameEn: 'Marsa Alam', nameAr: 'مرسى علم', offsetMin: -14 },
          { nameEn: 'Ras Gharib', nameAr: 'رأس غارب', offsetMin: -7 },
          { nameEn: 'Safaga', nameAr: 'سفاجا', offsetMin: -11 },
          { nameEn: 'Shalateen', nameAr: 'شلاتين', offsetMin: -17 },
        ],
      },
      {
        nameEn: 'Sharqia',
        nameAr: 'الشرقية',
        offsetMin: -1,
        cities: [
          { nameEn: '10th of Ramadan', nameAr: 'العاشر من رمضان', offsetMin: -2 },
          { nameEn: 'Abu Hammad', nameAr: 'أبو حماد', offsetMin: -2 },
          { nameEn: 'Abu Kabir', nameAr: 'أبو كبير', offsetMin: -1 },
          { nameEn: 'Al Husseiniya', nameAr: 'الحسينية', offsetMin: -3 },
          { nameEn: 'Awlad Saqr', nameAr: 'أولاد صقر', offsetMin: -2 },
          { nameEn: 'Belbeis', nameAr: 'بلبيس', offsetMin: -1 },
          { nameEn: 'Deirb Negm', nameAr: 'ديرب نجم', offsetMin: -1 },
          { nameEn: 'El Ibrahimiya', nameAr: 'الإبراهيمية', offsetMin: -1 },
          { nameEn: 'El Qurein', nameAr: 'القرين', offsetMin: -2 },
          { nameEn: 'Faqous', nameAr: 'فاقوس', offsetMin: -2 },
          { nameEn: 'Hihya', nameAr: 'ههيا', offsetMin: -1 },
          { nameEn: 'Kafr Saqr', nameAr: 'كفر صقر', offsetMin: -2 },
          { nameEn: 'Mashtoul El Souk', nameAr: 'مشتول السوق', offsetMin: -1 },
          { nameEn: 'Minya El Qamh', nameAr: 'منيا القمح', offsetMin: -1 },
          { nameEn: 'New Salhia', nameAr: 'الصالحية الجديدة', offsetMin: -3 },
          { nameEn: 'Zagazig', nameAr: 'الزقازيق', offsetMin: -1 },
        ],
      },
      {
        nameEn: 'Sohag',
        nameAr: 'سوهاج',
        offsetMin: -2,
        cities: [
          { nameEn: 'Akhmim', nameAr: 'أخميم', offsetMin: -2 },
          { nameEn: 'Al Balyana', nameAr: 'البلينا', offsetMin: -3 },
          { nameEn: 'Al Maragha', nameAr: 'المراغة', offsetMin: -2 },
          { nameEn: 'Dar El Salam', nameAr: 'دار السلام', offsetMin: -3 },
          { nameEn: 'El Monsha', nameAr: 'المنشأة', offsetMin: -2 },
          { nameEn: 'Girga', nameAr: 'جرجا', offsetMin: -3 },
          { nameEn: 'Juhayna', nameAr: 'جهينة', offsetMin: -1 },
          { nameEn: 'New Sohag', nameAr: 'سوهاج الجديدة', offsetMin: -2 },
          { nameEn: 'Saqulta', nameAr: 'ساقلتة', offsetMin: -2 },
          { nameEn: 'Sohag', nameAr: 'سوهاج', offsetMin: -2 },
          { nameEn: 'Tahta', nameAr: 'طهطا', offsetMin: -1 },
          { nameEn: 'Tima', nameAr: 'طما', offsetMin: -1 },
        ],
      },
      {
        nameEn: 'South Sinai',
        nameAr: 'جنوب سيناء',
        offsetMin: -11,
        cities: [
          { nameEn: 'Abu Rudeis', nameAr: 'أبو رديس', offsetMin: -9 },
          { nameEn: 'Abu Zenima', nameAr: 'أبو زنيمة', offsetMin: -9 },
          { nameEn: 'Dahab', nameAr: 'دهب', offsetMin: -13 },
          { nameEn: 'El Tor', nameAr: 'الطور', offsetMin: -10 },
          { nameEn: 'Nuweiba', nameAr: 'نويبع', offsetMin: -13 },
          { nameEn: 'Ras Sedr', nameAr: 'رأس سدر', offsetMin: -7 },
          { nameEn: 'Saint Catherine', nameAr: 'سانت كاترين', offsetMin: -11 },
          { nameEn: 'Sharm El Sheikh', nameAr: 'شرم الشيخ', offsetMin: -12 },
          { nameEn: 'Taba', nameAr: 'طابا', offsetMin: -14 },
        ],
      },
      {
        nameEn: 'Suez',
        nameAr: 'السويس',
        offsetMin: -5,
        cities: [
          { nameEn: 'Ain Sokhna', nameAr: 'العين السخنة', offsetMin: -5 },
          { nameEn: 'Al Arbaeen', nameAr: 'الأربعين', offsetMin: -5 },
          { nameEn: 'Ataqah', nameAr: 'عتاقة', offsetMin: -5 },
          { nameEn: 'Faisal (Suez)', nameAr: 'حي فيصل', offsetMin: -5 },
          { nameEn: 'Suez', nameAr: 'السويس', offsetMin: -5 },
        ],
      },
    ],
  },
  {
    nameEn: 'France',
    nameAr: 'فرنسا',
    defaultCityEn: 'Paris',
    defaultMethod: 'ISNA',
    governorates: [
      { nameEn: 'Bordeaux', nameAr: 'بوردو', offsetMin: 118 },
      { nameEn: 'Lille', nameAr: 'ليل', offsetMin: 102 },
      { nameEn: 'Lyon', nameAr: 'ليون', offsetMin: 95 },
      { nameEn: 'Marseille', nameAr: 'مارسيليا', offsetMin: 92 },
      { nameEn: 'Nice', nameAr: 'نيس', offsetMin: 86 },
      { nameEn: 'Paris', nameAr: 'باريس', offsetMin: 105 },
      { nameEn: 'Strasbourg', nameAr: 'ستراسبورغ', offsetMin: 84 },
      { nameEn: 'Toulouse', nameAr: 'تولوز', offsetMin: 110 },
    ],
  },
  {
    nameEn: 'Germany',
    nameAr: 'ألمانيا',
    defaultCityEn: 'Berlin',
    defaultMethod: 'ISNA',
    governorates: [
      { nameEn: 'Berlin', nameAr: 'برلين', offsetMin: 60 },
      { nameEn: 'Cologne', nameAr: 'كولونيا', offsetMin: 86 },
      { nameEn: 'Dortmund', nameAr: 'دورتموند', offsetMin: 84 },
      { nameEn: 'Dresden', nameAr: 'دريسدن', offsetMin: 59 },
      { nameEn: 'Dusseldorf', nameAr: 'دوسلدورف', offsetMin: 87 },
      { nameEn: 'Frankfurt', nameAr: 'فرانكفورت', offsetMin: 79 },
      { nameEn: 'Hamburg', nameAr: 'هامبورغ', offsetMin: 74 },
      { nameEn: 'Munich', nameAr: 'ميونخ', offsetMin: 68 },
      { nameEn: 'Stuttgart', nameAr: 'شتوتغارت', offsetMin: 77 },
    ],
  },
  {
    nameEn: 'Indonesia',
    nameAr: 'إندونيسيا',
    defaultCityEn: 'Jakarta',
    defaultMethod: 'Kemenag RI',
    governorates: [
      { nameEn: 'Aceh', nameAr: 'آتشيه', offsetMin: -8 },
      { nameEn: 'Bali', nameAr: 'بالي', offsetMin: -42 },
      { nameEn: 'Bandung', nameAr: 'باندونغ', offsetMin: -34 },
      { nameEn: 'Jakarta', nameAr: 'جاكرتا', offsetMin: -32 },
      { nameEn: 'Makassar', nameAr: 'ماكاسار', offsetMin: -54 },
      { nameEn: 'Medan', nameAr: 'ميدان', offsetMin: -18 },
      { nameEn: 'Semarang', nameAr: 'سمارانغ', offsetMin: -38 },
      { nameEn: 'Surabaya', nameAr: 'سورابايا', offsetMin: -44 },
      { nameEn: 'Yogyakarta', nameAr: 'يوغياكارتا', offsetMin: -39 },
    ],
  },
  {
    nameEn: 'Iraq',
    nameAr: 'العراق',
    defaultCityEn: 'Baghdad',
    defaultMethod: 'Umm al-Qura',
    governorates: [
      {
        nameEn: 'Al Anbar',
        nameAr: 'الأنبار',
        offsetMin: -10,
        cities: [
          { nameEn: 'Fallujah', nameAr: 'الفلوجة', offsetMin: -11 },
          { nameEn: 'Ramadi', nameAr: 'الرمادي', offsetMin: -10 },
        ],
      },
      { nameEn: 'Al Muthanna', nameAr: 'المثنى', offsetMin: -16 },
      { nameEn: 'Al-Qadisiyyah', nameAr: 'القادسية', offsetMin: -15 },
      { nameEn: 'Babylon', nameAr: 'بابل', offsetMin: -14 },
      { nameEn: 'Baghdad', nameAr: 'بغداد', offsetMin: -13 },
      { nameEn: 'Basra', nameAr: 'البصرة', offsetMin: -25 },
      { nameEn: 'Dhi Qar', nameAr: 'ذي قار', offsetMin: -20 },
      { nameEn: 'Diyala', nameAr: 'ديالى', offsetMin: -15 },
      { nameEn: 'Duhok', nameAr: 'دهوك', offsetMin: -8 },
      { nameEn: 'Erbil', nameAr: 'أربيل', offsetMin: -12 },
      { nameEn: 'Karbala', nameAr: 'كربلاء', offsetMin: -12 },
      { nameEn: 'Kirkuk', nameAr: 'كركوك', offsetMin: -13 },
      { nameEn: 'Maysan', nameAr: 'ميسان', offsetMin: -23 },
      { nameEn: 'Najaf', nameAr: 'النجف', offsetMin: -13 },
      { nameEn: 'Nineveh (Mosul)', nameAr: 'نينوى (الموصل)', offsetMin: -9 },
      { nameEn: 'Saladin', nameAr: 'صلاح الدين', offsetMin: -12 },
      { nameEn: 'Sulaymaniyah', nameAr: 'السليمانية', offsetMin: -17 },
      { nameEn: 'Wasit', nameAr: 'واسط', offsetMin: -18 },
    ],
  },
  {
    nameEn: 'Jordan',
    nameAr: 'الأردن',
    defaultCityEn: 'Amman',
    defaultMethod: 'Egyptian Survey',
    governorates: [
      { nameEn: 'Ajloun', nameAr: 'عجلون', offsetMin: -12 },
      { nameEn: 'Amman', nameAr: 'عمان', offsetMin: -13 },
      { nameEn: 'Aqaba', nameAr: 'العقبة', offsetMin: -10 },
      { nameEn: 'Balqa', nameAr: 'البلقاء', offsetMin: -12 },
      { nameEn: 'Irbid', nameAr: 'إربد', offsetMin: -13 },
      { nameEn: 'Jerash', nameAr: 'جرش', offsetMin: -13 },
      { nameEn: 'Karak', nameAr: 'الكرك', offsetMin: -12 },
      { nameEn: 'Maan', nameAr: 'معان', offsetMin: -12 },
      { nameEn: 'Madaba', nameAr: 'مأدبا', offsetMin: -12 },
      { nameEn: 'Mafraq', nameAr: 'المفرق', offsetMin: -15 },
      { nameEn: 'Tafilah', nameAr: 'الطفيلة', offsetMin: -11 },
      { nameEn: 'Zarqa', nameAr: 'الزرقاء', offsetMin: -14 },
    ],
  },
  {
    nameEn: 'Kuwait',
    nameAr: 'الكويت',
    defaultCityEn: 'Kuwait City',
    defaultMethod: 'Umm al-Qura',
    governorates: [
      { nameEn: 'Ahmadi', nameAr: 'الأحمدي', offsetMin: -26 },
      {
        nameEn: 'Capital',
        nameAr: 'العاصمة',
        offsetMin: -27,
        cities: [
          { nameEn: 'Kuwait City', nameAr: 'مدينة الكويت', offsetMin: -27 },
          { nameEn: 'Sharq', nameAr: 'شرق', offsetMin: -27 },
        ],
      },
      { nameEn: 'Farwaniya', nameAr: 'الفروانية', offsetMin: -26 },
      {
        nameEn: 'Hawalli',
        nameAr: 'حولي',
        offsetMin: -27,
        cities: [
          { nameEn: 'Hawalli', nameAr: 'حولي', offsetMin: -27 },
          { nameEn: 'Salmiya', nameAr: 'السالمية', offsetMin: -27 },
        ],
      },
      { nameEn: 'Jahra', nameAr: 'الجهراء', offsetMin: -25 },
      { nameEn: 'Mubarak Al-Kabeer', nameAr: 'مبارك الكبير', offsetMin: -27 },
    ],
  },
  {
    nameEn: 'Lebanon',
    nameAr: 'لبنان',
    defaultCityEn: 'Beirut',
    defaultMethod: 'Egyptian Survey',
    governorates: [
      { nameEn: 'Akkar', nameAr: 'عكار', offsetMin: -18 },
      { nameEn: 'Baalbek-Hermel', nameAr: 'بعلبك الهرمل', offsetMin: -19 },
      { nameEn: 'Beirut', nameAr: 'بيروت', offsetMin: -15 },
      { nameEn: 'Beqaa', nameAr: 'البقاع', offsetMin: -17 },
      { nameEn: 'Mount Lebanon', nameAr: 'جبل لبنان', offsetMin: -16 },
      { nameEn: 'Nabatieh', nameAr: 'النبطية', offsetMin: -15 },
      { nameEn: 'North Lebanon', nameAr: 'الشمال', offsetMin: -17 },
      { nameEn: 'South Lebanon', nameAr: 'الجنوب', offsetMin: -14 },
    ],
  },
  {
    nameEn: 'Libya',
    nameAr: 'ليبيا',
    defaultCityEn: 'Tripoli',
    defaultMethod: 'Egyptian Survey',
    governorates: [
      { nameEn: 'Al Bayda', nameAr: 'البيضاء', offsetMin: 36 },
      { nameEn: 'Benghazi', nameAr: 'بنغازي', offsetMin: 44 },
      { nameEn: 'Derna', nameAr: 'درنة', offsetMin: 34 },
      { nameEn: 'Misrata', nameAr: 'مصراتة', offsetMin: 64 },
      { nameEn: 'Sabha', nameAr: 'سبها', offsetMin: 66 },
      { nameEn: 'Sirte', nameAr: 'سرت', offsetMin: 58 },
      { nameEn: 'Tobruk', nameAr: 'طبرق', offsetMin: 28 },
      { nameEn: 'Tripoli', nameAr: 'طرابلس', offsetMin: 72 },
      { nameEn: 'Zawiya', nameAr: 'الزاوية', offsetMin: 74 },
    ],
  },
  {
    nameEn: 'Malaysia',
    nameAr: 'ماليزيا',
    defaultCityEn: 'Kuala Lumpur',
    defaultMethod: 'Kemenag RI',
    governorates: [
      { nameEn: 'Johor', nameAr: 'جوهر', offsetMin: -24 },
      { nameEn: 'Kedah', nameAr: 'قدح', offsetMin: -18 },
      { nameEn: 'Kelantan', nameAr: 'كلنتن', offsetMin: -26 },
      { nameEn: 'Kuala Lumpur', nameAr: 'كوالالمبور', offsetMin: -20 },
      { nameEn: 'Melaka', nameAr: 'ملقا', offsetMin: -22 },
      { nameEn: 'Pahang', nameAr: 'بهانج', offsetMin: -25 },
      { nameEn: 'Penang', nameAr: 'بينانغ', offsetMin: -17 },
      { nameEn: 'Perak', nameAr: 'بيراك', offsetMin: -19 },
      { nameEn: 'Sabah', nameAr: 'صباح', offsetMin: -54 },
      { nameEn: 'Sarawak', nameAr: 'سراوق', offsetMin: -42 },
      { nameEn: 'Selangor', nameAr: 'سيلانغور', offsetMin: -20 },
      { nameEn: 'Terengganu', nameAr: 'ترينجانو', offsetMin: -28 },
    ],
  },
  {
    nameEn: 'Morocco',
    nameAr: 'المغرب',
    defaultCityEn: 'Rabat',
    defaultMethod: 'Egyptian Survey',
    governorates: [
      { nameEn: 'Agadir', nameAr: 'أكادير', offsetMin: 155 },
      { nameEn: 'Casablanca', nameAr: 'الدار البيضاء', offsetMin: 147 },
      { nameEn: 'Fez', nameAr: 'فاس', offsetMin: 138 },
      { nameEn: 'Kenitra', nameAr: 'القنيطرة', offsetMin: 144 },
      { nameEn: 'Marrakesh', nameAr: 'مراكش', offsetMin: 149 },
      { nameEn: 'Meknes', nameAr: 'مكناس', offsetMin: 140 },
      { nameEn: 'Oujda', nameAr: 'وجدة', offsetMin: 126 },
      { nameEn: 'Rabat', nameAr: 'الرباط', offsetMin: 145 },
      { nameEn: 'Tangier', nameAr: 'طنجة', offsetMin: 141 },
      { nameEn: 'Tetouan', nameAr: 'تطوان', offsetMin: 139 },
    ],
  },
  {
    nameEn: 'Oman',
    nameAr: 'عُمان',
    defaultCityEn: 'Muscat',
    defaultMethod: 'Umm al-Qura',
    governorates: [
      {
        nameEn: 'Ad Dakhiliyah',
        nameAr: 'الداخلية',
        offsetMin: -40,
        cities: [
          { nameEn: 'Bahla', nameAr: 'بهلاء', offsetMin: -39 },
          { nameEn: 'Nizwa', nameAr: 'نزوى', offsetMin: -40 },
        ],
      },
      { nameEn: 'Ad Dhahirah', nameAr: 'الظاهرة', offsetMin: -36 },
      {
        nameEn: 'Al Batinah North',
        nameAr: 'شمال الباطنة',
        offsetMin: -38,
        cities: [
          { nameEn: 'Shinas', nameAr: 'شناص', offsetMin: -37 },
          { nameEn: 'Sohar', nameAr: 'صحار', offsetMin: -38 },
        ],
      },
      { nameEn: 'Al Batinah South', nameAr: 'جنوب الباطنة', offsetMin: -40 },
      { nameEn: 'Al Buraimi', nameAr: 'البريمي', offsetMin: -35 },
      { nameEn: 'Al Wusta', nameAr: 'الوسطى', offsetMin: -39 },
      { nameEn: 'Ash Sharqiyah North', nameAr: 'شمال الشرقية', offsetMin: -44 },
      {
        nameEn: 'Ash Sharqiyah South',
        nameAr: 'جنوب الشرقية',
        offsetMin: -46,
        cities: [{ nameEn: 'Sur', nameAr: 'صور', offsetMin: -46 }],
      },
      {
        nameEn: 'Dhofar',
        nameAr: 'ظفار',
        offsetMin: -32,
        cities: [{ nameEn: 'Salalah', nameAr: 'صلالة', offsetMin: -32 }],
      },
      { nameEn: 'Musandam', nameAr: 'مسندم', offsetMin: -36 },
      { nameEn: 'Muscat', nameAr: 'مسقط', offsetMin: -43 },
    ],
  },
  {
    nameEn: 'Palestine',
    nameAr: 'فلسطين',
    defaultCityEn: 'Jerusalem',
    defaultMethod: 'Egyptian Survey',
    governorates: [
      { nameEn: 'Bethlehem', nameAr: 'بيت لحم', offsetMin: -11 },
      { nameEn: 'Deir al-Balah', nameAr: 'دير البلح', offsetMin: -9 },
      { nameEn: 'Gaza', nameAr: 'غزة', offsetMin: -9 },
      { nameEn: 'Hebron', nameAr: 'الخليل', offsetMin: -11 },
      { nameEn: 'Jenin', nameAr: 'جنين', offsetMin: -12 },
      { nameEn: 'Jericho', nameAr: 'أريحا', offsetMin: -12 },
      { nameEn: 'Jerusalem', nameAr: 'القدس', offsetMin: -11 },
      { nameEn: 'Khan Yunis', nameAr: 'خان يونس', offsetMin: -8 },
      { nameEn: 'Nablus', nameAr: 'نابلس', offsetMin: -12 },
      { nameEn: 'North Gaza', nameAr: 'شمال غزة', offsetMin: -9 },
      { nameEn: 'Qalqilya', nameAr: 'قلقيلية', offsetMin: -11 },
      { nameEn: 'Rafah', nameAr: 'رفح', offsetMin: -8 },
      { nameEn: 'Ramallah & Al-Bireh', nameAr: 'رام الله والبيرة', offsetMin: -11 },
      { nameEn: 'Salfit', nameAr: 'سلفيت', offsetMin: -11 },
      { nameEn: 'Tubas', nameAr: 'طوباس', offsetMin: -12 },
      { nameEn: 'Tulkarm', nameAr: 'طولكرم', offsetMin: -11 },
    ],
  },
  {
    nameEn: 'Qatar',
    nameAr: 'قطر',
    defaultCityEn: 'Doha',
    defaultMethod: 'Umm al-Qura',
    governorates: [
      { nameEn: 'Al Daayen', nameAr: 'الضعاين', offsetMin: -25 },
      { nameEn: 'Al Khor', nameAr: 'الخور', offsetMin: -25 },
      { nameEn: 'Al Rayyan', nameAr: 'الريان', offsetMin: -24 },
      { nameEn: 'Al Shamal', nameAr: 'الشمال', offsetMin: -24 },
      { nameEn: 'Al Sheehaniya', nameAr: 'الشحانية', offsetMin: -23 },
      { nameEn: 'Al Wakrah', nameAr: 'الوكرة', offsetMin: -25 },
      { nameEn: 'Doha', nameAr: 'الدوحة', offsetMin: -25 },
      { nameEn: 'Umm Salal', nameAr: 'أم صلال', offsetMin: -24 },
    ],
  },
  {
    nameEn: 'Saudi Arabia',
    nameAr: 'السعودية',
    defaultCityEn: 'Riyadh',
    defaultMethod: 'Umm al-Qura',
    governorates: [
      { nameEn: 'Al-Baha', nameAr: 'الباحة', offsetMin: -10 },
      {
        nameEn: 'Al-Jouf',
        nameAr: 'الجوف',
        offsetMin: -8,
        cities: [
          { nameEn: 'Dumat Al-Jandal', nameAr: 'دومة الجندل', offsetMin: -8 },
          { nameEn: 'Qurayyat', nameAr: 'القريات', offsetMin: -6 },
          { nameEn: 'Sakaka', nameAr: 'سكاكا', offsetMin: -8 },
        ],
      },
      {
        nameEn: 'Asir',
        nameAr: 'عسير',
        offsetMin: -11,
        cities: [
          { nameEn: 'Abha', nameAr: 'أبها', offsetMin: -11 },
          { nameEn: 'Bisha', nameAr: 'بيشة', offsetMin: -12 },
          { nameEn: 'Khamis Mushait', nameAr: 'خميس مشيط', offsetMin: -11 },
        ],
      },
      {
        nameEn: 'Eastern Province',
        nameAr: 'المنطقة الشرقية',
        offsetMin: -23,
        cities: [
          { nameEn: 'Al-Ahsa (Hofuf)', nameAr: 'الأحساء (الهفوف)', offsetMin: -22 },
          { nameEn: 'Dammam', nameAr: 'الدمام', offsetMin: -23 },
          { nameEn: 'Dhahran', nameAr: 'الظهران', offsetMin: -23 },
          { nameEn: 'Hafr Al-Batin', nameAr: 'حفر الباطن', offsetMin: -18 },
          { nameEn: 'Jubail', nameAr: 'الجبيل', offsetMin: -22 },
          { nameEn: 'Khobar', nameAr: 'الخبر', offsetMin: -23 },
          { nameEn: 'Qatif', nameAr: 'القطيف', offsetMin: -23 },
        ],
      },
      { nameEn: 'Hail', nameAr: 'حائل', offsetMin: -10 },
      {
        nameEn: 'Jazan',
        nameAr: 'جازان',
        offsetMin: -10,
        cities: [
          { nameEn: 'Jazan', nameAr: 'جازان', offsetMin: -10 },
          { nameEn: 'Sabya', nameAr: 'صبيا', offsetMin: -10 },
        ],
      },
      {
        nameEn: 'Madinah',
        nameAr: 'المدينة المنورة',
        offsetMin: -8,
        cities: [
          { nameEn: 'Al-Ula', nameAr: 'العلا', offsetMin: -6 },
          { nameEn: 'Madinah', nameAr: 'المدينة المنورة', offsetMin: -8 },
          { nameEn: 'Yanbu', nameAr: 'ينبع', offsetMin: -5 },
        ],
      },
      {
        nameEn: 'Makkah',
        nameAr: 'مكة المكرمة',
        offsetMin: -9,
        cities: [
          { nameEn: 'Jeddah', nameAr: 'جدة', offsetMin: -7 },
          { nameEn: 'Makkah', nameAr: 'مكة المكرمة', offsetMin: -9 },
          { nameEn: 'Rabigh', nameAr: 'رابغ', offsetMin: -7 },
          { nameEn: 'Taif', nameAr: 'الطائف', offsetMin: -10 },
        ],
      },
      { nameEn: 'Najran', nameAr: 'نجران', offsetMin: -14 },
      {
        nameEn: 'Northern Borders',
        nameAr: 'الحدود الشمالية',
        offsetMin: -9,
        cities: [
          { nameEn: 'Arar', nameAr: 'عرعر', offsetMin: -10 },
          { nameEn: 'Rafha', nameAr: 'رفحاء', offsetMin: -14 },
          { nameEn: 'Turaif', nameAr: 'طريف', offsetMin: -7 },
        ],
      },
      {
        nameEn: 'Qassim',
        nameAr: 'القصيم',
        offsetMin: -14,
        cities: [
          { nameEn: 'Buraidah', nameAr: 'بريدة', offsetMin: -14 },
          { nameEn: 'Unaizah', nameAr: 'عنيزة', offsetMin: -14 },
        ],
      },
      {
        nameEn: 'Riyadh',
        nameAr: 'الرياض',
        offsetMin: -17,
        cities: [
          { nameEn: 'Al-Kharj', nameAr: 'الخرج', offsetMin: -17 },
          { nameEn: 'Al-Majmaah', nameAr: 'المجمعة', offsetMin: -15 },
          { nameEn: 'Diriyah', nameAr: 'الدرعية', offsetMin: -17 },
          { nameEn: 'Riyadh', nameAr: 'الرياض', offsetMin: -17 },
        ],
      },
      {
        nameEn: 'Tabuk',
        nameAr: 'تبوك',
        offsetMin: -5,
        cities: [
          { nameEn: 'Duba', nameAr: 'ضباء', offsetMin: -4 },
          { nameEn: 'Haql', nameAr: 'حقل', offsetMin: -3 },
          { nameEn: 'NEOM', nameAr: 'نيوم', offsetMin: -4 },
          { nameEn: 'Tabuk', nameAr: 'تبوك', offsetMin: -5 },
        ],
      },
    ],
  },
  {
    nameEn: 'Sudan',
    nameAr: 'السودان',
    defaultCityEn: 'Khartoum',
    defaultMethod: 'Egyptian Survey',
    governorates: [
      { nameEn: 'Blue Nile', nameAr: 'النيل الأزرق', offsetMin: -5 },
      { nameEn: 'Gezira', nameAr: 'الجزيرة', offsetMin: -4 },
      { nameEn: 'Kassala', nameAr: 'كسلا', offsetMin: -9 },
      {
        nameEn: 'Khartoum',
        nameAr: 'الخرطوم',
        offsetMin: -2,
        cities: [
          { nameEn: 'Bahri', nameAr: 'بحري', offsetMin: -2 },
          { nameEn: 'Khartoum', nameAr: 'الخرطوم', offsetMin: -2 },
          { nameEn: 'Omdurman', nameAr: 'أم درمان', offsetMin: -2 },
        ],
      },
      { nameEn: 'North Darfur', nameAr: 'شمال دارفور', offsetMin: 16 },
      { nameEn: 'North Kordofan', nameAr: 'شمال كردفان', offsetMin: 6 },
      { nameEn: 'Northern', nameAr: 'الشمالية', offsetMin: 2 },
      { nameEn: 'Red Sea (Port Sudan)', nameAr: 'البحر الأحمر (بورتسودان)', offsetMin: -13 },
      { nameEn: 'River Nile', nameAr: 'نهر النيل', offsetMin: -3 },
      { nameEn: 'Sennar', nameAr: 'سنار', offsetMin: -4 },
      { nameEn: 'White Nile', nameAr: 'النيل الأبيض', offsetMin: -2 },
    ],
  },
  {
    nameEn: 'Syria',
    nameAr: 'سوريا',
    defaultCityEn: 'Damascus',
    defaultMethod: 'Egyptian Survey',
    governorates: [
      { nameEn: 'Aleppo', nameAr: 'حلب', offsetMin: -18 },
      { nameEn: 'Al-Hasakah', nameAr: 'الحسكة', offsetMin: -26 },
      { nameEn: 'Damascus', nameAr: 'دمشق', offsetMin: -15 },
      { nameEn: 'Daraa', nameAr: 'درعا', offsetMin: -14 },
      { nameEn: 'Deir ez-Zor', nameAr: 'دير الزور', offsetMin: -24 },
      { nameEn: 'Hama', nameAr: 'حماة', offsetMin: -17 },
      { nameEn: 'Homs', nameAr: 'حمص', offsetMin: -17 },
      { nameEn: 'Idlib', nameAr: 'إدلب', offsetMin: -17 },
      { nameEn: 'Latakia', nameAr: 'اللاذقية', offsetMin: -16 },
      { nameEn: 'Quneitra', nameAr: 'القنيطرة', offsetMin: -13 },
      { nameEn: 'Raqqa', nameAr: 'الرقة', offsetMin: -21 },
      { nameEn: 'Rif Dimashq', nameAr: 'ريف دمشق', offsetMin: -15 },
      { nameEn: 'Suwayda', nameAr: 'السويداء', offsetMin: -15 },
      { nameEn: 'Tartus', nameAr: 'طرطوس', offsetMin: -16 },
    ],
  },
  {
    nameEn: 'Tunisia',
    nameAr: 'تونس',
    defaultCityEn: 'Tunis',
    defaultMethod: 'Egyptian Survey',
    governorates: [
      { nameEn: 'Ariana', nameAr: 'أريانة', offsetMin: 84 },
      { nameEn: 'Beja', nameAr: 'باجة', offsetMin: 88 },
      { nameEn: 'Ben Arous', nameAr: 'بن عروس', offsetMin: 84 },
      { nameEn: 'Bizerte', nameAr: 'بنزرت', offsetMin: 85 },
      { nameEn: 'Gabes', nameAr: 'قابس', offsetMin: 83 },
      { nameEn: 'Gafsa', nameAr: 'قفصة', offsetMin: 89 },
      { nameEn: 'Kairouan', nameAr: 'القيروان', offsetMin: 84 },
      { nameEn: 'Monastir', nameAr: 'المنستير', offsetMin: 81 },
      { nameEn: 'Nabeul', nameAr: 'نابل', offsetMin: 82 },
      { nameEn: 'Sfax', nameAr: 'صفاقس', offsetMin: 81 },
      { nameEn: 'Sousse', nameAr: 'سوسة', offsetMin: 82 },
      { nameEn: 'Tunis', nameAr: 'تونس العاصمة', offsetMin: 84 },
    ],
  },
  {
    nameEn: 'Turkey',
    nameAr: 'تركيا',
    defaultCityEn: 'Istanbul',
    defaultMethod: 'Egyptian Survey',
    governorates: [
      { nameEn: 'Adana', nameAr: 'أضنة', offsetMin: -17 },
      { nameEn: 'Ankara', nameAr: 'أنقرة', offsetMin: -8 },
      { nameEn: 'Antalya', nameAr: 'أنطاليا', offsetMin: 2 },
      { nameEn: 'Bursa', nameAr: 'بورصة', offsetMin: 8 },
      { nameEn: 'Gaziantep', nameAr: 'غازي عنتاب', offsetMin: -21 },
      { nameEn: 'Istanbul', nameAr: 'إسطنبول', offsetMin: 9 },
      { nameEn: 'Izmir', nameAr: 'إزمير', offsetMin: 16 },
      { nameEn: 'Konya', nameAr: 'قونية', offsetMin: -5 },
      { nameEn: 'Trabzon', nameAr: 'طرابزون', offsetMin: -31 },
    ],
  },
  {
    nameEn: 'United Arab Emirates',
    nameAr: 'الإمارات',
    defaultCityEn: 'Dubai',
    defaultMethod: 'Umm al-Qura',
    governorates: [
      {
        nameEn: 'Abu Dhabi',
        nameAr: 'أبو ظبي',
        offsetMin: -30,
        cities: [
          { nameEn: 'Abu Dhabi', nameAr: 'أبو ظبي', offsetMin: -30 },
          { nameEn: 'Al Ain', nameAr: 'العين', offsetMin: -33 },
          { nameEn: 'Madinat Zayed', nameAr: 'مدينة زايد', offsetMin: -28 },
        ],
      },
      { nameEn: 'Ajman', nameAr: 'عجمان', offsetMin: -34 },
      { nameEn: 'Dubai', nameAr: 'دبي', offsetMin: -33 },
      {
        nameEn: 'Fujairah',
        nameAr: 'الفجيرة',
        offsetMin: -37,
        cities: [
          { nameEn: 'Dibba Al-Fujairah', nameAr: 'دبا الفجيرة', offsetMin: -37 },
          { nameEn: 'Fujairah', nameAr: 'الفجيرة', offsetMin: -37 },
        ],
      },
      { nameEn: 'Ras Al Khaimah', nameAr: 'رأس الخيمة', offsetMin: -36 },
      {
        nameEn: 'Sharjah',
        nameAr: 'الشارقة',
        offsetMin: -34,
        cities: [
          { nameEn: 'Kalba', nameAr: 'كلباء', offsetMin: -36 },
          { nameEn: 'Khor Fakkan', nameAr: 'خورفكان', offsetMin: -37 },
          { nameEn: 'Sharjah', nameAr: 'الشارقة', offsetMin: -34 },
        ],
      },
      { nameEn: 'Umm Al Quwain', nameAr: 'أم القيوين', offsetMin: -35 },
    ],
  },
  {
    nameEn: 'United Kingdom',
    nameAr: 'المملكة المتحدة',
    defaultCityEn: 'London',
    defaultMethod: 'ISNA',
    governorates: [
      { nameEn: 'Birmingham', nameAr: 'برمنغهام', offsetMin: 118 },
      { nameEn: 'Bristol', nameAr: 'بريستول', offsetMin: 120 },
      { nameEn: 'Cardiff', nameAr: 'كارديف', offsetMin: 122 },
      { nameEn: 'Edinburgh', nameAr: 'إدنبرة', offsetMin: 123 },
      { nameEn: 'Glasgow', nameAr: 'غلاسكو', offsetMin: 127 },
      { nameEn: 'Leeds', nameAr: 'ليدز', offsetMin: 116 },
      { nameEn: 'Liverpool', nameAr: 'ليفربول', offsetMin: 122 },
      { nameEn: 'London', nameAr: 'لندن', offsetMin: 112 },
      { nameEn: 'Manchester', nameAr: 'مانشستر', offsetMin: 119 },
    ],
  },
  {
    nameEn: 'United States',
    nameAr: 'الولايات المتحدة',
    defaultCityEn: 'New York',
    defaultMethod: 'ISNA',
    governorates: [
      { nameEn: 'Atlanta', nameAr: 'أتلانتا', offsetMin: 40 },
      { nameEn: 'Boston', nameAr: 'بوسطن', offsetMin: -5 },
      { nameEn: 'Chicago', nameAr: 'شيكاغو', offsetMin: 45 },
      { nameEn: 'Dallas', nameAr: 'دالاس', offsetMin: 55 },
      { nameEn: 'Detroit', nameAr: 'ديترويت', offsetMin: 28 },
      { nameEn: 'Houston', nameAr: 'هيوستن', offsetMin: 48 },
      { nameEn: 'Los Angeles', nameAr: 'لوس أنجلوس', offsetMin: 60 },
      { nameEn: 'Miami', nameAr: 'ميامي', offsetMin: 25 },
      { nameEn: 'New York', nameAr: 'نيويورك', offsetMin: 5 },
      { nameEn: 'San Francisco', nameAr: 'سان فرانسيسكو', offsetMin: 72 },
      { nameEn: 'Washington, D.C.', nameAr: 'واشنطن العاصمة', offsetMin: 16 },
    ],
  },
  {
    nameEn: 'Yemen',
    nameAr: 'اليمن',
    defaultCityEn: 'Sanaa',
    defaultMethod: 'Umm al-Qura',
    governorates: [
      { nameEn: 'Aden', nameAr: 'عدن', offsetMin: -12 },
      { nameEn: 'Al Hudaydah', nameAr: 'الحديدة', offsetMin: -7 },
      { nameEn: 'Hadramaut', nameAr: 'حضرموت', offsetMin: -25 },
      { nameEn: 'Ibb', nameAr: 'إب', offsetMin: -11 },
      { nameEn: 'Marib', nameAr: 'مأرب', offsetMin: -14 },
      { nameEn: 'Sanaa', nameAr: 'صنعاء', offsetMin: -12 },
      { nameEn: 'Taiz', nameAr: 'تعز', offsetMin: -10 },
    ],
  },
];

export const ALL_GOVERNORATES_KEY = '__ALL__';

export function getSortedPrayerCountries(lang: Language): PrayerCountry[] {
  return [...PRAYER_COUNTRIES].sort((a, b) =>
    lang === 'ar'
      ? a.nameAr.localeCompare(b.nameAr, 'ar')
      : a.nameEn.localeCompare(b.nameEn, 'en'),
  );
}

export function findPrayerCountry(countryEn: string): PrayerCountry {
  return (
    PRAYER_COUNTRIES.find((c) => c.nameEn === countryEn) ??
    PRAYER_COUNTRIES.find((c) => c.nameEn === 'Egypt')!
  );
}

export function getSortedPrayerGovernorates(
  countryEn: string,
  lang: Language,
): PrayerGovernorate[] {
  const country = findPrayerCountry(countryEn);
  return [...country.governorates].sort((a, b) =>
    lang === 'ar'
      ? a.nameAr.localeCompare(b.nameAr, 'ar')
      : a.nameEn.localeCompare(b.nameEn, 'en'),
  );
}

function resolveGovernorateCities(gov: PrayerGovernorate): PrayerCity[] {
  if (gov.cities && gov.cities.length > 0) {
    return gov.cities;
  }
  return [{ nameEn: gov.nameEn, nameAr: gov.nameAr, offsetMin: gov.offsetMin }];
}

export function getGovernorateForCity(
  countryEn: string,
  cityEn: string,
): string | null {
  const country = findPrayerCountry(countryEn);
  for (const gov of country.governorates) {
    const cities = resolveGovernorateCities(gov);
    if (cities.some((c) => c.nameEn === cityEn) || gov.nameEn === cityEn) {
      return gov.nameEn;
    }
  }
  return null;
}

export function getSortedPrayerCities(
  countryEn: string,
  governorateEn: string,
  lang: Language,
): PrayerCity[] {
  const country = findPrayerCountry(countryEn);
  const pool: PrayerCity[] = [];
  const seen = new Set<string>();

  const targetGovs =
    governorateEn === ALL_GOVERNORATES_KEY
      ? country.governorates
      : country.governorates.filter((g) => g.nameEn === governorateEn);

  const effectiveGovs = targetGovs.length > 0 ? targetGovs : country.governorates;

  for (const gov of effectiveGovs) {
    for (const city of resolveGovernorateCities(gov)) {
      if (!seen.has(city.nameEn)) {
        seen.add(city.nameEn);
        pool.push(city);
      }
    }
  }

  return pool.sort((a, b) =>
    lang === 'ar'
      ? a.nameAr.localeCompare(b.nameAr, 'ar')
      : a.nameEn.localeCompare(b.nameEn, 'en'),
  );
}

export function getCitySolarOffset(countryEn: string, cityEn: string): number {
  const country = findPrayerCountry(countryEn);
  for (const gov of country.governorates) {
    const cities = resolveGovernorateCities(gov);
    const matchedCity = cities.find((c) => c.nameEn === cityEn);
    if (matchedCity) return matchedCity.offsetMin;
  }
  const gov = country.governorates.find((g) => g.nameEn === cityEn);
  return gov?.offsetMin ?? 0;
}

export function getLocalizedCountryName(countryEn: string, lang: Language): string {
  const c = findPrayerCountry(countryEn);
  return lang === 'ar' ? c.nameAr : c.nameEn;
}

export function getLocalizedCityName(
  countryEn: string,
  cityEn: string,
  lang: Language,
): string {
  const country = findPrayerCountry(countryEn);
  for (const gov of country.governorates) {
    const cities = resolveGovernorateCities(gov);
    const matchedCity = cities.find((c) => c.nameEn === cityEn);
    if (matchedCity) return lang === 'ar' ? matchedCity.nameAr : matchedCity.nameEn;
  }
  const gov = country.governorates.find((g) => g.nameEn === cityEn);
  if (!gov) return cityEn;
  return lang === 'ar' ? gov.nameAr : gov.nameEn;
}
