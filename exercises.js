// Baza ćwiczeń z hantlami i na maszynach dla poszczególnych partii mięśniowych

export const MUSCLE_GROUPS = [
  { id: 'all', name: 'Wszystkie', icon: '⚡', color: '#a3e635' },
  { id: 'chest', name: 'Klatka piersiowa', icon: '🛡️', color: '#f43f5e' },
  { id: 'back', name: 'Plecy', icon: '🪽', color: '#38bdf8' },
  { id: 'shoulders', name: 'Barki', icon: '🏔️', color: '#f59e0b' },
  { id: 'arms', name: 'Ramiona', icon: '💪', color: '#a855f7' },
  { id: 'legs', name: 'Nogi', icon: '🦵', color: '#10b981' },
  { id: 'core', name: 'Brzuch', icon: '🔥', color: '#ec4899' }
];

export const EXERCISES = [
  {
    id: 'db-bench-press',
    name: 'Wyciskanie hantli na ławce płaskiej',
    muscleGroup: 'chest',
    muscleGroupName: 'Klatka piersiowa',
    equipment: 'dumbbells',
    equipmentName: 'Hantle',
    difficulty: 'Początkujący',
    defaultSets: 4,
    defaultReps: '10-12',
    defaultWeight: 20,
    restSeconds: 90,
    animType: 'db-bench-press',
    headView: 'side',
    aiImage: 'assets/ex-chest.jpg',
    primaryMuscles: ['Piersiowy większy'],
    secondaryMuscles: ['Triceps', 'Przedni akton barków'],
    tempo: '2-1-1-0',
    breathing: 'Wdech przy opuszczaniu hantli, wydech przy wyciskaniu w górę.',
    steps: [
      'Połóż się na ławce płaskiej, stopy postaw stabilnie na podłodze, lekko ściągnij łopatki.',
      'Chwyć hantle nachwytem i unieś je nad klatkę piersiową na wyprostowanych ramionach.',
      'Powoli opuszczaj hantle w stronę zewnętrznej części klatki, prowadząc łokcie pod kątem ok. 45°.',
      'Dynamicznie wyciśnij hantle w górę, napinając mięśnie klatki piersiowej bez uderzania hantlami.'
    ],
    mistakes: [
      'Zbyt szerokie odwodzenie łokci (90° od tułowia) przeciążające barki.',
      'Odrywanie pośladków lub stóp od podłoża podczas wyciskania.',
      'Odbijanie ciężaru w dolnej fazie zamiast kontrolowanego zatrzymania.'
    ]
  },
  {
    id: 'machine-pec-deck',
    name: 'Rozpiętki na maszynie Butterfly',
    muscleGroup: 'chest',
    muscleGroupName: 'Klatka piersiowa',
    equipment: 'machine',
    equipmentName: 'Maszyna',
    difficulty: 'Początkujący',
    defaultSets: 3,
    defaultReps: '12-15',
    defaultWeight: 45,
    restSeconds: 60,
    animType: 'machine-pec-deck',
    headView: 'front',
    aiImage: 'assets/ex-chest.jpg',
    primaryMuscles: ['Piersiowy większy (środek)'],
    secondaryMuscles: ['Przedni akton barków'],
    tempo: '2-1-1-1',
    breathing: 'Wydech przy łączeniu ramion przed sobą, wdech przy kontrolowanym otwieraniu.',
    steps: [
      'Ustaw wysokość siedziska tak, aby uchwyty znajdowały się na wysokości środka klatki piersiowej.',
      'Oprzyj plecy i głowę o oparcie, chwyć uchwyty z lekko ugiętymi łokciami.',
      'Przyciągnij ramiona do siebie po łuku, mocno ściskając klatkę przez 1 sekundę w szczytowym punkcie.',
      'Powoli wróć do pozycji wyjściowej, czując kontrolowane rozciągnięcie mięśni.'
    ],
    mistakes: [
      'Zbyt głębokie cofanie ramion poza linię barków.',
      'Unoszenie barków w stronę uszu podczas ruchu.',
      'Zbyt szybkie opuszczanie stosu obciążenia.'
    ]
  },
  {
    id: 'machine-lat-pulldown',
    name: 'Ściąganie drążka wyciągu górnego',
    muscleGroup: 'back',
    muscleGroupName: 'Plecy',
    equipment: 'machine',
    equipmentName: 'Maszyna',
    difficulty: 'Początkujący',
    defaultSets: 4,
    defaultReps: '10-12',
    defaultWeight: 55,
    restSeconds: 90,
    animType: 'machine-lat-pulldown',
    headView: 'front',
    aiImage: 'assets/ex-back.jpg',
    primaryMuscles: ['Najszerszy grzbietu'],
    secondaryMuscles: ['Biceps', 'Równoległoboczny', 'Tylny akton barku'],
    tempo: '2-1-1-1',
    breathing: 'Wydech podczas ściągania drążka do klatki, wdech podczas powrotu w górę.',
    steps: [
      'Usiądź na maszynie i zablokuj uda pod wałkami stabilizującymi.',
      'Chwyć drążek szerzej niż szerokość barków, lekko odchyl tułów (ok. 15°).',
      'Zacznij ruch od ściągnięcia łopatek w dół, następnie przyciągnij drążek do górnej części klatki.',
      'Kontrolowanym ruchem wróć ramionami do pełnego wyprostu i rozciągnięcia najszerszego.'
    ],
    mistakes: [
      'Mocne bujanie tułowiem i szarpanie ciężaru pędem.',
      'Ściąganie drążka za kark (niepotrzebne obciążenie stawów barkowych).',
      'Ciągnięcie samymi bicepsami bez pracy łopatek.'
    ]
  },
  {
    id: 'db-one-arm-row',
    name: 'Wiosłowanie hantlem w opadzie',
    muscleGroup: 'back',
    muscleGroupName: 'Plecy',
    equipment: 'dumbbells',
    equipmentName: 'Hantle',
    difficulty: 'Średniozaawansowany',
    defaultSets: 4,
    defaultReps: '10-12 / str.',
    defaultWeight: 22,
    restSeconds: 75,
    animType: 'db-row',
    headView: 'side',
    aiImage: 'assets/ex-back.jpg',
    primaryMuscles: ['Najszerszy grzbietu', 'Czworoboczny (środek)'],
    secondaryMuscles: ['Biceps', 'Tylny akton barku', 'Prostowniki'],
    tempo: '2-1-1-0',
    breathing: 'Wydech przy przyciąganiu hantla do biodra, wdech przy opuszczaniu.',
    steps: [
      'Oprzyj jedną dłoń i kolano o ławkę płaską, utrzymując plecy całkowicie proste i równoległe do podłoża.',
      'W drugiej ręce trzymaj hantel opuszczony swobodnie w dół.',
      'Przyciągnij hantel po łuku w stronę biodra, prowadząc łokieć blisko tułowia i ściągając łopatkę.',
      'Powoli opuść hantel do pełnego rozciągnięcia bez skręcania tułowia.'
    ],
    mistakes: [
      'Zaokrąglanie odcinka lędźwiowego kręgosłupa.',
      'Ciągnięcie hantla pionowo do barku zamiast do biodra.',
      'Nadmierna rotacja tułowia przy podnoszeniu ciężaru.'
    ]
  },
  {
    id: 'db-shoulder-press',
    name: 'Wyciskanie hantli nad głowę siedząc',
    muscleGroup: 'shoulders',
    muscleGroupName: 'Barki',
    equipment: 'dumbbells',
    equipmentName: 'Hantle',
    difficulty: 'Początkujący',
    defaultSets: 4,
    defaultReps: '8-12',
    defaultWeight: 16,
    restSeconds: 90,
    animType: 'db-shoulder-press',
    headView: 'front',
    aiImage: null,
    primaryMuscles: ['Przedni i boczny akton barków'],
    secondaryMuscles: ['Triceps', 'Czworoboczny (góra)'],
    tempo: '2-0-1-0',
    breathing: 'Wydech przy wyciskaniu hantli nad głowę, wdech przy opuszczaniu do linii uszu.',
    steps: [
      'Usiądź na ławce z oparciem ustawionym pionowo (ok. 80–85°), stopy oprzyj pewnie na ziemi.',
      'Unieś hantle na wysokość uszu, łokcie skieruj lekko do przodu (płaszczyzna łopatki).',
      'Wyciśnij hantle płynnie nad głowę prawie do pełnego wyprostu łokci.',
      'Powoli opuść ciężar pod pełną kontrolą do pozycji startowej.'
    ],
    mistakes: [
      'Przeprostowywanie odcinka lędźwiowego i odrywanie pleców od oparcia.',
      'Uderzanie hantlami o siebie w górnej fazie.',
      'Zbyt głębokie opuszczanie łokci powodujące dyskomfort w barkach.'
    ]
  },
  {
    id: 'db-lateral-raise',
    name: 'Wznosy ramion bokiem z hantlami',
    muscleGroup: 'shoulders',
    muscleGroupName: 'Barki',
    equipment: 'dumbbells',
    equipmentName: 'Hantle',
    difficulty: 'Początkujący',
    defaultSets: 4,
    defaultReps: '12-15',
    defaultWeight: 10,
    restSeconds: 60,
    animType: 'db-lateral-raise',
    headView: 'front',
    aiImage: null,
    primaryMuscles: ['Boczny akton barków'],
    secondaryMuscles: ['Czworoboczny (góra)'],
    tempo: '2-1-1-0',
    breathing: 'Wydech podczas unoszenia ramion w bok, wdech podczas powolnego opuszczania.',
    steps: [
      'Stań prosto ze stopami na szerokość bioder, hantle trzymaj wzdłuż tułowia, łokcie lekko ugięte.',
      'Unieś ramiona na boki do wysokości barków, prowadząc ruch łokciami.',
      'Zatrzymaj ruch na ułamek sekundy w górnym punkcie, utrzymując opuszczone barki.',
      'Powoli opuść hantle, nie tracąc napięcia w mięśniach naramiennych.'
    ],
    mistakes: [
      'Podrzucanie ciężaru tułowiem i kołysanie się.',
      'Unoszenie hantli znacznie powyżej linii barków.',
      'Zbyt duży ciężar powodujący przejmowanie pracy przez kaptury.'
    ]
  },
  {
    id: 'db-bicep-curl',
    name: 'Uginanie ramion z hantlami stojąc',
    muscleGroup: 'arms',
    muscleGroupName: 'Ramiona',
    equipment: 'dumbbells',
    equipmentName: 'Hantle',
    difficulty: 'Początkujący',
    defaultSets: 3,
    defaultReps: '10-12',
    defaultWeight: 14,
    restSeconds: 60,
    animType: 'db-bicep-curl',
    headView: 'front',
    aiImage: 'assets/ex-arms.jpg',
    primaryMuscles: ['Dwugłowy ramienia (Biceps)'],
    secondaryMuscles: ['Mięsień ramienny', 'Przedramiona'],
    tempo: '2-1-1-0',
    breathing: 'Wydech przy uginaniu ramion w górę, wdech przy powolnym opuszczaniu.',
    steps: [
      'Stań stabilnie z napiętym brzuchem, łokcie przyklej blisko boków tułowia.',
      'Chwyć hantle podchwytem (dłonie skierowane do przodu).',
      'Ugnij przedramiona unosząc hantle w stronę barków, mocno dopinając biceps u góry.',
      'Powoli wyprostuj ramiona w dół, zachowując nieruchome łokcie.'
    ],
    mistakes: [
      'Wysuwanie łokci mocno do przodu lub bujanie plecami.',
      'Skracanie zakresu ruchu i niepełne prostowanie ramion.',
      'Zginanie nadgarstków w górnej fazie ruchu.'
    ]
  },
  {
    id: 'machine-tricep-pushdown',
    name: 'Prostowanie ramion na wyciągu górnym',
    muscleGroup: 'arms',
    muscleGroupName: 'Ramiona',
    equipment: 'machine',
    equipmentName: 'Maszyna',
    difficulty: 'Początkujący',
    defaultSets: 3,
    defaultReps: '12-15',
    defaultWeight: 30,
    restSeconds: 60,
    animType: 'machine-tricep-pushdown',
    headView: 'side',
    aiImage: 'assets/ex-arms.jpg',
    primaryMuscles: ['Trójgłowy ramienia (Triceps)'],
    secondaryMuscles: ['Przedramiona'],
    tempo: '2-1-1-0',
    breathing: 'Wydech przy prostowaniu ramion w dół, wdech przy kontrolowanym powrocie.',
    steps: [
      'Stań przodem do wyciągu górnego, lekko pochyl tułów i przyklej łokcie do boków.',
      'Chwyć drążek lub sznur nachwytem na wysokości klatki piersiowej.',
      'Wyprostuj przedramiona w dół aż do pełnego napięcia tricepsa.',
      'Powoli wróć przedramionami do kąta ok. 90°, nie unosząc łokci.'
    ],
    mistakes: [
      'Odrywanie łokci od tułowia i dociskanie ciężaru masą ciała.',
      'Zbyt wysokie unoszenie rąk w górnej fazie ruchu.',
      'Zaokrąglanie barków do przodu.'
    ]
  },
  {
    id: 'db-goblet-squat',
    name: 'Przysiad Goblet z hantlem',
    muscleGroup: 'legs',
    muscleGroupName: 'Nogi',
    equipment: 'dumbbells',
    equipmentName: 'Hantle',
    difficulty: 'Początkujący',
    defaultSets: 4,
    defaultReps: '10-12',
    defaultWeight: 20,
    restSeconds: 90,
    animType: 'db-goblet-squat',
    headView: 'side',
    aiImage: null,
    primaryMuscles: ['Czworogłowy uda', 'Pośladkowy wielki'],
    secondaryMuscles: ['Dwugłowy uda', 'Mięśnie brzucha (Core)'],
    tempo: '3-1-1-0',
    breathing: 'Głęboki wdech przed zejściem w dół, wydech podczas wstawania.',
    steps: [
      'Ustaw stopy nieco szerzej niż barki, palce skieruj lekko na zewnątrz.',
      'Trzymaj jeden ciężki hantel pionowo przy klatce piersiowej, łokcie skieruj w dół.',
      'Zejdź biodrami nisko w dół, utrzymując wyprostowane plecy i kolana idące w linii stóp.',
      'Dynamicznie wstań, wypychając podłogę całymi stopami i dopinając pośladki.'
    ],
    mistakes: [
      'Zapadanie się kolan do środka podczas wstawania.',
      'Odrywanie pięt od podłoża.',
      'Pochylanie klatki piersiowej zbyt mocno do przodu.'
    ]
  },
  {
    id: 'machine-leg-press',
    name: 'Wypychanie nóg na suwnicy 45°',
    muscleGroup: 'legs',
    muscleGroupName: 'Nogi',
    equipment: 'machine',
    equipmentName: 'Maszyna',
    difficulty: 'Początkujący',
    defaultSets: 4,
    defaultReps: '10-12',
    defaultWeight: 120,
    restSeconds: 120,
    animType: 'machine-leg-press',
    headView: 'side',
    aiImage: null,
    primaryMuscles: ['Czworogłowy uda', 'Pośladkowy wielki'],
    secondaryMuscles: ['Dwugłowy uda', 'Łydki'],
    tempo: '3-0-1-0',
    breathing: 'Wdech podczas opuszczania platformy, wydech przy wypychaniu ciężaru.',
    steps: [
      'Usiądź głęboko w siedzisku, plecy i pośladki muszą przylegać do oparcia przez cały ruch.',
      'Ustaw stopy na środku platformy na szerokość barków, zwolnij blokady bezpieczeństwa.',
      'Kontrolowanie ugnij kolana, opuszczając platformę aż uda zbliżą się do klatki (bez odrywania lędźwi).',
      'Wypchnij platformę w górę, zatrzymując ruch tuż przed pełnym zablokowaniem kolan.'
    ],
    mistakes: [
      'Przeprostowywanie i blokowanie stawów kolanowych u góry.',
      'Podwijanie miednicy i odrywanie dolnych pleców od oparcia.',
      'Zbyt płytki zakres ruchu.'
    ]
  },
  {
    id: 'machine-cable-crunch',
    name: 'Skłony tułowia na wyciągu (Allachy)',
    muscleGroup: 'core',
    muscleGroupName: 'Brzuch',
    equipment: 'machine',
    equipmentName: 'Maszyna',
    difficulty: 'Średniozaawansowany',
    defaultSets: 4,
    defaultReps: '12-15',
    defaultWeight: 35,
    restSeconds: 60,
    animType: 'machine-cable-crunch',
    headView: 'side',
    aiImage: 'assets/ex-core.jpg',
    primaryMuscles: ['Prosty brzucha'],
    secondaryMuscles: ['Skośne brzucha'],
    tempo: '2-1-1-0',
    breathing: 'Mocny wydech podczas zginania tułowia w dół, wdech przy powrocie.',
    steps: [
      'Uklęknij przed wyciągiem górnym, chwyć sznur i przyłóż dłonie przy skroniach/czole.',
      'Zablokuj biodra nieruchomo – ruch ma zachodzić wyłącznie w odcinku piersiowo-lędźwiowym.',
      'Zroluj kręgosłup w dół, kierując łokcie w stronę ud i mocno napinając mięśnie brzucha.',
      'Powoli wróć do pozycji wyjściowej, cały czas utrzymując napięcie na lince.'
    ],
    mistakes: [
      'Siadanie pośladkami na piętach (praca biodrami zamiast brzuchem).',
      'Ciągnięcie sznura rękami zamiast zginania tułowia.',
      'Brak zaokrąglenia pleców (zginanie w stawach biodrowych z prostymi plecami).'
    ]
  },
  {
    id: 'db-russian-twist',
    name: 'Skręty tułowia z hantlem',
    muscleGroup: 'core',
    muscleGroupName: 'Brzuch',
    equipment: 'dumbbells',
    equipmentName: 'Hantle',
    difficulty: 'Początkujący',
    defaultSets: 3,
    defaultReps: '16-20',
    defaultWeight: 10,
    restSeconds: 45,
    animType: 'db-russian-twist',
    headView: 'front',
    aiImage: null,
    primaryMuscles: ['Skośne brzucha', 'Prosty brzucha'],
    secondaryMuscles: ['Zginacze bioder'],
    tempo: '1-0-1-0',
    breathing: 'Równomierny oddech, wydech przy każdym skręcie na bok.',
    steps: [
      'Usiądź na macie, ugnij kolana i lekko odchyl proste plecy (ok. 45°), napinając brzuch.',
      'Trzymaj hantel oburącz przed klatką piersiową.',
      'Wykonaj kontrolowany skręt całego tułowia (razem z barkami i wzrokiem) w prawo, a potem w lewo.',
      'Utrzymuj stabilne biodra i nogi przez całą serię.'
    ],
    mistakes: [
      'Przekładanie samego hantla rękami bez skręcania tułowia.',
      'Mocne garbienie się w dolnej części pleców.',
      'Zbyt szybkie, niekontrolowane machanie ciężarem.'
    ]
  }
];

export const WORKOUT_PRESETS = [
  {
    id: 'full-body',
    name: 'Full Body (Całe ciało)',
    desc: 'Kompleksowy trening hantlami i na maszynach',
    exerciseIds: ['db-goblet-squat', 'db-bench-press', 'machine-lat-pulldown', 'db-shoulder-press', 'db-bicep-curl', 'machine-cable-crunch']
  },
  {
    id: 'push',
    name: 'Push (Klatka, Barki, Triceps)',
    desc: 'Wszystkie ćwiczenia wypychające',
    exerciseIds: ['db-bench-press', 'machine-pec-deck', 'db-shoulder-press', 'db-lateral-raise', 'machine-tricep-pushdown']
  },
  {
    id: 'pull-legs',
    name: 'Pull & Nogi (Plecy, Biceps, Nogi)',
    desc: 'Siła grzbietu, ramion i dolnych partii',
    exerciseIds: ['machine-lat-pulldown', 'db-one-arm-row', 'db-bicep-curl', 'machine-leg-press', 'db-goblet-squat']
  }
];
