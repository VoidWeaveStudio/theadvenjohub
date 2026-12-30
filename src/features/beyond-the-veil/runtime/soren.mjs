export const sorenDesign={
  "schemaVersion": 1,
  "species": "solar-lion",
  "nameRu": "Сорен",
  "nameEn": "Soren",
  "rarity": "mythic",
  "role": "melee",
  "elementRu": "Солнце",
  "elementEn": "Sun",
  "worldRu": "Солнечная долина",
  "worldEn": "Solterra",
  "contentStatus": "r30_local_candidate",
  "source": "Canonical worldBriefs Solterra; R29 pacing",
  "biography": [
    "Сорен — солнечный львинолюд, хранитель долины. Он знает, что силу измеряют не победами, а тем, сколько людей способны защитить себя и свой дом.",
    "Soren is a solar lionfolk guardian of the valley. He knows strength is measured not by victories, but by how many people can protect themselves and their homes."
  ],
  "worldDescription": [
    "Сольтерра живёт благодаря солнечным зеркалам, тёплым камням и общим усилиям жителей. После долгого зноя старые пути и системы нуждаются в восстановлении.",
    "Solterra thrives on solar mirrors, warm stone and communal effort. After a prolonged heatwave, its old routes and systems need restoration."
  ],
  "lifeGoal": [
    "Создать сеть безопасных путей и обучить самостоятельных защитников Сольтерры.",
    "Create a network of safe routes and train independent guardians of Solterra."
  ],
  "finalKind": "soren_final_open",
  "finalTitle": [
    "Защитники Сольтерры",
    "Guardians of Solterra"
  ],
  "finalResult": [
    "Долина защищена, солнечные системы работают, а новые хранители самостоятельно поддерживают пути и готовят учеников.",
    "The valley is protected, its solar systems are working, and new guardians independently maintain routes and train apprentices."
  ],
  "epilogue": [
    "Сорен прожил долгую жизнь, наблюдая, как его ученики становятся наставниками. Когда пришёл естественный конец его времени, душа Сорена осталась за Завесой, сохранив связь с призывателем.",
    "Soren lived a long life, watching his apprentices become mentors. When his time naturally ended, his soul remained beyond the Veil, preserving his bond with the summoner."
  ],
  "stops": [
    {
      "id": "solar-mirrors",
      "ru": "Солнечные зеркала",
      "en": "Solar Mirrors",
      "req": 0,
      "desc": [
        "Дом Сорена и сеть зеркал, питающих долину.",
        "Soren's home and the mirror array that powers the valley."
      ]
    },
    {
      "id": "sunstone-canyon",
      "ru": "Каньон солнечного камня",
      "en": "Sunstone Canyon",
      "req": 1000,
      "desc": [
        "Каменные тропы, где тень важнее скорости.",
        "Stone paths where shade matters more than speed."
      ]
    },
    {
      "id": "guardian-camp",
      "ru": "Лагерь хранителей",
      "en": "Guardian Camp",
      "req": 2000,
      "desc": [
        "Место отдыха, подготовки и восстановления защитников.",
        "A place for guardians to rest, prepare and recover."
      ]
    },
    {
      "id": "valley-settlement",
      "ru": "Поселение долины",
      "en": "Valley Settlement",
      "req": 5000,
      "desc": [
        "Жилые дворы и общие службы Сольтерры.",
        "Solterra's homes and shared services."
      ]
    },
    {
      "id": "training-ring",
      "ru": "Учебный круг",
      "en": "Training Ring",
      "req": 6000,
      "desc": [
        "Площадка для безопасной подготовки хранителей.",
        "A ground for safe guardian training."
      ]
    },
    {
      "id": "sun-temple",
      "ru": "Храм солнца",
      "en": "Sun Temple",
      "req": 10000,
      "desc": [
        "Центр общей сети защиты долины.",
        "The center of the valley's shared protection network."
      ]
    }
  ],
  "chapters": [
    {
      "id": "SR231",
      "requiredSyncBP": 1000,
      "ru": "Проверка силы",
      "en": "Trial of Strength",
      "shardReward": 0,
      "work": [
        {
          "kind": "soren_prep_sr231_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Осмотреть зеркала",
            "",
            "Проверить опоры и отметить повреждённые отражатели.",
            "Завершено"
          ],
          "en": [
            "Inspect the mirrors",
            "",
            "Check supports and mark damaged reflectors.",
            "Completed"
          ],
          "stop": "solar-mirrors"
        },
        {
          "kind": "soren_prep_sr231_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Запасти воду",
            "",
            "Подготовить воду для безопасного пути через каньон.",
            "Завершено"
          ],
          "en": [
            "Stock water",
            "",
            "Prepare water for a safe passage through the canyon.",
            "Completed"
          ],
          "stop": "solar-mirrors"
        }
      ],
      "tasks": [
        {
          "kind": "soren_sr231_01",
          "flag": "soren_sr231_01_done",
          "value": 3,
          "hours": 3,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Выровнять зеркало",
            "",
            "Настроить луч так, чтобы он не перегревал жилые тропы.",
            "Завершено"
          ],
          "en": [
            "Align a mirror",
            "",
            "Adjust a beam so it does not overheat residential paths.",
            "Completed"
          ],
          "stop": "sunstone-canyon"
        },
        {
          "kind": "soren_sr231_02",
          "flag": "soren_sr231_02_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Разметить тень",
            "",
            "Отметить прохладные места для отдыха на пути.",
            "Завершено"
          ],
          "en": [
            "Mark shaded paths",
            "",
            "Mark cool resting spots along the route.",
            "Completed"
          ],
          "stop": "sunstone-canyon"
        },
        {
          "kind": "soren_sr231_03",
          "flag": "soren_sr231_03_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Открыть проход каньона",
            "",
            "Проверить безопасный путь и передать разметку хранителям.",
            "Завершено"
          ],
          "en": [
            "Open the canyon passage",
            "",
            "Check the safe route and share its markings with guardians.",
            "Completed"
          ],
          "stop": "sunstone-canyon"
        }
      ]
    },
    {
      "id": "SR232",
      "requiredSyncBP": 2000,
      "ru": "Солнце и терпение",
      "en": "Sun and Patience",
      "shardReward": 0,
      "work": [
        {
          "kind": "soren_prep_sr232_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить навесы",
            "",
            "Собрать крепления для навесов в горячих местах.",
            "Завершено"
          ],
          "en": [
            "Prepare shade shelters",
            "",
            "Assemble fastenings for shelters in hot areas.",
            "Completed"
          ],
          "stop": "sunstone-canyon"
        }
      ],
      "tasks": [
        {
          "kind": "soren_sr232_01",
          "flag": "soren_sr232_01_done",
          "value": 3,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Укрепить тропу",
            "",
            "Убрать осыпи и закрепить каменные ступени.",
            "Завершено"
          ],
          "en": [
            "Stabilize the trail",
            "",
            "Clear loose stones and secure stone steps.",
            "Completed"
          ],
          "stop": "guardian-camp"
        },
        {
          "kind": "soren_sr232_02",
          "flag": "soren_sr232_02_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Восстановить источник",
            "",
            "Очистить ёмкость и восстановить подачу воды.",
            "Завершено"
          ],
          "en": [
            "Restore the water station",
            "",
            "Clean the reservoir and restore the water supply.",
            "Completed"
          ],
          "stop": "guardian-camp"
        },
        {
          "kind": "soren_sr232_03",
          "flag": "soren_sr232_03_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Связать лагерь с каньоном",
            "",
            "Открыть маршрут между лагерем и прохладными остановками.",
            "Завершено"
          ],
          "en": [
            "Connect the camp to the canyon",
            "",
            "Open a route between the camp and cool resting points.",
            "Completed"
          ],
          "stop": "guardian-camp"
        }
      ]
    },
    {
      "id": "SR233",
      "requiredSyncBP": 5000,
      "ru": "Люди долины",
      "en": "People of the Valley",
      "shardReward": 0,
      "work": [
        {
          "kind": "soren_prep_sr233_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Проверить службы",
            "",
            "Оценить состояние воды, тени и путей поселения.",
            "Завершено"
          ],
          "en": [
            "Inspect communal services",
            "",
            "Assess the settlement's water, shade and paths.",
            "Completed"
          ],
          "stop": "guardian-camp"
        },
        {
          "kind": "soren_prep_sr233_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Собрать ремонтный набор",
            "",
            "Подготовить материалы для общих дворов.",
            "Завершено"
          ],
          "en": [
            "Assemble a repair kit",
            "",
            "Prepare materials for communal courtyards.",
            "Completed"
          ],
          "stop": "guardian-camp"
        },
        {
          "kind": "soren_prep_sr233_03",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Составить карту обходов",
            "",
            "Соединить безопасные дорожки между домами.",
            "Завершено"
          ],
          "en": [
            "Map patrol routes",
            "",
            "Connect safe paths between homes.",
            "Completed"
          ],
          "stop": "guardian-camp"
        }
      ],
      "tasks": [
        {
          "kind": "soren_sr233_01",
          "flag": "soren_sr233_01_done",
          "value": 3,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Восстановить двор",
            "",
            "Починить укрытия и открыть место для отдыха жителей.",
            "Завершено"
          ],
          "en": [
            "Restore a communal courtyard",
            "",
            "Repair shelters and reopen a resting area for residents.",
            "Completed"
          ],
          "stop": "valley-settlement"
        },
        {
          "kind": "soren_sr233_02",
          "flag": "soren_sr233_02_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Настроить сигналы",
            "",
            "Установить понятные световые знаки о жаре и закрытых путях.",
            "Завершено"
          ],
          "en": [
            "Set up signals",
            "",
            "Install clear light signals for heat and closed routes.",
            "Completed"
          ],
          "stop": "valley-settlement"
        },
        {
          "kind": "soren_sr233_03",
          "flag": "soren_sr233_03_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Передать карту поселению",
            "",
            "Оставить жителям способы самостоятельно проверять маршруты.",
            "Завершено"
          ],
          "en": [
            "Share the map with the settlement",
            "",
            "Give residents ways to check their routes independently.",
            "Completed"
          ],
          "stop": "valley-settlement"
        }
      ]
    },
    {
      "id": "SR234",
      "requiredSyncBP": 6000,
      "ru": "Учебный круг",
      "en": "Training Ring",
      "shardReward": 0,
      "work": [
        {
          "kind": "soren_prep_sr234_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить круг",
            "",
            "Проверить покрытие и защитные ограждения учебной площадки.",
            "Завершено"
          ],
          "en": [
            "Prepare the ring",
            "",
            "Check the training ground surface and protective barriers.",
            "Completed"
          ],
          "stop": "valley-settlement"
        }
      ],
      "tasks": [
        {
          "kind": "soren_sr234_01",
          "flag": "soren_sr234_01_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Разметить упражнения",
            "",
            "Подготовить безопасные задания на выносливость и координацию.",
            "Завершено"
          ],
          "en": [
            "Mark training exercises",
            "",
            "Prepare safe endurance and coordination exercises.",
            "Completed"
          ],
          "stop": "training-ring"
        },
        {
          "kind": "soren_sr234_02",
          "flag": "soren_sr234_02_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить порядок помощи",
            "",
            "Отработать отдых, перенос воды и взаимопомощь без боя.",
            "Завершено"
          ],
          "en": [
            "Check the aid procedure",
            "",
            "Practice resting, carrying water and mutual aid without combat.",
            "Completed"
          ],
          "stop": "training-ring"
        },
        {
          "kind": "soren_sr234_03",
          "flag": "soren_sr234_03_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Открыть обучение хранителей",
            "",
            "Передать программу упражнений местным наставникам.",
            "Завершено"
          ],
          "en": [
            "Open guardian training",
            "",
            "Hand the exercise program over to local mentors.",
            "Completed"
          ],
          "stop": "training-ring"
        }
      ]
    },
    {
      "id": "SR235",
      "requiredSyncBP": 10000,
      "ru": "Защитники Сольтерры",
      "en": "Guardians of Solterra",
      "shardReward": 0,
      "work": [
        {
          "kind": "soren_prep_sr235_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Проверить отражатели храма",
            "",
            "Оценить состояние зеркал общей сети защиты.",
            "Завершено"
          ],
          "en": [
            "Inspect temple reflectors",
            "",
            "Assess the mirrors in the shared protection network.",
            "Completed"
          ],
          "stop": "training-ring"
        },
        {
          "kind": "soren_prep_sr235_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Запасти материалы",
            "",
            "Разместить запас креплений и инструментов в доступных местах.",
            "Завершено"
          ],
          "en": [
            "Stock protective materials",
            "",
            "Place spare fastenings and tools in accessible locations.",
            "Completed"
          ],
          "stop": "training-ring"
        },
        {
          "kind": "soren_prep_sr235_03",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Проверить сигнальную сеть",
            "",
            "Убедиться, что световые предупреждения понятны во всех районах.",
            "Завершено"
          ],
          "en": [
            "Check the signal network",
            "",
            "Ensure light warnings are understood in every district.",
            "Completed"
          ],
          "stop": "training-ring"
        },
        {
          "kind": "soren_prep_sr235_04",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить план дежурств",
            "",
            "Составить порядок обходов, отдыха и смены хранителей.",
            "Завершено"
          ],
          "en": [
            "Prepare a duty schedule",
            "",
            "Plan patrols, rest periods and guardian shifts.",
            "Completed"
          ],
          "stop": "training-ring"
        },
        {
          "kind": "soren_prep_sr235_05",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Собрать учебные записи",
            "",
            "Оставить ясные инструкции по уходу за путями и зеркалами.",
            "Завершено"
          ],
          "en": [
            "Collect training records",
            "",
            "Leave clear instructions for maintaining paths and mirrors.",
            "Completed"
          ],
          "stop": "training-ring"
        }
      ],
      "tasks": [
        {
          "kind": "soren_sr235_01",
          "flag": "soren_sr235_01_done",
          "value": true,
          "hours": 6,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Соединить солнечную сеть",
            "",
            "Согласовать работу зеркал, убежищ и сигналов долины.",
            "Завершено"
          ],
          "en": [
            "Connect the solar network",
            "",
            "Coordinate the valley's mirrors, shelters and signals.",
            "Completed"
          ],
          "stop": "sun-temple"
        },
        {
          "kind": "soren_sr235_02",
          "flag": "soren_sr235_02_done",
          "value": true,
          "hours": 8,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Проверить готовность хранителей",
            "",
            "Убедиться, что местные хранители могут поддерживать сеть без помощи Сорена.",
            "Завершено"
          ],
          "en": [
            "Verify guardian readiness",
            "",
            "Ensure local guardians can maintain the network without Soren's help.",
            "Completed"
          ],
          "stop": "sun-temple"
        },
        {
          "kind": "soren_final_open",
          "flag": "soren_final_open_done",
          "value": true,
          "hours": 3,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Передать храм солнца",
            "",
            "Передать общую сеть самостоятельным хранителям Сольтерры.",
            "Завершено"
          ],
          "en": [
            "Entrust the Sun Temple",
            "",
            "Entrust the shared network to Solterra's independent guardians.",
            "Completed"
          ],
          "stop": "sun-temple"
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
    "no global probability or prior campaign changes"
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
            "start": "soren_prep_sr231_01"
          },
          {
            "time": "16:00",
            "settled": "soren_prep_sr231_01",
            "bondBP": 800,
            "start": "soren_prep_sr231_02"
          }
        ]
      },
      {
        "day": 2,
        "visits": [
          {
            "time": "08:00",
            "settled": "soren_prep_sr231_02",
            "bondBP": 1000,
            "start": "soren_sr231_01"
          },
          {
            "time": "16:00",
            "settled": "soren_sr231_01",
            "bondBP": 1250,
            "start": "soren_sr231_02"
          }
        ]
      },
      {
        "day": 3,
        "visits": [
          {
            "time": "08:00",
            "settled": "soren_sr231_02",
            "bondBP": 1500,
            "start": "soren_sr231_03"
          },
          {
            "time": "16:00",
            "settled": "soren_sr231_03",
            "bondBP": 1750,
            "start": "soren_prep_sr232_01"
          }
        ]
      },
      {
        "day": 4,
        "visits": [
          {
            "time": "08:00",
            "settled": "soren_prep_sr232_01",
            "bondBP": 2000,
            "start": "soren_sr232_01"
          },
          {
            "time": "16:00",
            "settled": "soren_sr232_01",
            "bondBP": 2250,
            "start": "soren_sr232_02"
          }
        ]
      },
      {
        "day": 5,
        "visits": [
          {
            "time": "08:00",
            "settled": "soren_sr232_02",
            "bondBP": 2500,
            "start": "soren_sr232_03"
          },
          {
            "time": "16:00",
            "settled": "soren_sr232_03",
            "bondBP": 2750,
            "start": "soren_prep_sr233_01"
          }
        ]
      },
      {
        "day": 6,
        "visits": [
          {
            "time": "08:00",
            "settled": "soren_prep_sr233_01",
            "bondBP": 3550,
            "start": "soren_prep_sr233_02"
          },
          {
            "time": "16:00",
            "settled": "soren_prep_sr233_02",
            "bondBP": 4350,
            "start": "soren_prep_sr233_03"
          }
        ]
      },
      {
        "day": 7,
        "visits": [
          {
            "time": "08:00",
            "settled": "soren_prep_sr233_03",
            "bondBP": 5000,
            "start": "soren_sr233_01"
          },
          {
            "time": "16:00",
            "settled": "soren_sr233_01",
            "bondBP": 5250,
            "start": "soren_sr233_02"
          }
        ]
      },
      {
        "day": 8,
        "visits": [
          {
            "time": "08:00",
            "settled": "soren_sr233_02",
            "bondBP": 5500,
            "start": "soren_sr233_03"
          },
          {
            "time": "16:00",
            "settled": "soren_sr233_03",
            "bondBP": 5750,
            "start": "soren_prep_sr234_01"
          }
        ]
      },
      {
        "day": 9,
        "visits": [
          {
            "time": "08:00",
            "settled": "soren_prep_sr234_01",
            "bondBP": 6000,
            "start": "soren_sr234_01"
          },
          {
            "time": "16:00",
            "settled": "soren_sr234_01",
            "bondBP": 6250,
            "start": "soren_sr234_02"
          }
        ]
      },
      {
        "day": 10,
        "visits": [
          {
            "time": "08:00",
            "settled": "soren_sr234_02",
            "bondBP": 6500,
            "start": "soren_sr234_03"
          },
          {
            "time": "16:00",
            "settled": "soren_sr234_03",
            "bondBP": 6750,
            "start": "soren_prep_sr235_01"
          }
        ]
      },
      {
        "day": 11,
        "visits": [
          {
            "time": "08:00",
            "settled": "soren_prep_sr235_01",
            "bondBP": 7550,
            "start": "soren_prep_sr235_02"
          },
          {
            "time": "16:00",
            "settled": "soren_prep_sr235_02",
            "bondBP": 8350,
            "start": "soren_prep_sr235_03"
          }
        ]
      },
      {
        "day": 12,
        "visits": [
          {
            "time": "08:00",
            "settled": "soren_prep_sr235_03",
            "bondBP": 9150,
            "start": "soren_prep_sr235_04"
          },
          {
            "time": "16:00",
            "settled": "soren_prep_sr235_04",
            "bondBP": 9950,
            "start": "soren_prep_sr235_05"
          }
        ]
      },
      {
        "day": 13,
        "visits": [
          {
            "time": "08:00",
            "settled": "soren_prep_sr235_05",
            "bondBP": 10000,
            "start": "soren_sr235_01"
          },
          {
            "time": "16:00",
            "settled": "soren_sr235_01",
            "bondBP": 10000,
            "start": "soren_sr235_02"
          }
        ]
      },
      {
        "day": 14,
        "visits": [
          {
            "time": "08:00",
            "settled": "soren_sr235_02",
            "bondBP": 10000,
            "start": "soren_final_open"
          },
          {
            "time": "16:00",
            "settled": "soren_final_open",
            "bondBP": 10000,
            "start": null
          }
        ]
      }
    ],
    "expectedBondAfterEachChapter": [
      {
        "id": "SR231",
        "bp": 1750
      },
      {
        "id": "SR232",
        "bp": 2750
      },
      {
        "id": "SR233",
        "bp": 5750
      },
      {
        "id": "SR234",
        "bp": 6750
      },
      {
        "id": "SR235",
        "bp": 10000
      }
    ]
  }
};
