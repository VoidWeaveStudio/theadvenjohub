export const aureliaDesign={
  "schemaVersion": 1,
  "species": "aurelia",
  "nameRu": "Аурелия",
  "nameEn": "Aurelia",
  "rarity": "rare",
  "role": "ranged",
  "elementRu": "Огонь",
  "elementEn": "Fire",
  "worldRu": "Пламенные небеса",
  "worldEn": "Emberreach",
  "contentStatus": "r23_local_candidate",
  "source": "Canonical worldBriefs.aurelia, R22 campaign pacing",
  "biography": [
    "Аурелия — разумная феникс-стражница Пламенных небес. Она хранит воздушные пути между островами и хочет вновь зажечь маяки, которые гаснут под холодным пеплом.",
    "Aurelia is a sapient phoenix sentinel of Emberreach. She guards the aerial routes between islands and seeks to relight the beacons smothered by cold ash."
  ],
  "worldDescription": [
    "Пламенные небеса — мир парящих вулканических островов, огненных садов и храмов фениксов. Холодный пепел гасит древние маяки и разрывает связи между поселениями.",
    "Emberreach is a world of floating volcanic islands, flame gardens and phoenix temples. Cold ash is smothering the ancient beacons and severing connections between settlements."
  ],
  "lifeGoal": [
    "Восстановить Первый огонь, вновь зажечь маяки и обеспечить безопасное небо для своего народа.",
    "Restore the First Flame, relight the beacons and make the skies safe for her people."
  ],
  "finalKind": "aurelia_first_flame_open",
  "finalTitle": [
    "Первый огонь",
    "First Flame"
  ],
  "finalResult": [
    "Первый огонь восстановлен. Маяки снова освещают воздушные пути; поселения могут безопасно поддерживать связь и передавать своё ремесло.",
    "The First Flame is restored. Beacons illuminate the aerial routes again; settlements can safely stay connected and pass on their craft."
  ],
  "epilogue": [
    "Аурелия долгие годы охраняла свет маяков и обучала молодых стражей. Когда её естественная жизнь завершилась, хранитель сохранил её душу за Завесой. Свет Первого огня остался с её народом.",
    "Aurelia guarded the beacon lights for many years and taught young sentinels. When her natural life ended, the guardian preserved her soul beyond the Veil. The light of the First Flame remained with her people."
  ],
  "stops": [
    {
      "id": "dawn-perch",
      "ru": "Рассветное гнездо",
      "en": "Dawn Perch",
      "req": 0,
      "desc": [
        "Дом Аурелии и храм фениксов, где хранится память о маяках.",
        "Aurelia’s home and a phoenix temple preserving the memory of the beacons."
      ]
    },
    {
      "id": "ash-strait",
      "ru": "Пепельный пролив",
      "en": "Ash Strait",
      "req": 1000,
      "desc": [
        "Воздушный пролив, где холодный пепел скрывает ориентиры.",
        "An aerial strait where cold ash obscures landmarks."
      ]
    },
    {
      "id": "ember-garden",
      "ru": "Сад углей",
      "en": "Ember Garden",
      "req": 2000,
      "desc": [
        "Защищённые огненные сады с уцелевшими волшебными углями.",
        "Sheltered flame gardens with surviving magical embers."
      ]
    },
    {
      "id": "sky-beacon",
      "ru": "Небесный маяк",
      "en": "Sky Beacon",
      "req": 5000,
      "desc": [
        "Древняя башня, свет которой направлял путников между островами.",
        "An ancient tower whose light guided travellers between islands."
      ]
    },
    {
      "id": "cinder-sanctuary",
      "ru": "Пепельное святилище",
      "en": "Cinder Sanctuary",
      "req": 6000,
      "desc": [
        "Храмовые хранилища и защищённые резервы волшебного пламени.",
        "Temple vaults and protected reserves of magical flame."
      ]
    },
    {
      "id": "first-flame",
      "ru": "Первый огонь",
      "en": "First Flame",
      "req": 10000,
      "desc": [
        "Общее святилище, связывающее свет всех маяков.",
        "A communal sanctuary connecting the lights of every beacon."
      ]
    }
  ],
  "chapters": [
    {
      "id": "A141",
      "requiredSyncBP": 1000,
      "ru": "Следы угасшего света",
      "en": "Traces of Fading Light",
      "shardReward": 0,
      "work": [
        {
          "kind": "aurelia_prep_a141_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Осмотреть храмовые маяки",
            "",
            "Аурелия отмечает угасшие сигналы рядом с храмом фениксов.",
            "Первый список маяков готов."
          ],
          "en": [
            "Inspect temple beacons",
            "",
            "Aurelia lists the extinguished signals near the phoenix temple.",
            "First beacon list ready."
          ],
          "stop": "dawn-perch"
        },
        {
          "kind": "aurelia_prep_a141_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Собрать старые карты неба",
            "",
            "Сравни архивные карты островов и прежние пути маяков.",
            "Карты собраны."
          ],
          "en": [
            "Gather old sky charts",
            "",
            "Compare archived island charts and former beacon routes.",
            "Charts gathered."
          ],
          "stop": "dawn-perch"
        }
      ],
      "tasks": [
        {
          "kind": "aurelia_a141_01",
          "flag": "aurelia_a141_01_done",
          "value": 3,
          "hours": 3,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Найти три скрытых ориентира",
            "",
            "Проследи три островных силуэта сквозь холодный пепел.",
            "Три ориентира найдены."
          ],
          "en": [
            "Locate three obscured landmarks",
            "",
            "Follow three island silhouettes through the cold ash.",
            "Three landmarks located."
          ],
          "stop": "ash-strait"
        },
        {
          "kind": "aurelia_a141_02",
          "flag": "aurelia_a141_02_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Отметить чистые просветы",
            "",
            "Отметь просветы между пепельными облаками на волшебной карте.",
            "Просветы отмечены."
          ],
          "en": [
            "Mark clear openings",
            "",
            "Mark openings between ash clouds on the magical chart.",
            "Clear openings marked."
          ],
          "stop": "ash-strait"
        },
        {
          "kind": "aurelia_a141_03",
          "flag": "aurelia_a141_03_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить первый путь",
            "",
            "Аурелия проверяет безопасную связь с краем Пепельного пролива.",
            "Первый путь проверен."
          ],
          "en": [
            "Verify the first aerial route",
            "",
            "Aurelia checks the safe connection to the edge of Ash Strait.",
            "First aerial route verified."
          ],
          "stop": "ash-strait"
        }
      ]
    },
    {
      "id": "A142",
      "requiredSyncBP": 2000,
      "ru": "Уцелевшие угли",
      "en": "Surviving Embers",
      "shardReward": 0,
      "work": [
        {
          "kind": "aurelia_prep_a142_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить огненные сосуды",
            "",
            "Подбери защищённые волшебные сосуды для уцелевших углей.",
            "Сосуды готовы."
          ],
          "en": [
            "Prepare ember vessels",
            "",
            "Select sheltered magical vessels for surviving embers.",
            "Ember vessels ready."
          ],
          "stop": "ash-strait"
        }
      ],
      "tasks": [
        {
          "kind": "aurelia_a142_01",
          "flag": "aurelia_a142_01_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Найти садовые угли",
            "",
            "Найди три уцелевших волшебных угля в защищённом саду.",
            "Угли найдены."
          ],
          "en": [
            "Find garden embers",
            "",
            "Locate three surviving magical embers in the sheltered garden.",
            "Surviving embers found."
          ],
          "stop": "ember-garden"
        },
        {
          "kind": "aurelia_a142_02",
          "flag": "aurelia_a142_02_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Разбудить огненный сад",
            "",
            "Аурелия возвращает мягкое сияние древним садовым очагам.",
            "Огненный сад сияет."
          ],
          "en": [
            "Awaken the flame garden",
            "",
            "Aurelia restores a gentle glow to the ancient garden hearths.",
            "Flame garden glowing."
          ],
          "stop": "ember-garden"
        },
        {
          "kind": "aurelia_a142_03",
          "flag": "aurelia_a142_03_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Сохранить запас пламени",
            "",
            "Проверь, что садовые угли сохраняют волшебное сияние.",
            "Запас пламени сохранён."
          ],
          "en": [
            "Preserve a flame reserve",
            "",
            "Confirm that the garden embers retain their magical glow.",
            "Flame reserve preserved."
          ],
          "stop": "ember-garden"
        }
      ]
    },
    {
      "id": "A143",
      "requiredSyncBP": 5000,
      "ru": "Возвращение маяка",
      "en": "Return of the Beacon",
      "shardReward": 0,
      "work": [
        {
          "kind": "aurelia_prep_a143_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Осмотреть подступы к башне",
            "",
            "Отметь путь от сада к древней башне.",
            "Путь к башне отмечен."
          ],
          "en": [
            "Inspect tower approaches",
            "",
            "Mark the route from the garden to the ancient tower.",
            "Tower route marked."
          ],
          "stop": "ember-garden"
        },
        {
          "kind": "aurelia_prep_a143_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Собрать храмовые записи",
            "",
            "Найди старые записи о связи небесных маяков.",
            "Записи собраны."
          ],
          "en": [
            "Collect temple records",
            "",
            "Find old records of the celestial beacon connections.",
            "Records collected."
          ],
          "stop": "ember-garden"
        },
        {
          "kind": "aurelia_prep_a143_03",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить знаки маяка",
            "",
            "Составь схему будущих световых сигналов между островами.",
            "Схема знаков готова."
          ],
          "en": [
            "Prepare beacon markers",
            "",
            "Make a chart of future light signals between islands.",
            "Signal chart ready."
          ],
          "stop": "ember-garden"
        }
      ],
      "tasks": [
        {
          "kind": "aurelia_a143_01",
          "flag": "aurelia_a143_01_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Рассеять холодный пепел",
            "",
            "Аурелия использует волшебное сияние, открывая путь к башне.",
            "Путь к башне открыт."
          ],
          "en": [
            "Disperse the cold ash",
            "",
            "Aurelia uses magical radiance to open the path to the tower.",
            "Tower path opened."
          ],
          "stop": "sky-beacon"
        },
        {
          "kind": "aurelia_a143_02",
          "flag": "aurelia_a143_02_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Восстановить сияние маяка",
            "",
            "Верни волшебное сияние погасшей башне.",
            "Небесный маяк сияет."
          ],
          "en": [
            "Restore the beacon light",
            "",
            "Restore magical radiance to the extinguished tower.",
            "Sky Beacon illuminated."
          ],
          "stop": "sky-beacon"
        },
        {
          "kind": "aurelia_a143_03",
          "flag": "aurelia_a143_03_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить связь островов",
            "",
            "Проверь, что свет башни вновь виден с островов.",
            "Связь островов подтверждена."
          ],
          "en": [
            "Verify island connections",
            "",
            "Confirm that the tower light is visible from the islands again.",
            "Island connections verified."
          ],
          "stop": "sky-beacon"
        }
      ]
    },
    {
      "id": "A144",
      "requiredSyncBP": 6000,
      "ru": "Святилище пламени",
      "en": "Sanctuary of Flame",
      "shardReward": 0,
      "work": [
        {
          "kind": "aurelia_prep_a144_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Проверить храмовые резервы",
            "",
            "Отметь участки, где поселения ещё нуждаются в свете.",
            "Потребности записаны."
          ],
          "en": [
            "Inspect sanctuary reserves",
            "",
            "Identify settlements that still need light.",
            "Lighting needs recorded."
          ],
          "stop": "sky-beacon"
        }
      ],
      "tasks": [
        {
          "kind": "aurelia_a144_01",
          "flag": "aurelia_a144_01_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Восстановить храмовые очаги",
            "",
            "Аурелия возвращает волшебное сияние очагам святилища.",
            "Храмовые очаги сияют."
          ],
          "en": [
            "Restore sanctuary hearths",
            "",
            "Aurelia restores magical radiance to the sanctuary hearths.",
            "Sanctuary hearths glowing."
          ],
          "stop": "cinder-sanctuary"
        },
        {
          "kind": "aurelia_a144_02",
          "flag": "aurelia_a144_02_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Распределить огненные резервы",
            "",
            "Подготовь отдельные резервы для удалённых островов.",
            "Резервы распределены."
          ],
          "en": [
            "Distribute flame reserves",
            "",
            "Prepare separate reserves for distant islands.",
            "Flame reserves distributed."
          ],
          "stop": "cinder-sanctuary"
        },
        {
          "kind": "aurelia_a144_03",
          "flag": "aurelia_a144_03_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить устойчивость света",
            "",
            "Подтверди, что святилище поддерживает все восстановленные маяки.",
            "Устойчивость света проверена."
          ],
          "en": [
            "Verify lasting light",
            "",
            "Confirm that the sanctuary supports all restored beacons.",
            "Lasting light verified."
          ],
          "stop": "cinder-sanctuary"
        }
      ]
    },
    {
      "id": "A145",
      "requiredSyncBP": 10000,
      "ru": "Первый огонь",
      "en": "First Flame",
      "shardReward": 0,
      "work": [
        {
          "kind": "aurelia_prep_a145_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Собрать карты маяков",
            "",
            "Объедини карты всех восстановленных воздушных путей.",
            "Общая карта готова."
          ],
          "en": [
            "Collect beacon charts",
            "",
            "Combine charts of all restored aerial routes.",
            "Shared beacon chart ready."
          ],
          "stop": "cinder-sanctuary"
        },
        {
          "kind": "aurelia_prep_a145_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Проверить дальние острова",
            "",
            "Проверь наличие света и резервов на удалённых островах.",
            "Дальние острова проверены."
          ],
          "en": [
            "Check distant islands",
            "",
            "Check light and reserves on remote islands.",
            "Remote islands checked."
          ],
          "stop": "cinder-sanctuary"
        },
        {
          "kind": "aurelia_prep_a145_03",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить знак Первого огня",
            "",
            "Создай символ единства стражей и поселений фениксов.",
            "Знак готов."
          ],
          "en": [
            "Prepare the First Flame emblem",
            "",
            "Prepare a symbol of unity for sentinels and phoenix settlements.",
            "First Flame emblem ready."
          ],
          "stop": "cinder-sanctuary"
        },
        {
          "kind": "aurelia_prep_a145_04",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Сохранить записи стражей",
            "",
            "Собери сведения о маяках, садах и резервах для будущих стражей.",
            "Записи стражей сохранены."
          ],
          "en": [
            "Preserve sentinel records",
            "",
            "Gather beacon, garden and reserve records for future sentinels.",
            "Sentinel records preserved."
          ],
          "stop": "cinder-sanctuary"
        },
        {
          "kind": "aurelia_prep_a145_05",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить общее святилище",
            "",
            "Подготовь святилище к открытию для всех жителей.",
            "Святилище готово."
          ],
          "en": [
            "Prepare the communal sanctuary",
            "",
            "Prepare the sanctuary to open to all inhabitants.",
            "Communal sanctuary ready."
          ],
          "stop": "cinder-sanctuary"
        }
      ],
      "tasks": [
        {
          "kind": "aurelia_a145_01",
          "flag": "aurelia_a145_01_done",
          "value": true,
          "hours": 6,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Соединить свет маяков",
            "",
            "Свяжи волшебное сияние островных маяков в единую сеть.",
            "Свет маяков соединён."
          ],
          "en": [
            "Unite the beacon lights",
            "",
            "Link the magical radiance of the island beacons into one network.",
            "Beacon lights united."
          ],
          "stop": "first-flame"
        },
        {
          "kind": "aurelia_a145_02",
          "flag": "aurelia_a145_02_done",
          "value": true,
          "hours": 8,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Проверить Первое пламя",
            "",
            "Проверь, что каждый остров получает свет и безопасный путь.",
            "Первое пламя проверено."
          ],
          "en": [
            "Verify the First Flame",
            "",
            "Confirm that every island receives light and a safe route.",
            "First Flame verified."
          ],
          "stop": "first-flame"
        },
        {
          "kind": "aurelia_first_flame_open",
          "flag": "aurelia_first_flame_open_done",
          "value": true,
          "hours": 3,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Восстановить Первый огонь",
            "",
            "Аурелия открывает общее святилище и исполняет цель своей жизни.",
            "Первый огонь восстановлен."
          ],
          "en": [
            "Restore the First Flame",
            "",
            "Aurelia opens the communal sanctuary and fulfils her life goal.",
            "First Flame restored."
          ],
          "stop": "first-flame"
        }
      ]
    }
  ],
  "dailyPolicy": "existing_account_wide_guardian_4_slots_8_energy_unchanged",
  "reviewPolicy": "100% unlocks final chapter; after all three final tasks and real server claim create one pending manual review only; no auto NFT, test/mock/admin changes held",
  "constraints": [
    "autonomous timed jobs",
    "no NPC scenes",
    "no dialogue",
    "no combat in this campaign",
    "one ordered next assignment",
    "no replay award",
    "no global probability or prior campaign changes",
    "fictional magical flame"
  ],
  "timing": {
    "preparationHours": 8,
    "preparationNominalBP": 800,
    "clipAtChapterGate": true,
    "storyBP": 250,
    "finalChapterBP": 0,
    "visitsPerDay": 2,
    "completionDay": 14,
    "prepTasks": 12,
    "storyTasks": 15,
    "timedWorkHours": 180,
    "totalTasks": 27,
    "elapsedHoursFromFirstStart": 320,
    "schedule": [
      {
        "day": 1,
        "visits": [
          {
            "time": "08:00",
            "settled": null,
            "bondBP": 0,
            "start": "aurelia_prep_a141_01"
          },
          {
            "time": "16:00",
            "settled": "aurelia_prep_a141_01",
            "bondBP": 800,
            "start": "aurelia_prep_a141_02"
          }
        ]
      },
      {
        "day": 2,
        "visits": [
          {
            "time": "08:00",
            "settled": "aurelia_prep_a141_02",
            "bondBP": 1000,
            "start": "aurelia_a141_01"
          },
          {
            "time": "16:00",
            "settled": "aurelia_a141_01",
            "bondBP": 1250,
            "start": "aurelia_a141_02"
          }
        ]
      },
      {
        "day": 3,
        "visits": [
          {
            "time": "08:00",
            "settled": "aurelia_a141_02",
            "bondBP": 1500,
            "start": "aurelia_a141_03"
          },
          {
            "time": "16:00",
            "settled": "aurelia_a141_03",
            "bondBP": 1750,
            "start": "aurelia_prep_a142_01"
          }
        ]
      },
      {
        "day": 4,
        "visits": [
          {
            "time": "08:00",
            "settled": "aurelia_prep_a142_01",
            "bondBP": 2000,
            "start": "aurelia_a142_01"
          },
          {
            "time": "16:00",
            "settled": "aurelia_a142_01",
            "bondBP": 2250,
            "start": "aurelia_a142_02"
          }
        ]
      },
      {
        "day": 5,
        "visits": [
          {
            "time": "08:00",
            "settled": "aurelia_a142_02",
            "bondBP": 2500,
            "start": "aurelia_a142_03"
          },
          {
            "time": "16:00",
            "settled": "aurelia_a142_03",
            "bondBP": 2750,
            "start": "aurelia_prep_a143_01"
          }
        ]
      },
      {
        "day": 6,
        "visits": [
          {
            "time": "08:00",
            "settled": "aurelia_prep_a143_01",
            "bondBP": 3550,
            "start": "aurelia_prep_a143_02"
          },
          {
            "time": "16:00",
            "settled": "aurelia_prep_a143_02",
            "bondBP": 4350,
            "start": "aurelia_prep_a143_03"
          }
        ]
      },
      {
        "day": 7,
        "visits": [
          {
            "time": "08:00",
            "settled": "aurelia_prep_a143_03",
            "bondBP": 5000,
            "start": "aurelia_a143_01"
          },
          {
            "time": "16:00",
            "settled": "aurelia_a143_01",
            "bondBP": 5250,
            "start": "aurelia_a143_02"
          }
        ]
      },
      {
        "day": 8,
        "visits": [
          {
            "time": "08:00",
            "settled": "aurelia_a143_02",
            "bondBP": 5500,
            "start": "aurelia_a143_03"
          },
          {
            "time": "16:00",
            "settled": "aurelia_a143_03",
            "bondBP": 5750,
            "start": "aurelia_prep_a144_01"
          }
        ]
      },
      {
        "day": 9,
        "visits": [
          {
            "time": "08:00",
            "settled": "aurelia_prep_a144_01",
            "bondBP": 6000,
            "start": "aurelia_a144_01"
          },
          {
            "time": "16:00",
            "settled": "aurelia_a144_01",
            "bondBP": 6250,
            "start": "aurelia_a144_02"
          }
        ]
      },
      {
        "day": 10,
        "visits": [
          {
            "time": "08:00",
            "settled": "aurelia_a144_02",
            "bondBP": 6500,
            "start": "aurelia_a144_03"
          },
          {
            "time": "16:00",
            "settled": "aurelia_a144_03",
            "bondBP": 6750,
            "start": "aurelia_prep_a145_01"
          }
        ]
      },
      {
        "day": 11,
        "visits": [
          {
            "time": "08:00",
            "settled": "aurelia_prep_a145_01",
            "bondBP": 7550,
            "start": "aurelia_prep_a145_02"
          },
          {
            "time": "16:00",
            "settled": "aurelia_prep_a145_02",
            "bondBP": 8350,
            "start": "aurelia_prep_a145_03"
          }
        ]
      },
      {
        "day": 12,
        "visits": [
          {
            "time": "08:00",
            "settled": "aurelia_prep_a145_03",
            "bondBP": 9150,
            "start": "aurelia_prep_a145_04"
          },
          {
            "time": "16:00",
            "settled": "aurelia_prep_a145_04",
            "bondBP": 9950,
            "start": "aurelia_prep_a145_05"
          }
        ]
      },
      {
        "day": 13,
        "visits": [
          {
            "time": "08:00",
            "settled": "aurelia_prep_a145_05",
            "bondBP": 10000,
            "start": "aurelia_a145_01"
          },
          {
            "time": "16:00",
            "settled": "aurelia_a145_01",
            "bondBP": 10000,
            "start": "aurelia_a145_02"
          }
        ]
      },
      {
        "day": 14,
        "visits": [
          {
            "time": "08:00",
            "settled": "aurelia_a145_02",
            "bondBP": 10000,
            "start": "aurelia_first_flame_open"
          },
          {
            "time": "16:00",
            "settled": "aurelia_first_flame_open",
            "bondBP": 10000,
            "start": null
          }
        ]
      }
    ],
    "expectedBondAfterEachChapter": [
      {
        "id": "A141",
        "bp": 1750
      },
      {
        "id": "A142",
        "bp": 2750
      },
      {
        "id": "A143",
        "bp": 5750
      },
      {
        "id": "A144",
        "bp": 6750
      },
      {
        "id": "A145",
        "bp": 10000
      }
    ]
  }
};
