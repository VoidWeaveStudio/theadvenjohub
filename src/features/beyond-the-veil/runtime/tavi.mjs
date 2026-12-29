export const taviDesign={
  "schemaVersion": 1,
  "species": "moss-turtle",
  "nameRu": "Тави",
  "nameEn": "Tavi",
  "rarity": "rare",
  "role": "healer",
  "elementRu": "Жизнь",
  "elementEn": "Life",
  "worldRu": "Топь Лотоса",
  "worldEn": "Lotusfen",
  "contentStatus": "r26_local_candidate",
  "source": "Canonical worldBriefs.moss-turtle; standard 14-day progression",
  "biography": [
    "Тави — разумный черепаховый врач и садовник Топи Лотоса. Он заботится о живых саженцах Материнского древа и изучает, как здоровье корней поддерживает поселения на живых островах.",
    "Tavi is a sapient turtlefolk physician and gardener of Lotusfen. He cares for the living seedlings of the Mother Tree and studies how root health sustains the settlements on living islands."
  ],
  "worldDescription": [
    "Топь Лотоса — мир болот, цветущих лотосовых садов и парящих на живых корнях островов. Материнское древо слабеет, его корни увядают, и поселения теряют связь с целебными питомниками.",
    "Lotusfen is a world of marshes, flowering lotus gardens and islands afloat on living roots. The Mother Tree is weakening, its roots are withering, and settlements are losing access to healing nurseries."
  ],
  "lifeGoal": [
    "Исцелить Материнское древо и создать рассадники, от которых зависит здоровье болотных поселений.",
    "Heal the Mother Tree and establish nurseries sustaining the health of the marsh settlements."
  ],
  "finalKind": "tavi_mother_tree_heal",
  "finalTitle": [
    "Материнское древо",
    "Mother Tree"
  ],
  "finalResult": [
    "Материнское древо исцелено. Его живые корни вновь связывают острова, а общие питомники хранят саженцы и знания для всех болотных поселений.",
    "The Mother Tree is healed. Its living roots connect the islands again, and shared nurseries preserve seedlings and knowledge for every marsh settlement."
  ],
  "epilogue": [
    "Тави долгие годы ухаживал за питомниками и обучал молодых лекарей и садовников Топи Лотоса. Когда его естественная жизнь завершилась, хранитель сохранил его душу за Завесой. Материнское древо и его живые острова продолжили процветать благодаря заботе его народа.",
    "Tavi tended the nurseries for many years and taught young physicians and gardeners of Lotusfen. When his natural life ended, the guardian preserved his soul beyond the Veil. The Mother Tree and its living islands continued to thrive through the care of his people."
  ],
  "stops": [
    {
      "id": "root-clinic",
      "ru": "Корневая лечебница",
      "en": "Root Clinic",
      "req": 0,
      "desc": [
        "Дом Тави, лечебные садовые столы и архив наблюдений о живых корнях.",
        "Tavi’s home, garden care tables and an archive of observations about living roots."
      ]
    },
    {
      "id": "herb-fen",
      "ru": "Травяная топь",
      "en": "Herb Fen",
      "req": 1000,
      "desc": [
        "Болотный сад с волшебными лечебными травами и сохранившимися семенами.",
        "A marsh garden with magical healing herbs and surviving seeds."
      ]
    },
    {
      "id": "wilted-roots",
      "ru": "Увядшие корни",
      "en": "Wilted Roots",
      "req": 2000,
      "desc": [
        "Затихшие живые корни, где ослабла связь между Материнским древом и островами.",
        "Dormant living roots where the connection between the Mother Tree and islands has weakened."
      ]
    },
    {
      "id": "nursery-isle",
      "ru": "Остров питомника",
      "en": "Nursery Isle",
      "req": 5000,
      "desc": [
        "Остров с защищёнными грядками и молодыми саженцами Материнского древа.",
        "An island with sheltered garden beds and young seedlings of the Mother Tree."
      ]
    },
    {
      "id": "living-islands",
      "ru": "Живые острова",
      "en": "Living Islands",
      "req": 6000,
      "desc": [
        "Сеть болотных поселений на переплетённых живых корнях.",
        "A network of marsh settlements on interwoven living roots."
      ]
    },
    {
      "id": "mother-tree",
      "ru": "Материнское древо",
      "en": "Mother Tree",
      "req": 10000,
      "desc": [
        "Древнее древо и общий питомник, объединяющие сеть Живых островов.",
        "The ancient tree and shared nursery uniting the network of Living Islands."
      ]
    }
  ],
  "chapters": [
    {
      "id": "TV181",
      "requiredSyncBP": 1000,
      "ru": "Травы живой топи",
      "en": "Herbs of the Living Fen",
      "shardReward": 0,
      "work": [
        {
          "kind": "tavi_prep_t161_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Изучить журнал корней",
            "",
            "Тави сопоставляет прежние записи о здоровых корнях и нынешние наблюдения.",
            "Журнал корней изучен."
          ],
          "en": [
            "Study the root journal",
            "",
            "Tavi compares old records of healthy roots with current observations.",
            "Root journal studied."
          ],
          "stop": "root-clinic"
        },
        {
          "kind": "tavi_prep_t161_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить садовый набор",
            "",
            "Собирает игровые инструменты и магические метки для травяных грядок.",
            "Садовый набор готов."
          ],
          "en": [
            "Prepare the garden kit",
            "",
            "Gather fictional garden tools and magical markers for the herb beds.",
            "Garden kit ready."
          ],
          "stop": "root-clinic"
        }
      ],
      "tasks": [
        {
          "kind": "tavi_t161_01",
          "flag": "tavi_t161_01_done",
          "value": 3,
          "hours": 3,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Найти три живых растения",
            "",
            "Тави ищет три уцелевших волшебных растения Травяной топи.",
            "Три живых растения найдены."
          ],
          "en": [
            "Locate three living plants",
            "",
            "Tavi searches Herb Fen for three surviving magical plants.",
            "Three living plants located."
          ],
          "stop": "herb-fen"
        },
        {
          "kind": "tavi_t161_02",
          "flag": "tavi_t161_02_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Собрать семена топи",
            "",
            "Собирает созревшие волшебные семена для будущего питомника.",
            "Семена топи собраны."
          ],
          "en": [
            "Gather fen seeds",
            "",
            "Collect fictional ripe seeds for the future nursery.",
            "Fen seeds gathered."
          ],
          "stop": "herb-fen"
        },
        {
          "kind": "tavi_t161_03",
          "flag": "tavi_t161_03_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Создать пробную грядку",
            "",
            "Проверяет, что магические травы сохраняют лёгкое сияние в новой грядке.",
            "Пробная грядка готова."
          ],
          "en": [
            "Create a trial garden bed",
            "",
            "Verify that the magical herbs retain a gentle glow in the new bed.",
            "Trial garden bed ready."
          ],
          "stop": "herb-fen"
        }
      ]
    },
    {
      "id": "TV182",
      "requiredSyncBP": 2000,
      "ru": "Пробуждение корней",
      "en": "Awakening the Roots",
      "shardReward": 0,
      "work": [
        {
          "kind": "tavi_prep_t162_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Составить карту живых корней",
            "",
            "Отмечает на карте здоровые и увядшие участки корневой сети.",
            "Карта корней составлена."
          ],
          "en": [
            "Chart the living roots",
            "",
            "Mark healthy and wilted sections of the root network on a chart.",
            "Root chart ready."
          ],
          "stop": "herb-fen"
        }
      ],
      "tasks": [
        {
          "kind": "tavi_t162_01",
          "flag": "tavi_t162_01_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Осмотреть увядшие корни",
            "",
            "Тави отмечает три участка, утративших волшебное сияние.",
            "Увядшие участки отмечены."
          ],
          "en": [
            "Inspect the wilted roots",
            "",
            "Tavi marks three sections that have lost their magical glow.",
            "Wilted sections marked."
          ],
          "stop": "wilted-roots"
        },
        {
          "kind": "tavi_t162_02",
          "flag": "tavi_t162_02_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Вернуть корням жизнь",
            "",
            "Возвращает игровое магическое сияние отмеченным участкам живых корней.",
            "Живые корни пробудились."
          ],
          "en": [
            "Restore life to the roots",
            "",
            "Restore fictional magical radiance to the marked living root sections.",
            "Living roots awakened."
          ],
          "stop": "wilted-roots"
        },
        {
          "kind": "tavi_t162_03",
          "flag": "tavi_t162_03_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить связь с древом",
            "",
            "Сверяет признаки возвращения волшебного света на всех трёх участках.",
            "Связь корней подтверждена."
          ],
          "en": [
            "Verify the tree connection",
            "",
            "Compare signs of returning magical light across all three sections.",
            "Root connection verified."
          ],
          "stop": "wilted-roots"
        }
      ]
    },
    {
      "id": "TV183",
      "requiredSyncBP": 5000,
      "ru": "Сад будущих островов",
      "en": "Garden of Future Islands",
      "shardReward": 0,
      "work": [
        {
          "kind": "tavi_prep_t163_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Собрать наблюдения садовника",
            "",
            "Объединяет заметки о травах и восстановленных корнях для питомника.",
            "Наблюдения садовника собраны."
          ],
          "en": [
            "Gather gardener observations",
            "",
            "Combine notes about herbs and restored roots for the nursery.",
            "Gardener observations gathered."
          ],
          "stop": "wilted-roots"
        },
        {
          "kind": "tavi_prep_t163_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить садовые грядки",
            "",
            "Готовит защищённые волшебные грядки для молодых саженцев.",
            "Грядки питомника готовы."
          ],
          "en": [
            "Prepare nursery beds",
            "",
            "Prepare sheltered magical garden beds for young seedlings.",
            "Nursery beds ready."
          ],
          "stop": "root-clinic"
        },
        {
          "kind": "tavi_prep_t163_03",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Сохранить запас семян",
            "",
            "Откладывает игровые семена для отдалённых поселений и будущих садовников.",
            "Запас семян сохранён."
          ],
          "en": [
            "Preserve a seed reserve",
            "",
            "Set aside fictional seeds for remote settlements and future gardeners.",
            "Seed reserve preserved."
          ],
          "stop": "root-clinic"
        }
      ],
      "tasks": [
        {
          "kind": "tavi_t163_01",
          "flag": "tavi_t163_01_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Устроить питомник на острове",
            "",
            "Тави открывает защищённые грядки Острова питомника.",
            "Питомник устроен."
          ],
          "en": [
            "Establish the island nursery",
            "",
            "Tavi opens the sheltered beds of Nursery Isle.",
            "Island nursery established."
          ],
          "stop": "nursery-isle"
        },
        {
          "kind": "tavi_t163_02",
          "flag": "tavi_t163_02_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Вырастить три саженца",
            "",
            "Ухаживает за тремя волшебными саженцами Материнского древа.",
            "Три саженца выращены."
          ],
          "en": [
            "Raise three seedlings",
            "",
            "Care for three magical seedlings of the Mother Tree.",
            "Three seedlings raised."
          ],
          "stop": "nursery-isle"
        },
        {
          "kind": "tavi_t163_03",
          "flag": "tavi_t163_03_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить свет молодых корней",
            "",
            "Проверяет, что все саженцы сохраняют ровное магическое сияние.",
            "Свет молодых корней подтверждён."
          ],
          "en": [
            "Verify young root light",
            "",
            "Verify that all seedlings retain a steady magical glow.",
            "Young root light verified."
          ],
          "stop": "nursery-isle"
        }
      ]
    },
    {
      "id": "TV184",
      "requiredSyncBP": 6000,
      "ru": "Корневая сеть болот",
      "en": "Root Network of the Marshes",
      "shardReward": 0,
      "work": [
        {
          "kind": "tavi_prep_t164_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Нанести острова на карту",
            "",
            "Отмечает острова, которым необходима помощь саженцев и питомника.",
            "Карта островов готова."
          ],
          "en": [
            "Chart the living islands",
            "",
            "Mark islands that need support from seedlings and the nursery.",
            "Island chart ready."
          ],
          "stop": "nursery-isle"
        }
      ],
      "tasks": [
        {
          "kind": "tavi_t164_01",
          "flag": "tavi_t164_01_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Вернуть жизнь трём островам",
            "",
            "Тави помогает пробудить волшебные корневые узлы трёх поселений.",
            "Три острова пробуждены."
          ],
          "en": [
            "Restore three living islands",
            "",
            "Tavi helps awaken the magical root nodes of three settlements.",
            "Three islands awakened."
          ],
          "stop": "living-islands"
        },
        {
          "kind": "tavi_t164_02",
          "flag": "tavi_t164_02_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Распределить саженцы",
            "",
            "Передаёт волшебные саженцы поселениям, сохраняя резерв в общем питомнике.",
            "Саженцы распределены."
          ],
          "en": [
            "Share nursery seedlings",
            "",
            "Share magical seedlings with settlements while keeping a reserve in the shared nursery.",
            "Seedlings distributed."
          ],
          "stop": "living-islands"
        },
        {
          "kind": "tavi_t164_03",
          "flag": "tavi_t164_03_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить сеть живых островов",
            "",
            "Сверяет карту, сияние корней и доступность питомников для всех отмеченных островов.",
            "Сеть живых островов проверена."
          ],
          "en": [
            "Verify the living island network",
            "",
            "Compare the chart, root glow and nursery access for all marked islands.",
            "Living island network verified."
          ],
          "stop": "living-islands"
        }
      ]
    },
    {
      "id": "TV185",
      "requiredSyncBP": 10000,
      "ru": "Сердце Материнского древа",
      "en": "Heart of the Mother Tree",
      "shardReward": 0,
      "work": [
        {
          "kind": "tavi_prep_t165_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Объединить карты корней",
            "",
            "Собирает карты увядших корней, питомника и живых островов в единый план.",
            "Единая карта корней готова."
          ],
          "en": [
            "Combine root charts",
            "",
            "Combine charts of Wilted Roots, Nursery Isle and the Living Islands into one plan.",
            "Shared root chart ready."
          ],
          "stop": "living-islands"
        },
        {
          "kind": "tavi_prep_t165_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Проверить отдалённые поселения",
            "",
            "Тави проверяет, что волшебные саженцы и записи доступны отдалённым островам.",
            "Отдалённые поселения проверены."
          ],
          "en": [
            "Check remote marsh settlements",
            "",
            "Tavi checks that magical seedlings and records are available to remote islands.",
            "Remote marsh settlements checked."
          ],
          "stop": "living-islands"
        },
        {
          "kind": "tavi_prep_t165_03",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить знак Материнского древа",
            "",
            "Создаёт символ общей заботы лекарей, садовников и жителей островов.",
            "Знак Материнского древа готов."
          ],
          "en": [
            "Prepare the Mother Tree emblem",
            "",
            "Create a symbol of shared care among physicians, gardeners and island inhabitants.",
            "Mother Tree emblem ready."
          ],
          "stop": "root-clinic"
        },
        {
          "kind": "tavi_prep_t165_04",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Сохранить журналы питомника",
            "",
            "Собирает наблюдения о травах, корнях и саженцах для будущих садовников.",
            "Журналы питомника сохранены."
          ],
          "en": [
            "Preserve nursery journals",
            "",
            "Gather records of herbs, roots and seedlings for future gardeners.",
            "Nursery journals preserved."
          ],
          "stop": "nursery-isle"
        },
        {
          "kind": "tavi_prep_t165_05",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить общий питомник",
            "",
            "Готовит волшебный сад у Материнского древа, доступный всем поселениям.",
            "Общий питомник готов."
          ],
          "en": [
            "Prepare the communal nursery",
            "",
            "Prepare a magical garden at the Mother Tree accessible to every settlement.",
            "Communal nursery ready."
          ],
          "stop": "mother-tree"
        }
      ],
      "tasks": [
        {
          "kind": "tavi_t165_01",
          "flag": "tavi_t165_01_done",
          "value": true,
          "hours": 6,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Объединить живые корни",
            "",
            "Соединяет магические корневые узлы всех островов в единую сеть.",
            "Живые корни объединены."
          ],
          "en": [
            "Unite the living roots",
            "",
            "Connect the magical root nodes of every island into one network.",
            "Living roots united."
          ],
          "stop": "mother-tree"
        },
        {
          "kind": "tavi_t165_02",
          "flag": "tavi_t165_02_done",
          "value": true,
          "hours": 8,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Проверить здоровье Материнского древа",
            "",
            "Подтверждает, что волшебное сияние достигает всех островов и питомников.",
            "Здоровье Материнского древа подтверждено."
          ],
          "en": [
            "Verify the Mother Tree’s health",
            "",
            "Confirm that magical radiance reaches every island and nursery.",
            "Mother Tree health verified."
          ],
          "stop": "mother-tree"
        },
        {
          "kind": "tavi_mother_tree_heal",
          "flag": "tavi_mother_tree_heal_done",
          "value": true,
          "hours": 3,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Исцелить Материнское древо",
            "",
            "Тави открывает общий питомник и завершает дело своей жизни.",
            "Материнское древо исцелено."
          ],
          "en": [
            "Heal the Mother Tree",
            "",
            "Tavi opens the communal nursery and fulfils his life goal.",
            "Mother Tree healed."
          ],
          "stop": "mother-tree"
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
    "fictional magical root care and gardening"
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
            "start": "tavi_prep_t161_01"
          },
          {
            "time": "16:00",
            "settled": "tavi_prep_t161_01",
            "bondBP": 800,
            "start": "tavi_prep_t161_02"
          }
        ]
      },
      {
        "day": 2,
        "visits": [
          {
            "time": "08:00",
            "settled": "tavi_prep_t161_02",
            "bondBP": 1000,
            "start": "tavi_t161_01"
          },
          {
            "time": "16:00",
            "settled": "tavi_t161_01",
            "bondBP": 1250,
            "start": "tavi_t161_02"
          }
        ]
      },
      {
        "day": 3,
        "visits": [
          {
            "time": "08:00",
            "settled": "tavi_t161_02",
            "bondBP": 1500,
            "start": "tavi_t161_03"
          },
          {
            "time": "16:00",
            "settled": "tavi_t161_03",
            "bondBP": 1750,
            "start": "tavi_prep_t162_01"
          }
        ]
      },
      {
        "day": 4,
        "visits": [
          {
            "time": "08:00",
            "settled": "tavi_prep_t162_01",
            "bondBP": 2000,
            "start": "tavi_t162_01"
          },
          {
            "time": "16:00",
            "settled": "tavi_t162_01",
            "bondBP": 2250,
            "start": "tavi_t162_02"
          }
        ]
      },
      {
        "day": 5,
        "visits": [
          {
            "time": "08:00",
            "settled": "tavi_t162_02",
            "bondBP": 2500,
            "start": "tavi_t162_03"
          },
          {
            "time": "16:00",
            "settled": "tavi_t162_03",
            "bondBP": 2750,
            "start": "tavi_prep_t163_01"
          }
        ]
      },
      {
        "day": 6,
        "visits": [
          {
            "time": "08:00",
            "settled": "tavi_prep_t163_01",
            "bondBP": 3550,
            "start": "tavi_prep_t163_02"
          },
          {
            "time": "16:00",
            "settled": "tavi_prep_t163_02",
            "bondBP": 4350,
            "start": "tavi_prep_t163_03"
          }
        ]
      },
      {
        "day": 7,
        "visits": [
          {
            "time": "08:00",
            "settled": "tavi_prep_t163_03",
            "bondBP": 5000,
            "start": "tavi_t163_01"
          },
          {
            "time": "16:00",
            "settled": "tavi_t163_01",
            "bondBP": 5250,
            "start": "tavi_t163_02"
          }
        ]
      },
      {
        "day": 8,
        "visits": [
          {
            "time": "08:00",
            "settled": "tavi_t163_02",
            "bondBP": 5500,
            "start": "tavi_t163_03"
          },
          {
            "time": "16:00",
            "settled": "tavi_t163_03",
            "bondBP": 5750,
            "start": "tavi_prep_t164_01"
          }
        ]
      },
      {
        "day": 9,
        "visits": [
          {
            "time": "08:00",
            "settled": "tavi_prep_t164_01",
            "bondBP": 6000,
            "start": "tavi_t164_01"
          },
          {
            "time": "16:00",
            "settled": "tavi_t164_01",
            "bondBP": 6250,
            "start": "tavi_t164_02"
          }
        ]
      },
      {
        "day": 10,
        "visits": [
          {
            "time": "08:00",
            "settled": "tavi_t164_02",
            "bondBP": 6500,
            "start": "tavi_t164_03"
          },
          {
            "time": "16:00",
            "settled": "tavi_t164_03",
            "bondBP": 6750,
            "start": "tavi_prep_t165_01"
          }
        ]
      },
      {
        "day": 11,
        "visits": [
          {
            "time": "08:00",
            "settled": "tavi_prep_t165_01",
            "bondBP": 7550,
            "start": "tavi_prep_t165_02"
          },
          {
            "time": "16:00",
            "settled": "tavi_prep_t165_02",
            "bondBP": 8350,
            "start": "tavi_prep_t165_03"
          }
        ]
      },
      {
        "day": 12,
        "visits": [
          {
            "time": "08:00",
            "settled": "tavi_prep_t165_03",
            "bondBP": 9150,
            "start": "tavi_prep_t165_04"
          },
          {
            "time": "16:00",
            "settled": "tavi_prep_t165_04",
            "bondBP": 9950,
            "start": "tavi_prep_t165_05"
          }
        ]
      },
      {
        "day": 13,
        "visits": [
          {
            "time": "08:00",
            "settled": "tavi_prep_t165_05",
            "bondBP": 10000,
            "start": "tavi_t165_01"
          },
          {
            "time": "16:00",
            "settled": "tavi_t165_01",
            "bondBP": 10000,
            "start": "tavi_t165_02"
          }
        ]
      },
      {
        "day": 14,
        "visits": [
          {
            "time": "08:00",
            "settled": "tavi_t165_02",
            "bondBP": 10000,
            "start": "tavi_mother_tree_heal"
          },
          {
            "time": "16:00",
            "settled": "tavi_mother_tree_heal",
            "bondBP": 10000,
            "start": null
          }
        ]
      }
    ],
    "expectedBondAfterEachChapter": [
      {
        "id": "TV181",
        "bp": 1750
      },
      {
        "id": "TV182",
        "bp": 2750
      },
      {
        "id": "TV183",
        "bp": 5750
      },
      {
        "id": "TV184",
        "bp": 6750
      },
      {
        "id": "TV185",
        "bp": 10000
      }
    ]
  }
};
