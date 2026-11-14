export interface Hadith {
  id: number;
  arabic: string;
  transliteration: string;
  translation: string;
  source: string;
  narrator?: string;
  category: string;
}

export interface HadithCategory {
  id: string;
  name: string;
  arabicName: string;
  hadiths: Hadith[];
}

export const hadithCategories: HadithCategory[] = [
  {
    id: 'faith',
    name: 'Faith & Belief',
    arabicName: 'الإيمان',
    hadiths: [
      {
        id: 1,
        arabic: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى',
        transliteration: "Innamal-a'malu bin-niyyat, wa innama li-kulli imri'in ma nawa",
        translation: 'Actions are but by intentions, and every person will have only what they intended.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Umar ibn Al-Khattab (RA)',
        category: 'faith'
      },
      {
        id: 2,
        arabic: 'الإِيمَانُ بِضْعٌ وَسَبْعُونَ شُعْبَةً، فَأَفْضَلُهَا قَوْلُ لاَ إِلَهَ إِلاَّ اللَّهُ، وَأَدْنَاهَا إِمَاطَةُ الأَذَى عَنِ الطَّرِيقِ، وَالحَيَاءُ شُعْبَةٌ مِنَ الإِيمَانِ',
        transliteration: "Al-imanu bid'un wa sab'una shu'bah, fa-afdhaluha qawlu la ilaha illallah, wa adnaha imatatul-adha 'anit-tariq, wal-haya'u shu'batun minal-iman",
        translation: 'Faith has over seventy branches, the best of which is saying "There is no god but Allah," and the lowest is removing harm from the road. And modesty is a branch of faith.',
        source: 'Sahih Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'faith'
      },
      {
        id: 3,
        arabic: 'لاَ يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ',
        transliteration: "La yu'minu ahadukum hatta yuhibba li-akhihi ma yuhibbu li-nafsih",
        translation: 'None of you truly believes until he loves for his brother what he loves for himself.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Anas ibn Malik (RA)',
        category: 'faith'
      },
      {
        id: 4,
        arabic: 'مَنْ أَحَبَّ أَنْ يُزَحْزَحَ عَنِ النَّارِ وَيَدْخُلَ الجَنَّةَ، فَلْتَأْتِهِ مَنِيَّتُهُ وَهُوَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ، وَلْيَأْتِ إِلَى النَّاسِ الَّذِي يُحِبُّ أَنْ يُؤْتَى إِلَيْهِ',
        transliteration: "Man ahabba an yuzahzaha 'anin-nari wa yadkhulal-jannah, falta'tihi maniyyatuhu wa huwa yu'minu billahi wal-yawmil-akhir, walya'ti ilan-nasi alladhi yuhibbu an yu'ta ilayh",
        translation: 'Whoever wishes to be kept away from the Fire and admitted to Paradise, let him meet death believing in Allah and the Last Day, and let him treat people as he wishes to be treated.',
        source: 'Sahih Muslim',
        narrator: 'Abdullah ibn Amr (RA)',
        category: 'faith'
      },
      {
        id: 5,
        arabic: 'ذَاقَ طَعْمَ الإِيمَانِ مَنْ رَضِيَ بِاللَّهِ رَبًّا، وَبِالإِسْلاَمِ دِينًا، وَبِمُحَمَّدٍ رَسُولاً',
        transliteration: "Dhaqa ta'mal-imani man radiya billahi rabban, wa bil-islami dinan, wa bi-Muhammadin rasula",
        translation: 'He has tasted the flavor of faith who is content with Allah as his Lord, Islam as his religion, and Muhammad as his Messenger.',
        source: 'Sahih Muslim',
        narrator: 'Al-Abbas (RA)',
        category: 'faith'
      },
      {
        id: 6,
        arabic: 'لاَ يُؤْمِنُ أَحَدُكُمْ حَتَّى أَكُونَ أَحَبَّ إِلَيْهِ مِنْ وَالِدِهِ وَوَلَدِهِ وَالنَّاسِ أَجْمَعِينَ',
        transliteration: "La yu'minu ahadukum hatta akuna ahabba ilayhi min walidihi wa waladihi wan-nasi ajma'in",
        translation: 'None of you truly believes until I am more beloved to him than his father, his son, and all of mankind.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Anas ibn Malik (RA)',
        category: 'faith'
      },
      {
        id: 7,
        arabic: 'ثَلاَثٌ مَنْ كُنَّ فِيهِ وَجَدَ حَلاَوَةَ الإِيمَانِ: أَنْ يَكُونَ اللَّهُ وَرَسُولُهُ أَحَبَّ إِلَيْهِ مِمَّا سِوَاهُمَا، وَأَنْ يُحِبَّ المَرْءَ لاَ يُحِبُّهُ إِلاَّ لِلَّهِ، وَأَنْ يَكْرَهَ أَنْ يَعُودَ فِي الكُفْرِ كَمَا يَكْرَهُ أَنْ يُقْذَفَ فِي النَّارِ',
        transliteration: "Thalathun man kunna fihi wajada halawatal-iman: an yakunallahu wa rasuluhu ahabba ilayhi mimma siwahuma, wa an yuhibbal-mar'a la yuhibbuhu illa lillah, wa an yakraha an ya'uda fil-kufri kama yakrahu an yuqdhafa fin-nar",
        translation: 'There are three qualities whoever has them will taste the sweetness of faith: that Allah and His Messenger are more beloved to him than anything else, that he loves a person only for the sake of Allah, and that he would hate to return to disbelief as he would hate to be thrown into the Fire.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Anas ibn Malik (RA)',
        category: 'faith'
      },
      {
        id: 8,
        arabic: 'مَنْ قَالَ لاَ إِلَهَ إِلاَّ اللَّهُ وَكَفَرَ بِمَا يُعْبَدُ مِنْ دُونِ اللَّهِ حَرُمَ مَالُهُ وَدَمُهُ وَحِسَابُهُ عَلَى اللَّهِ',
        transliteration: "Man qala la ilaha illallah wa kafara bima yu'badu min dunillah haruma maluhu wa damuhu wa hisabuhu 'alallah",
        translation: 'Whoever says "There is no god but Allah" and rejects what is worshipped besides Allah, his wealth and blood are protected, and his account is with Allah.',
        source: 'Sahih Muslim',
        narrator: 'Abu Malik Al-Ashari (RA)',
        category: 'faith'
      },
    ]
  },
  {
    id: 'worship',
    name: 'Worship & Prayer',
    arabicName: 'العبادة والصلاة',
    hadiths: [
      {
        id: 9,
        arabic: 'بُنِيَ الإِسْلاَمُ عَلَى خَمْسٍ: شَهَادَةِ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللَّهِ، وَإِقَامِ الصَّلاَةِ، وَإِيتَاءِ الزَّكَاةِ، وَالحَجِّ، وَصَوْمِ رَمَضَانَ',
        transliteration: "Buniya al-Islamu 'ala khams: shahadati an la ilaha illallah wa anna Muhammadan rasulullah, wa iqamis-salah, wa ita'iz-zakah, wal-hajj, wa sawmi Ramadan",
        translation: 'Islam is built on five pillars: testifying that there is no god but Allah and that Muhammad is the Messenger of Allah, establishing prayer, paying zakat, performing Hajj, and fasting Ramadan.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Ibn Umar (RA)',
        category: 'worship'
      },
      {
        id: 10,
        arabic: 'الطَّهُورُ شَطْرُ الإِيمَانِ',
        transliteration: "At-tahuru shatrul-iman",
        translation: 'Cleanliness is half of faith.',
        source: 'Sahih Muslim',
        narrator: 'Abu Malik Al-Ashari (RA)',
        category: 'worship'
      },
      {
        id: 11,
        arabic: 'إِنَّ أَوَّلَ مَا يُحَاسَبُ بِهِ العَبْدُ يَوْمَ القِيَامَةِ مِنْ عَمَلِهِ صَلاَتُهُ',
        transliteration: "Inna awwala ma yuhasabu bihil-'abdu yawmal-qiyamati min 'amalihi salatuhu",
        translation: 'The first thing for which a person will be held accountable on the Day of Resurrection is their prayer.',
        source: 'Sunan An-Nasa\'i',
        narrator: 'Abu Hurairah (RA)',
        category: 'worship'
      },
      {
        id: 12,
        arabic: 'صَلاَةُ الجَمَاعَةِ أَفْضَلُ مِنْ صَلاَةِ الفَذِّ بِسَبْعٍ وَعِشْرِينَ دَرَجَةً',
        transliteration: "Salatul-jama'ati afdhalu min salatil-fadhdhi bi-sab'in wa 'ishrina darajah",
        translation: 'The congregational prayer is twenty-seven times superior to the prayer offered by a person alone.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Ibn Umar (RA)',
        category: 'worship'
      },
      {
        id: 13,
        arabic: 'مَا مِنْ يَوْمٍ أَكْثَرَ مِنْ أَنْ يُعْتِقَ اللَّهُ فِيهِ عَبْدًا مِنَ النَّارِ مِنْ يَوْمِ عَرَفَةَ',
        transliteration: "Ma min yawmin akthara min an yu'tiqallahu fihi 'abdan minan-nari min yawmi 'Arafah",
        translation: 'There is no day on which Allah frees more people from the Fire than the Day of Arafah.',
        source: 'Sahih Muslim',
        narrator: 'Aisha (RA)',
        category: 'worship'
      },
      {
        id: 14,
        arabic: 'مَنْ صَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ',
        transliteration: "Man sama Ramadana imanan wahtisaban ghufira lahu ma taqaddama min dhanbih",
        translation: 'Whoever fasts Ramadan with faith and seeking reward, his previous sins will be forgiven.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'worship'
      },
      {
        id: 15,
        arabic: 'أَفْضَلُ الصَّلاَةِ بَعْدَ الفَرِيضَةِ صَلاَةُ اللَّيْلِ',
        transliteration: "Afdhalus-salati ba'dal-faridati salatul-layl",
        translation: 'The best prayer after the obligatory prayer is the night prayer.',
        source: 'Sahih Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'worship'
      },
      {
        id: 16,
        arabic: 'الصَّلَوَاتُ الخَمْسُ، وَالجُمُعَةُ إِلَى الجُمُعَةِ، وَرَمَضَانُ إِلَى رَمَضَانَ، مُكَفِّرَاتٌ لِمَا بَيْنَهُنَّ إِذَا اجْتُنِبَتِ الكَبَائِرُ',
        transliteration: "As-salawatul-khams, wal-jumu'atu ilal-jumu'ah, wa Ramadanu ila Ramadan, mukaffiratun lima baynahunna idha ujtunibitil-kaba'ir",
        translation: 'The five prayers, Friday to Friday, and Ramadan to Ramadan, are expiation for the sins between them, if major sins are avoided.',
        source: 'Sahih Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'worship'
      },
      {
        id: 17,
        arabic: 'مَنْ تَوَضَّأَ فَأَحْسَنَ الوُضُوءَ خَرَجَتْ خَطَايَاهُ مِنْ جَسَدِهِ حَتَّى تَخْرُجَ مِنْ تَحْتِ أَظْفَارِهِ',
        transliteration: "Man tawadda'a fa-ahsanal-wudu'a kharajat khataayahu min jasadihi hatta takhruja min tahti azfaarih",
        translation: 'Whoever performs ablution perfectly, his sins will come out from his body, even from under his fingernails.',
        source: 'Sahih Muslim',
        narrator: 'Uthman ibn Affan (RA)',
        category: 'worship'
      },
      {
        id: 18,
        arabic: 'اجْعَلُوا مِنْ صَلاَتِكُمْ فِي بُيُوتِكُمْ وَلاَ تَتَّخِذُوهَا قُبُورًا',
        transliteration: "Ij'alu min salatikum fi buyutikum wa la tattakhidhuha qubura",
        translation: 'Offer some of your prayers in your homes and do not make them like graves.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Ibn Umar (RA)',
        category: 'worship'
      },
    ]
  },
  {
    id: 'character',
    name: 'Good Character',
    arabicName: 'حسن الخلق',
    hadiths: [
      {
        id: 19,
        arabic: 'إِنَّ مِنْ أَحَبِّكُمْ إِلَيَّ وَأَقْرَبِكُمْ مِنِّي مَجْلِسًا يَوْمَ القِيَامَةِ أَحَاسِنَكُمْ أَخْلاَقًا',
        transliteration: "Inna min ahabikum ilayya wa aqrabikum minni majlisan yawmal-qiyamati ahasinakum akhlaqan",
        translation: 'The most beloved of you to me and the nearest to me on the Day of Resurrection are those with the best character.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Jabir (RA)',
        category: 'character'
      },
      {
        id: 20,
        arabic: 'تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ',
        transliteration: "Tabasumuka fi wajhi akhika laka sadaqah",
        translation: 'Your smile in the face of your brother is charity.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Abu Dharr (RA)',
        category: 'character'
      },
      {
        id: 21,
        arabic: 'مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ',
        transliteration: "Man kana yu'minu billahi wal-yawmil-akhiri falyaqul khayran aw liyasmut",
        translation: 'Whoever believes in Allah and the Last Day should speak good or remain silent.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'character'
      },
      {
        id: 22,
        arabic: 'إِنَّمَا بُعِثْتُ لأُتَمِّمَ صَالِحَ الأَخْلاَقِ',
        transliteration: "Innama bu'ithtu li-utammima salih al-akhlaq",
        translation: 'I was only sent to perfect good character.',
        source: 'Musnad Ahmad',
        narrator: 'Abu Hurairah (RA)',
        category: 'character'
      },
      {
        id: 23,
        arabic: 'لَيْسَ الشَّدِيدُ بِالصُّرَعَةِ، إِنَّمَا الشَّدِيدُ الَّذِي يَمْلِكُ نَفْسَهُ عِنْدَ الغَضَبِ',
        transliteration: "Laysal-shadidu bis-sura'ah, innamal-shadidu alladhi yamliku nafsahu 'indal-ghadab",
        translation: 'The strong person is not the one who can wrestle, but the strong person is the one who can control himself when angry.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'character'
      },
      {
        id: 24,
        arabic: 'لاَ تَحْقِرَنَّ مِنَ المَعْرُوفِ شَيْئًا وَلَوْ أَنْ تَلْقَى أَخَاكَ بِوَجْهٍ طَلِيقٍ',
        transliteration: "La tahqiranna minal-ma'rufi shay'an wa law an talqa akhaka bi-wajhin taliq",
        translation: 'Do not belittle any good deed, even meeting your brother with a cheerful face.',
        source: 'Sahih Muslim',
        narrator: 'Abu Dharr (RA)',
        category: 'character'
      },
      {
        id: 25,
        arabic: 'اتَّقِ اللَّهَ حَيْثُمَا كُنْتَ، وَأَتْبِعِ السَّيِّئَةَ الحَسَنَةَ تَمْحُهَا، وَخَالِقِ النَّاسَ بِخُلُقٍ حَسَنٍ',
        transliteration: "Ittaqillaha haythuma kunta, wa atbi'is-sayyi'atal-hasanata tamhuha, wa khaliqin-nasa bi-khuluqin hasan",
        translation: 'Fear Allah wherever you are, follow a bad deed with a good deed and it will erase it, and treat people with good character.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Abu Dharr and Mu\'adh (RA)',
        category: 'character'
      },
      {
        id: 26,
        arabic: 'المُسْلِمُ مَنْ سَلِمَ المُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ',
        transliteration: "Al-muslimu man salimal-muslimuna min lisanihi wa yadih",
        translation: 'A Muslim is one from whose tongue and hand other Muslims are safe.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Abdullah ibn Amr (RA)',
        category: 'character'
      },
      {
        id: 27,
        arabic: 'الحَيَاءُ لاَ يَأْتِي إِلاَّ بِخَيْرٍ',
        transliteration: "Al-haya'u la ya'ti illa bi-khayr",
        translation: 'Modesty only brings good.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Imran ibn Husayn (RA)',
        category: 'character'
      },
      {
        id: 28,
        arabic: 'مَنْ كَظَمَ غَيْظًا وَهُوَ قَادِرٌ عَلَى أَنْ يُنْفِذَهُ دَعَاهُ اللَّهُ عَلَى رُءُوسِ الخَلاَئِقِ يَوْمَ القِيَامَةِ',
        transliteration: "Man kazama ghayzan wa huwa qadirun 'ala an yunfidhahu da'ahullahu 'ala ru'usil-khala'iqi yawmal-qiyamah",
        translation: 'Whoever suppresses his anger when he is able to act upon it, Allah will call him before all of creation on the Day of Resurrection.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Mu\'adh ibn Anas (RA)',
        category: 'character'
      },
    ]
  },
  {
    id: 'knowledge',
    name: 'Knowledge & Learning',
    arabicName: 'العلم والتعلم',
    hadiths: [
      {
        id: 29,
        arabic: 'طَلَبُ العِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ',
        transliteration: "Talabul-'ilmi faridatun 'ala kulli muslim",
        translation: 'Seeking knowledge is an obligation upon every Muslim.',
        source: 'Sunan Ibn Majah',
        narrator: 'Anas ibn Malik (RA)',
        category: 'knowledge'
      },
      {
        id: 30,
        arabic: 'مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الجَنَّةِ',
        transliteration: "Man salaka tariqan yaltamisu fihi 'ilman sahhalallahu lahu bihi tariqan ilal-jannah",
        translation: 'Whoever takes a path seeking knowledge, Allah will make easy for him a path to Paradise.',
        source: 'Sahih Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'knowledge'
      },
      {
        id: 31,
        arabic: 'بَلِّغُوا عَنِّي وَلَوْ آيَةً',
        transliteration: "Ballighu 'anni wa law ayah",
        translation: 'Convey from me, even if it is one verse.',
        source: 'Sahih Al-Bukhari',
        narrator: 'Abdullah ibn Amr (RA)',
        category: 'knowledge'
      },
      {
        id: 32,
        arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ القُرْآنَ وَعَلَّمَهُ',
        transliteration: "Khairukum man ta'allamal-Qur'ana wa 'allamah",
        translation: 'The best of you are those who learn the Quran and teach it.',
        source: 'Sahih Al-Bukhari',
        narrator: 'Uthman ibn Affan (RA)',
        category: 'knowledge'
      },
      {
        id: 33,
        arabic: 'مَنْ يُرِدِ اللَّهُ بِهِ خَيْرًا يُفَقِّهْهُ فِي الدِّينِ',
        transliteration: "Man yuridillahu bihi khayran yufaqqihhu fid-din",
        translation: 'When Allah wants good for a person, He gives him understanding of the religion.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Mu\'awiyah (RA)',
        category: 'knowledge'
      },
      {
        id: 34,
        arabic: 'اقْرَؤُوا القُرْآنَ فَإِنَّهُ يَأْتِي يَوْمَ القِيَامَةِ شَفِيعًا لأَصْحَابِهِ',
        transliteration: "Iqra'ul-Qur'ana fa-innahu ya'ti yawmal-qiyamati shafi'an li-ashhabih",
        translation: 'Recite the Quran, for it will come on the Day of Resurrection as an intercessor for its companions.',
        source: 'Sahih Muslim',
        narrator: 'Abu Umamah (RA)',
        category: 'knowledge'
      },
      {
        id: 35,
        arabic: 'إِنَّ العُلَمَاءَ وَرَثَةُ الأَنْبِيَاءِ',
        transliteration: "Innal-'ulama'a warathatul-anbiya'",
        translation: 'Indeed, the scholars are the inheritors of the prophets.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Abu Darda (RA)',
        category: 'knowledge'
      },
      {
        id: 36,
        arabic: 'مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ، وَالحَسَنَةُ بِعَشْرِ أَمْثَالِهَا',
        transliteration: "Man qara'a harfan min kitabillahi falahu bihi hasanah, wal-hasanatu bi-'ashri amthaliha",
        translation: 'Whoever recites a letter from the Book of Allah will receive a good deed, and a good deed is multiplied by ten.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Abdullah ibn Mas\'ud (RA)',
        category: 'knowledge'
      },
      {
        id: 37,
        arabic: 'تَعَلَّمُوا الفَرَائِضَ وَعَلِّمُوهَا النَّاسَ',
        transliteration: "Ta'allamul-fara'ida wa 'allimuhan-nas",
        translation: 'Learn the laws of inheritance and teach them to the people.',
        source: 'Sunan An-Nasa\'i',
        narrator: 'Abdullah ibn Mas\'ud (RA)',
        category: 'knowledge'
      },
      {
        id: 38,
        arabic: 'إِذَا مَاتَ الإِنْسَانُ انْقَطَعَ عَمَلُهُ إِلاَّ مِنْ ثَلاَثٍ: صَدَقَةٍ جَارِيَةٍ، أَوْ عِلْمٍ يُنْتَفَعُ بِهِ، أَوْ وَلَدٍ صَالِحٍ يَدْعُو لَهُ',
        transliteration: "Idha matal-insanu inqata'a 'amaluhu illa min thalath: sadaqatin jariyah, aw 'ilmin yuntafa'u bih, aw waladin salihin yad'u lah",
        translation: 'When a person dies, his deeds come to an end except for three: ongoing charity, beneficial knowledge, or a righteous child who prays for him.',
        source: 'Sahih Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'knowledge'
      },
    ]
  },
  {
    id: 'family',
    name: 'Family & Relations',
    arabicName: 'الأسرة والعلاقات',
    hadiths: [
      {
        id: 39,
        arabic: 'خَيْرُكُمْ خَيْرُكُمْ لأَهْلِهِ وَأَنَا خَيْرُكُمْ لأَهْلِي',
        transliteration: "Khayirukum khayirukum li-ahlihi wa ana khayirukum li-ahli",
        translation: 'The best of you are those who are best to their families, and I am the best of you to my family.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Aisha (RA)',
        category: 'family'
      },
      {
        id: 40,
        arabic: 'الجَنَّةُ تَحْتَ أَقْدَامِ الأُمَّهَاتِ',
        transliteration: "Al-jannatu tahta aqdamil-ummahat",
        translation: 'Paradise lies beneath the feet of mothers.',
        source: 'Sunan An-Nasa\'i',
        narrator: 'Mu\'awiyah ibn Jahima (RA)',
        category: 'family'
      },
      {
        id: 41,
        arabic: 'مَنْ أَرَادَ أَنْ يُبْسَطَ لَهُ فِي رِزْقِهِ وَيُنْسَأَ لَهُ فِي أَثَرِهِ فَلْيَصِلْ رَحِمَهُ',
        transliteration: "Man arada an yubsata lahu fi rizqihi wa yunsa'a lahu fi atharihi falyasil rahimahu",
        translation: 'Whoever wishes to have his provision expanded and his life extended should maintain family ties.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Anas ibn Malik (RA)',
        category: 'family'
      },
      {
        id: 42,
        arabic: 'رَغِمَ أَنْفُ ثُمَّ رَغِمَ أَنْفُ ثُمَّ رَغِمَ أَنْفُ مَنْ أَدْرَكَ أَبَوَيْهِ عِنْدَ الكِبَرِ أَحَدَهُمَا أَوْ كِلَيْهِمَا فَلَمْ يَدْخُلِ الجَنَّةَ',
        transliteration: "Raghima anfun thumma raghima anfun thumma raghima anfun man adraka abawayhi 'indal-kibari ahadahuma aw kilahima falam yadkhulil-jannah",
        translation: 'Woe to him, woe to him, woe to him who finds his parents, one or both, in old age and does not enter Paradise (by serving them).',
        source: 'Sahih Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'family'
      },
      {
        id: 43,
        arabic: 'لَيْسَ مِنَّا مَنْ لَمْ يَرْحَمْ صَغِيرَنَا وَيُوَقِّرْ كَبِيرَنَا',
        transliteration: "Laysa minna man lam yarham saghirana wa yuwaqqir kabirina",
        translation: 'He is not one of us who does not show mercy to our young ones and respect our elders.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Abdullah ibn Amr (RA)',
        category: 'family'
      },
      {
        id: 44,
        arabic: 'كُلُّكُمْ رَاعٍ وَكُلُّكُمْ مَسْئُولٌ عَنْ رَعِيَّتِهِ',
        transliteration: "Kullukum ra'in wa kullukum mas'ulun 'an ra'iyyatih",
        translation: 'Each of you is a shepherd and each of you is responsible for his flock.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Abdullah ibn Umar (RA)',
        category: 'family'
      },
      {
        id: 45,
        arabic: 'مَنْ كَانَ لَهُ ثَلاَثُ بَنَاتٍ فَصَبَرَ عَلَيْهِنَّ وَأَطْعَمَهُنَّ وَسَقَاهُنَّ وَكَسَاهُنَّ مِنْ جِدَتِهِ كُنَّ لَهُ حِجَابًا مِنَ النَّارِ يَوْمَ القِيَامَةِ',
        transliteration: "Man kana lahu thalathu banatin fasabara 'alayhinna wa at'amahunna wa saqahunna wa kasahunna min jidatihi kunna lahu hijaban minan-nari yawmal-qiyamah",
        translation: 'Whoever has three daughters and is patient with them, feeds them, gives them drink and clothes them from his wealth, they will be a shield for him from the Fire on the Day of Resurrection.',
        source: 'Sunan Ibn Majah',
        narrator: 'Uqbah ibn Amir (RA)',
        category: 'family'
      },
      {
        id: 46,
        arabic: 'الوَالِدُ أَوْسَطُ أَبْوَابِ الجَنَّةِ فَإِنْ شِئْتَ فَأَضِعْ ذَلِكَ البَابَ أَوِ احْفَظْهُ',
        transliteration: "Al-walidu awsatu abwabil-jannati fa-in shi'ta fa-adi' dhalikal-baba awihfazh",
        translation: 'The father is the middle gate of Paradise. So guard that gate or lose it.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Abu Darda (RA)',
        category: 'family'
      },
      {
        id: 47,
        arabic: 'تَهَادُوا تَحَابُّوا',
        transliteration: "Tahaadaw tahaabbu",
        translation: 'Exchange gifts, you will love one another.',
        source: 'Al-Adab Al-Mufrad',
        narrator: 'Abu Hurairah (RA)',
        category: 'family'
      },
      {
        id: 48,
        arabic: 'أَكْمَلُ المُؤْمِنِينَ إِيمَانًا أَحْسَنُهُمْ خُلُقًا وَخِيَارُكُمْ خِيَارُكُمْ لِنِسَائِهِمْ',
        transliteration: "Akmalul-mu'minina imanan ahsanuhum khuluqan wa khiyarukum khiyarukum li-nisa'ihim",
        translation: 'The most complete of believers in faith are those with the best character, and the best of you are those who are best to their wives.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Abu Hurairah (RA)',
        category: 'family'
      },
    ]
  },
  {
    id: 'dua',
    name: 'Supplications',
    arabicName: 'الدعاء',
    hadiths: [
      {
        id: 49,
        arabic: 'الدُّعَاءُ هُوَ العِبَادَةُ',
        transliteration: "Ad-du'a'u huwal-'ibadah",
        translation: 'Supplication is the essence of worship.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'An-Numan ibn Bashir (RA)',
        category: 'dua'
      },
      {
        id: 50,
        arabic: 'مَا مِنْ مُسْلِمٍ يَدْعُو بِدَعْوَةٍ لَيْسَ فِيهَا إِثْمٌ وَلاَ قَطِيعَةُ رَحِمٍ إِلاَّ أَعْطَاهُ اللَّهُ بِهَا إِحْدَى ثَلاَثٍ',
        transliteration: "Ma min muslimin yad'u bi-da'watin laysa fiha ithmun wa la qati'atu rahimin illa a'tahu Allahu biha ihda thalath",
        translation: 'No Muslim supplicates with a supplication that does not contain sin or severing family ties except that Allah will give him one of three things.',
        source: 'Musnad Ahmad',
        narrator: 'Abu Sa\'id Al-Khudri (RA)',
        category: 'dua'
      },
      {
        id: 51,
        arabic: 'أَقْرَبُ مَا يَكُونُ العَبْدُ مِنْ رَبِّهِ وَهُوَ سَاجِدٌ فَأَكْثِرُوا الدُّعَاءَ',
        transliteration: "Aqrabu ma yakunul-'abdu min rabbihi wa huwa sajidun fa-akthirud-du'a'",
        translation: 'The closest a servant is to his Lord is when he is prostrating, so increase your supplications.',
        source: 'Sahih Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'dua'
      },
      {
        id: 52,
        arabic: 'ادْعُوا اللَّهَ وَأَنْتُمْ مُوقِنُونَ بِالإِجَابَةِ',
        transliteration: "Ud'ullaha wa antum muqinuna bil-ijabah",
        translation: 'Call upon Allah while being certain of being answered.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Abu Hurairah (RA)',
        category: 'dua'
      },
      {
        id: 53,
        arabic: 'دَعْوَةُ المَظْلُومِ مُسْتَجَابَةٌ وَإِنْ كَانَ فَاجِرًا فُجُورُهُ عَلَى نَفْسِهِ',
        transliteration: "Da'watul-mazlumi mustajabatun wa in kana fajiran fujuruhu 'ala nafsih",
        translation: 'The supplication of the oppressed is answered, even if he is a sinner, for his sin is upon himself.',
        source: 'Musnad Ahmad',
        narrator: 'Abu Hurairah (RA)',
        category: 'dua'
      },
      {
        id: 54,
        arabic: 'يُسْتَجَابُ لأَحَدِكُمْ مَا لَمْ يَعْجَلْ يَقُولُ دَعَوْتُ فَلَمْ يُسْتَجَبْ لِي',
        transliteration: "Yustajabi li-ahadikum ma lam ya'jal yaqulu da'awtu falam yustajab li",
        translation: 'The supplication of any one of you is answered as long as he is not impatient, saying "I prayed but was not answered."',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'dua'
      },
      {
        id: 55,
        arabic: 'ثَلاَثُ دَعَوَاتٍ مُسْتَجَابَاتٌ لاَ شَكَّ فِيهِنَّ: دَعْوَةُ الوَالِدِ، وَدَعْوَةُ المُسَافِرِ، وَدَعْوَةُ المَظْلُومِ',
        transliteration: "Thalath da'awatin mustajabtun la shakka fihinna: da'watul-walid, wa da'watul-musafir, wa da'watul-mazlum",
        translation: 'Three supplications are answered without doubt: the supplication of a parent, the supplication of a traveler, and the supplication of the oppressed.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Abu Hurairah (RA)',
        category: 'dua'
      },
      {
        id: 56,
        arabic: 'مَا عَلَى الأَرْضِ مُسْلِمٌ يَدْعُو اللَّهَ بِدَعْوَةٍ إِلاَّ آتَاهُ اللَّهُ إِيَّاهَا أَوْ صَرَفَ عَنْهُ مِنَ السُّوءِ مِثْلَهَا مَا لَمْ يَدْعُ بِإِثْمٍ أَوْ قَطِيعَةِ رَحِمٍ',
        transliteration: "Ma 'alal-ardi muslimun yad'ullaha bi-da'watin illa atahullahu iyyaha aw sarafa 'anhu minas-su'i mithlaha ma lam yad'u bi-ithmin aw qati'ati rahim",
        translation: 'There is no Muslim on earth who calls upon Allah with a supplication except that Allah will grant it to him or avert an equivalent evil from him, as long as he does not pray for something sinful or for severing family ties.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Ubadah ibn As-Samit (RA)',
        category: 'dua'
      },
      {
        id: 57,
        arabic: 'إِنَّ اللَّهَ حَيِيٌّ كَرِيمٌ يَسْتَحْيِي إِذَا رَفَعَ الرَّجُلُ إِلَيْهِ يَدَيْهِ أَنْ يَرُدَّهُمَا صِفْرًا خَائِبَتَيْنِ',
        transliteration: "Innallaha hayyiyun karimun yastahyi idha rafa'ar-rajulu ilayhi yadayhi an yaruddahuma sifran kha'ibatayn",
        translation: 'Allah is Modest and Generous, and He is shy when His servant raises his hands to Him to turn them away empty-handed.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Salman Al-Farisi (RA)',
        category: 'dua'
      },
      {
        id: 58,
        arabic: 'دَعْوَةُ الأَخِ لأَخِيهِ بِظَهْرِ الغَيْبِ مُسْتَجَابَةٌ',
        transliteration: "Da'watul-akhi li-akhihi bi-zahril-ghaybi mustajabah",
        translation: 'The supplication of a Muslim for his brother in his absence is answered.',
        source: 'Sahih Muslim',
        narrator: 'Abu Darda (RA)',
        category: 'dua'
      },
    ]
  },
  {
    id: 'daily_life',
    name: 'Daily Life',
    arabicName: 'الحياة اليومية',
    hadiths: [
      {
        id: 59,
        arabic: 'مَنْ صَلَّى الفَجْرَ فِي جَمَاعَةٍ ثُمَّ قَعَدَ يَذْكُرُ اللَّهَ حَتَّى تَطْلُعَ الشَّمْسُ ثُمَّ صَلَّى رَكْعَتَيْنِ كَانَتْ لَهُ كَأَجْرِ حَجَّةٍ وَعُمْرَةٍ تَامَّةٍ',
        transliteration: "Man sallal-fajra fi jama'atin thumma qa'ada yadhkurullaha hatta tatlu'ash-shamsu thumma salla rak'atayni kanat lahu ka-ajri hajjatin wa 'umratin tammah",
        translation: 'Whoever prays Fajr in congregation, then sits remembering Allah until the sun rises, then prays two rak\'ahs, will have a reward like that of Hajj and \'Umrah, complete.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Anas ibn Malik (RA)',
        category: 'daily_life'
      },
      {
        id: 60,
        arabic: 'إِنَّ اللَّهَ يُحِبُّ إِذَا عَمِلَ أَحَدُكُمْ عَمَلاً أَنْ يُتْقِنَهُ',
        transliteration: "Innallaha yuhibbu idha 'amila ahadukum 'amalan an yutqinah",
        translation: 'Allah loves that when one of you does a task, he does it with excellence.',
        source: 'Al-Bayhaqi',
        narrator: 'Aisha (RA)',
        category: 'daily_life'
      },
      {
        id: 61,
        arabic: 'اليَدُ العُلْيَا خَيْرٌ مِنَ اليَدِ السُّفْلَى',
        transliteration: "Al-yadul-'ulya khayrun minal-yadis-sufla",
        translation: 'The upper hand (giving) is better than the lower hand (receiving).',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'daily_life'
      },
      {
        id: 62,
        arabic: 'الكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ',
        transliteration: "Al-kalimatut-tayyibatu sadaqah",
        translation: 'A good word is charity.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'daily_life'
      },
      {
        id: 63,
        arabic: 'لاَ ضَرَرَ وَلاَ ضِرَارَ',
        transliteration: "La darara wa la dirar",
        translation: 'There should be no harming or reciprocating harm.',
        source: 'Sunan Ibn Majah',
        narrator: 'Ibn Abbas (RA)',
        category: 'daily_life'
      },
      {
        id: 64,
        arabic: 'أَحَبُّ النَّاسِ إِلَى اللَّهِ أَنْفَعُهُمْ لِلنَّاسِ',
        transliteration: "Ahabbun-nasi ilallahi anfa'uhum lin-nas",
        translation: 'The most beloved of people to Allah are those who are most beneficial to people.',
        source: 'Al-Mu\'jam Al-Awsat',
        narrator: 'Abdullah ibn Umar (RA)',
        category: 'daily_life'
      },
      {
        id: 65,
        arabic: 'مَنْ أَصْبَحَ مِنْكُمْ آمِنًا فِي سِرْبِهِ مُعَافًى فِي جَسَدِهِ عِنْدَهُ قُوتُ يَوْمِهِ فَكَأَنَّمَا حِيزَتْ لَهُ الدُّنْيَا',
        transliteration: "Man asbaha minkum aminan fi sirbihi mu'afan fi jasadihi 'indahu qutu yawmihi faka-annama hizat lahud-dunya",
        translation: 'Whoever among you wakes up secure in his home, healthy in his body, having food for the day, it is as if he has been given the whole world.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Ubaydullah ibn Mihsan (RA)',
        category: 'daily_life'
      },
      {
        id: 66,
        arabic: 'الدُّنْيَا سِجْنُ المُؤْمِنِ وَجَنَّةُ الكَافِرِ',
        transliteration: "Ad-dunya sijnul-mu'mini wa jannatul-kafir",
        translation: 'The world is a prison for the believer and a paradise for the disbeliever.',
        source: 'Sahih Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'daily_life'
      },
      {
        id: 67,
        arabic: 'كُنْ فِي الدُّنْيَا كَأَنَّكَ غَرِيبٌ أَوْ عَابِرُ سَبِيلٍ',
        transliteration: "Kun fid-dunya ka-annaka gharibun aw 'abiru sabil",
        translation: 'Be in this world as if you were a stranger or a traveler.',
        source: 'Sahih Al-Bukhari',
        narrator: 'Abdullah ibn Umar (RA)',
        category: 'daily_life'
      },
      {
        id: 68,
        arabic: 'مَا قَلَّ وَكَفَى خَيْرٌ مِمَّا كَثُرَ وَأَلْهَى',
        transliteration: "Ma qalla wa kafa khayrun mimma kathura wa alha",
        translation: 'What is little but sufficient is better than what is abundant but distracting.',
        source: 'Abu Ya\'la',
        narrator: 'Abu Darda (RA)',
        category: 'daily_life'
      },
    ]
  },
  {
    id: 'mercy',
    name: 'Mercy & Forgiveness',
    arabicName: 'الرحمة والمغفرة',
    hadiths: [
      {
        id: 69,
        arabic: 'الرَّاحِمُونَ يَرْحَمُهُمُ الرَّحْمَنُ، ارْحَمُوا مَنْ فِي الأَرْضِ يَرْحَمْكُمْ مَنْ فِي السَّمَاءِ',
        transliteration: "Ar-rahimuna yarhamuhum ar-Rahman, irhamoo man fil-ard yarhamkum man fis-sama'",
        translation: 'The merciful are shown mercy by the Most Merciful. Show mercy to those on earth, and the One in the heavens will show mercy to you.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Abdullah ibn Amr (RA)',
        category: 'mercy'
      },
      {
        id: 70,
        arabic: 'مَنْ لاَ يَرْحَمُ لاَ يُرْحَمُ',
        transliteration: "Man la yarham la yurham",
        translation: 'He who does not show mercy will not be shown mercy.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Jarir ibn Abdullah (RA)',
        category: 'mercy'
      },
      {
        id: 71,
        arabic: 'وَالَّذِي نَفْسِي بِيَدِهِ لَوْ لَمْ تُذْنِبُوا لَذَهَبَ اللَّهُ بِكُمْ وَلَجَاءَ بِقَوْمٍ يُذْنِبُونَ فَيَسْتَغْفِرُونَ اللَّهَ فَيَغْفِرُ لَهُمْ',
        transliteration: "Walladhi nafsi biyadihi law lam tudhnibu ladhahab Allahu bikum walaja'a bi-qawmin yudhnibbuna fayastaghfiruna Allaha fayaghfiru lahum",
        translation: 'By the One in Whose hand is my soul, if you did not sin, Allah would replace you with people who would sin and then seek forgiveness from Allah, and He would forgive them.',
        source: 'Sahih Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'mercy'
      },
      {
        id: 72,
        arabic: 'إِنَّ اللَّهَ يَبْسُطُ يَدَهُ بِاللَّيْلِ لِيَتُوبَ مُسِيءُ النَّهَارِ وَيَبْسُطُ يَدَهُ بِالنَّهَارِ لِيَتُوبَ مُسِيءُ اللَّيْلِ',
        transliteration: "Innallaha yabsutu yadahu bil-layli liyatuba musi'un-nahari wa yabsutu yadahu bin-nahari liyatuba musi'ul-layl",
        translation: 'Allah extends His hand at night to accept the repentance of those who sinned during the day, and extends His hand during the day to accept the repentance of those who sinned at night.',
        source: 'Sahih Muslim',
        narrator: 'Abu Musa Al-Ashari (RA)',
        category: 'mercy'
      },
      {
        id: 73,
        arabic: 'التَّائِبُ مِنَ الذَّنْبِ كَمَنْ لاَ ذَنْبَ لَهُ',
        transliteration: "At-ta'ibu minadh-dhanbi kaman la dhanba lah",
        translation: 'The one who repents from sin is like one who has no sin.',
        source: 'Sunan Ibn Majah',
        narrator: 'Abdullah ibn Mas\'ud (RA)',
        category: 'mercy'
      },
      {
        id: 74,
        arabic: 'مَنْ تَابَ قَبْلَ أَنْ تَطْلُعَ الشَّمْسُ مِنْ مَغْرِبِهَا تَابَ اللَّهُ عَلَيْهِ',
        transliteration: "Man taba qabla an tatlu'ash-shamsu min maghribiha tabAllahu 'alayh",
        translation: 'Whoever repents before the sun rises from the west, Allah will accept his repentance.',
        source: 'Sahih Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'mercy'
      },
      {
        id: 75,
        arabic: 'لَلَّهُ أَشَدُّ فَرَحًا بِتَوْبَةِ عَبْدِهِ مِنْ أَحَدِكُمْ سَقَطَ عَلَى بَعِيرِهِ وَقَدْ أَضَلَّهُ فِي أَرْضِ فَلاَةٍ',
        transliteration: "Lallahu ashaddu farahan bi-tawbati 'abdihi min ahadikum saqata 'ala ba'irihi wa qad adallahu fi ard falah",
        translation: 'Allah is more pleased with the repentance of His servant than one of you who finds his camel after losing it in a barren land.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Abdullah ibn Mas\'ud (RA)',
        category: 'mercy'
      },
      {
        id: 76,
        arabic: 'إِنَّ اللَّهَ كَتَبَ الحَسَنَاتِ وَالسَّيِّئَاتِ ثُمَّ بَيَّنَ ذَلِكَ فَمَنْ هَمَّ بِحَسَنَةٍ فَلَمْ يَعْمَلْهَا كَتَبَهَا اللَّهُ لَهُ عِنْدَهُ حَسَنَةً كَامِلَةً',
        transliteration: "Innallaha katabal-hasanati was-sayyi'ati thumma bayyana dhalika faman hamma bi-hasanatin falam ya'malha katabahallahu lahu 'indahu hasanatan kamilah",
        translation: 'Allah has recorded good deeds and bad deeds. Whoever intends to do a good deed but does not do it, Allah writes it for him as a complete good deed.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Ibn Abbas (RA)',
        category: 'mercy'
      },
      {
        id: 77,
        arabic: 'قَالَ اللَّهُ تَعَالَى: يَا ابْنَ آدَمَ إِنَّكَ مَا دَعَوْتَنِي وَرَجَوْتَنِي غَفَرْتُ لَكَ عَلَى مَا كَانَ فِيكَ وَلاَ أُبَالِي',
        transliteration: "Qalallahu ta'ala: Ya bna Adam innaka ma da'awtani wa rajawtani ghafartu laka 'ala ma kana fika wa la ubali",
        translation: 'Allah says: O son of Adam, as long as you call upon Me and place your hope in Me, I will forgive you for what you have done, and I will not mind.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Anas ibn Malik (RA)',
        category: 'mercy'
      },
      {
        id: 78,
        arabic: 'مَنْ عَفَا عَنْ مَظْلِمَةٍ أَبْدَلَهُ اللَّهُ بِهَا عِزًّا يَوْمَ القِيَامَةِ',
        transliteration: "Man 'afa 'an mazlimatin abdalahullahu biha 'izzan yawmal-qiyamah",
        translation: 'Whoever forgives a wrong done to him, Allah will give him honor on the Day of Resurrection in its place.',
        source: 'Musnad Ahmad',
        narrator: 'Ubadah ibn As-Samit (RA)',
        category: 'mercy'
      },
    ]
  },
  {
    id: 'patience',
    name: 'Patience & Trust',
    arabicName: 'الصبر والتوكل',
    hadiths: [
      {
        id: 79,
        arabic: 'عَجَبًا لأَمْرِ المُؤْمِنِ إِنَّ أَمْرَهُ كُلَّهُ خَيْرٌ وَلَيْسَ ذَاكَ لأَحَدٍ إِلاَّ لِلْمُؤْمِنِ',
        transliteration: "'Ajaban li-amril-mu'mini inna amrahu kullahu khayrun wa laysa dhaka li-ahadin illa lil-mu'min",
        translation: 'How wonderful is the affair of the believer, for all his affairs are good, and that is for no one but the believer.',
        source: 'Sahih Muslim',
        narrator: 'Suhaib (RA)',
        category: 'patience'
      },
      {
        id: 80,
        arabic: 'مَا يُصِيبُ المُسْلِمَ مِنْ نَصَبٍ وَلاَ وَصَبٍ وَلاَ هَمٍّ وَلاَ حَزَنٍ وَلاَ أَذًى وَلاَ غَمٍّ حَتَّى الشَّوْكَةِ يُشَاكُهَا إِلاَّ كَفَّرَ اللَّهُ بِهَا مِنْ خَطَايَاهُ',
        transliteration: "Ma yusibul-muslima min nasabin wa la wasabin wa la hammin wa la hazanin wa la adhan wa la ghammin hattash-shawkati yushakuha illa kaffarallahu biha min khataayah",
        translation: 'No fatigue, disease, sorrow, sadness, hurt, or distress befalls a Muslim, even if it were the prick of a thorn, but Allah expiates some of his sins for it.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Abu Sa\'id Al-Khudri (RA)',
        category: 'patience'
      },
      {
        id: 81,
        arabic: 'إِنَّ عِظَمَ الجَزَاءِ مَعَ عِظَمِ البَلاَءِ',
        transliteration: "Inna 'izamal-jaza'i ma'a 'izamil-bala'",
        translation: 'The greatness of the reward is proportionate to the greatness of the trial.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Anas ibn Malik (RA)',
        category: 'patience'
      },
      {
        id: 82,
        arabic: 'لَوْ أَنَّكُمْ تَوَكَّلُونَ عَلَى اللَّهِ حَقَّ تَوَكُّلِهِ لَرَزَقَكُمْ كَمَا يَرْزُقُ الطَّيْرَ تَغْدُو خِمَاصًا وَتَرُوحُ بِطَانًا',
        transliteration: "Law annakum tawakkaluna 'alallahi haqqa tawakkulihi larazaqakum kama yarzuqut-tayra taghdu khimasan wa taruhu bitanan",
        translation: 'If you were to rely upon Allah with true reliance, He would provide for you as He provides for the birds: they go out in the morning hungry and return full.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Umar ibn Al-Khattab (RA)',
        category: 'patience'
      },
      {
        id: 83,
        arabic: 'احْفَظِ اللَّهَ يَحْفَظْكَ احْفَظِ اللَّهَ تَجِدْهُ تُجَاهَكَ',
        transliteration: "Ihfazillaha yahfazka, ihfazillaha tajidhu tujahak",
        translation: 'Protect Allah (His commands) and He will protect you. Protect Allah and you will find Him before you.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Ibn Abbas (RA)',
        category: 'patience'
      },
      {
        id: 84,
        arabic: 'وَاعْلَمْ أَنَّ مَا أَصَابَكَ لَمْ يَكُنْ لِيُخْطِئَكَ وَمَا أَخْطَأَكَ لَمْ يَكُنْ لِيُصِيبَكَ',
        transliteration: "Wa'lam anna ma asabaka lam yakun liyukhti'aka wa ma akhta'aka lam yakun liyusibak",
        translation: 'Know that what has befallen you was not going to miss you, and what has missed you was not going to befall you.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Ibn Abbas (RA)',
        category: 'patience'
      },
      {
        id: 85,
        arabic: 'وَاعْلَمْ أَنَّ النَّصْرَ مَعَ الصَّبْرِ وَأَنَّ الفَرَجَ مَعَ الكَرْبِ وَأَنَّ مَعَ العُسْرِ يُسْرًا',
        transliteration: "Wa'lam annan-nasra ma'as-sabri wa annal-faraja ma'al-karbi wa anna ma'al-'usri yusra",
        translation: 'Know that victory comes with patience, relief comes with affliction, and with hardship comes ease.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Ibn Abbas (RA)',
        category: 'patience'
      },
      {
        id: 86,
        arabic: 'إِنَّمَا الصَّبْرُ عِنْدَ الصَّدْمَةِ الأُولَى',
        transliteration: "Innamas-sabru 'indas-sadmatil-ula",
        translation: 'True patience is at the first stroke of calamity.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Anas ibn Malik (RA)',
        category: 'patience'
      },
      {
        id: 87,
        arabic: 'مَنْ يَتَصَبَّرْ يُصَبِّرْهُ اللَّهُ وَمَا أُعْطِيَ أَحَدٌ عَطَاءً خَيْرًا وَأَوْسَعَ مِنَ الصَّبْرِ',
        transliteration: "Man yatasabbary yusabbirhu Allah, wa ma u'tiya ahadun 'ata'an khayran wa awsa'a minas-sabr",
        translation: 'Whoever seeks to be patient, Allah will grant him patience. No one is given a gift better and more comprehensive than patience.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Abu Sa\'id Al-Khudri (RA)',
        category: 'patience'
      },
      {
        id: 88,
        arabic: 'إِنَّ اللَّهَ إِذَا أَحَبَّ قَوْمًا ابْتَلاَهُمْ',
        transliteration: "Innallaha idha ahabba qawman ibtalaahum",
        translation: 'When Allah loves a people, He tests them.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Anas ibn Malik (RA)',
        category: 'patience'
      },
    ]
  },
  {
    id: 'remembrance',
    name: 'Dhikr & Remembrance',
    arabicName: 'الذكر',
    hadiths: [
      {
        id: 89,
        arabic: 'مَثَلُ الَّذِي يَذْكُرُ رَبَّهُ وَالَّذِي لاَ يَذْكُرُ رَبَّهُ مَثَلُ الحَيِّ وَالمَيِّتِ',
        transliteration: "Mathalul-ladhi yadhkuru rabbahu walladhi la yadhkuru rabbahu mathalul-hayyi wal-mayyit",
        translation: 'The example of the one who remembers his Lord and the one who does not is like the example of the living and the dead.',
        source: 'Sahih Al-Bukhari',
        narrator: 'Abu Musa Al-Ashari (RA)',
        category: 'remembrance'
      },
      {
        id: 90,
        arabic: 'كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ ثَقِيلَتَانِ فِي المِيزَانِ حَبِيبَتَانِ إِلَى الرَّحْمَنِ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ سُبْحَانَ اللَّهِ العَظِيمِ',
        transliteration: "Kalimatani khafifatani 'alal-lisani thaqilatani fil-mizani habibatani ilar-Rahman: Subhanallahi wa bihamdihi, Subhanallahil-'Azim",
        translation: 'Two words are light on the tongue, heavy on the scale, and beloved to the Most Merciful: Glory be to Allah and His praise, Glory be to Allah the Almighty.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'remembrance'
      },
      {
        id: 91,
        arabic: 'أَلاَ أُنَبِّئُكُمْ بِخَيْرِ أَعْمَالِكُمْ وَأَزْكَاهَا عِنْدَ مَلِيكِكُمْ وَأَرْفَعِهَا فِي دَرَجَاتِكُمْ وَخَيْرٌ لَكُمْ مِنْ إِنْفَاقِ الذَّهَبِ وَالوَرِقِ... ذِكْرُ اللَّهِ تَعَالَى',
        transliteration: "Ala unabbi'ukum bi-khayri a'malikum wa azkaaha 'inda malikakum wa arfa'iha fi darajatikum wa khayrun lakum min infaqidh-dhahabi wal-wariq... dhikrullahi ta'ala",
        translation: 'Shall I not tell you of the best of your deeds, the purest before your King, the highest in your ranks, better for you than spending gold and silver... remembrance of Allah.',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Abu Darda (RA)',
        category: 'remembrance'
      },
      {
        id: 92,
        arabic: 'مَنْ قَالَ لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ لَهُ المُلْكُ وَلَهُ الحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ مِائَةَ مَرَّةٍ كَانَتْ لَهُ عَدْلَ عَشْرِ رِقَابٍ',
        transliteration: "Man qala la ilaha illallahu wahdahu la sharika lahu lahul-mulku wa lahul-hamdu wa huwa 'ala kulli shay'in qadir mi'ata marratin kanat lahu 'adla 'ashri riqab",
        translation: 'Whoever says "There is no god but Allah, alone, without partner, His is the dominion and His is the praise, and He is over all things capable" one hundred times, it will be equivalent to freeing ten slaves for him.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'remembrance'
      },
      {
        id: 93,
        arabic: 'مَنْ قَالَ سُبْحَانَ اللَّهِ وَبِحَمْدِهِ فِي يَوْمٍ مِائَةَ مَرَّةٍ حُطَّتْ خَطَايَاهُ وَإِنْ كَانَتْ مِثْلَ زَبَدِ البَحْرِ',
        transliteration: "Man qala Subhanallahi wa bihamdihi fi yawmin mi'ata marratin huttat khataayahu wa in kanat mithla zabadil-bahr",
        translation: 'Whoever says "Glory be to Allah and His praise" one hundred times a day, his sins will be erased even if they were like the foam of the sea.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'remembrance'
      },
      {
        id: 94,
        arabic: 'لأَنْ أَقُولَ سُبْحَانَ اللَّهِ وَالحَمْدُ لِلَّهِ وَلاَ إِلَهَ إِلاَّ اللَّهُ وَاللَّهُ أَكْبَرُ أَحَبُّ إِلَيَّ مِمَّا طَلَعَتْ عَلَيْهِ الشَّمْسُ',
        transliteration: "La'an aqula Subhanallahi wal-hamdulillahi wa la ilaha illallahu wallahu akbar ahabbu ilayya mimma tala'at 'alayhish-shams",
        translation: 'For me to say "Glory be to Allah, praise be to Allah, there is no god but Allah, and Allah is the Greatest" is more beloved to me than all that the sun has risen upon.',
        source: 'Sahih Muslim',
        narrator: 'Abu Hurairah (RA)',
        category: 'remembrance'
      },
      {
        id: 95,
        arabic: 'سَيِّدُ الاسْتِغْفَارِ أَنْ تَقُولَ: اللَّهُمَّ أَنْتَ رَبِّي لاَ إِلَهَ إِلاَّ أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ',
        transliteration: "Sayyidul-istighfari an taqul: Allahumma anta Rabbi la ilaha illa anta khalaqtani wa ana 'abduka wa ana 'ala 'ahdika wa wa'dika mastata't",
        translation: 'The master of asking forgiveness is to say: O Allah, You are my Lord, there is no god but You, You created me and I am Your servant, and I am upon Your covenant and promise as much as I can.',
        source: 'Sahih Al-Bukhari',
        narrator: 'Shaddad ibn Aws (RA)',
        category: 'remembrance'
      },
      {
        id: 96,
        arabic: 'أَفْضَلُ الذِّكْرِ لاَ إِلَهَ إِلاَّ اللَّهُ وَأَفْضَلُ الدُّعَاءِ الحَمْدُ لِلَّهِ',
        transliteration: "Afdhalud-dhikri la ilaha illallah wa afdhalud-du'a'il-hamdulillah",
        translation: 'The best remembrance is "There is no god but Allah" and the best supplication is "Praise be to Allah."',
        source: 'Sunan At-Tirmidhi',
        narrator: 'Jabir (RA)',
        category: 'remembrance'
      },
      {
        id: 97,
        arabic: 'مَا مِنْ قَوْمٍ يَقُومُونَ مِنْ مَجْلِسٍ لاَ يَذْكُرُونَ اللَّهَ فِيهِ إِلاَّ قَامُوا عَنْ مِثْلِ جِيفَةِ حِمَارٍ',
        transliteration: "Ma min qawmin yaqumuna min majlisin la yadhkurunallaha fihi illa qamu 'an mithli jifati himar",
        translation: 'No people rise from an assembly in which they do not remember Allah except that they rise from it like a carcass of a donkey.',
        source: 'Sunan Abu Dawud',
        narrator: 'Abu Hurairah (RA)',
        category: 'remembrance'
      },
      {
        id: 98,
        arabic: 'لاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ كَنْزٌ مِنْ كُنُوزِ الجَنَّةِ',
        transliteration: "La hawla wa la quwwata illa billahi kanzun min kunuzil-jannah",
        translation: '"There is no power and no strength except with Allah" is a treasure from the treasures of Paradise.',
        source: 'Sahih Al-Bukhari & Muslim',
        narrator: 'Abu Musa Al-Ashari (RA)',
        category: 'remembrance'
      },
    ]
  },
];

export const allHadiths = hadithCategories.flatMap(cat => cat.hadiths);