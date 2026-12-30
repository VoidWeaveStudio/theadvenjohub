export const telisDesign={
  "schemaVersion": 1,
  "species": "time-weaver",
  "nameRu": "Тэлис",
  "nameEn": "Telis",
  "rarity": "mythic",
  "role": "support",
  "elementRu": "Время",
  "elementEn": "Time",
  "worldRu": "Хронополис",
  "worldEn": "Chronopolis",
  "contentStatus": "r29_local_candidate",
  "source": "Canonical worldBriefs time-weaver and approved MYTHIC-LEGENDARY-PLAN-RU; R28 pacing",
  "biography": [
    "Тэлис — разумный часовщик и ткач времени Хронополиса. Он замечает, что часы соседних кварталов больше не совпадают, и мечтает восстановить связь между ними, не лишая жителей права на собственный ритм жизни.",
    "Telis is a sapient clockmaker and time weaver of Chronopolis. He notices that neighbouring districts’ clocks no longer agree and seeks to reconnect them without taking away anyone’s own rhythm of life."
  ],
  "worldDescription": [
    "Хронополис — мир часовых башен, мастерских и мостов, соединяющих районы с разным течением времени. Древняя передача перестала работать, а часть архивов потерялась. Кварталы всё сильнее отдаляются друг от друга.",
    "Chronopolis is a world of clock towers, workshops and bridges linking districts with different flows of time. The ancient transmission has failed and part of its archive is lost. Districts are growing increasingly disconnected."
  ],
  "lifeGoal": [
    "Восстановить передачу между кварталами, соединить разорванные пути и передать общинам знания о безопасном согласовании времени.",
    "Restore the transmission between districts, reconnect severed routes and entrust the communities with knowledge of safe time coordination."
  ],
  "finalKind": "telis_central_balance_open",
  "finalTitle": [
    "Центральный баланс",
    "Central Balance"
  ],
  "finalResult": [
    "Центральный баланс восстановлен. Кварталы снова связаны безопасными мостами и общим календарём переходов, сохраняя свои ритмы. Хранители самостоятельно поддерживают передачу.",
    "Central Balance is restored. Districts are connected again by safe bridges and a shared crossing calendar while keeping their own rhythms. Custodians maintain the transmission independently."
  ],
  "epilogue": [
    "Тэлис долгие годы обучал новых часовщиков и помогал хранителям согласовывать переходы. Когда его естественная жизнь завершилась, хранитель сохранил его душу за Завесой. Жители Хронополиса продолжали поддерживать связь между кварталами.",
    "Telis taught young clockmakers and helped custodians coordinate crossings for many years. When his natural life ended, the guardian preserved his soul beyond the Veil. The residents of Chronopolis continued maintaining connections between districts."
  ],
  "stops": [
    {
      "id": "workshop",
      "ru": "Мастерская",
      "en": "Workshop",
      "req": 0,
      "desc": [
        "Дом Тэлиса, старые часы и записи о ритмах кварталов.",
        "Telis’s home, old clocks and records of district rhythms."
      ]
    },
    {
      "id": "clockwork-quarter",
      "ru": "Часовой квартал",
      "en": "Clockwork Quarter",
      "req": 1000,
      "desc": [
        "Район башен и волшебных механизмов, часы которых показывают разное время.",
        "A district of towers and magical mechanisms whose clocks show different times."
      ]
    },
    {
      "id": "lost-archive",
      "ru": "Утерянный архив",
      "en": "Lost Archive",
      "req": 2000,
      "desc": [
        "Залы с уцелевшими записями о передаче и правилах переходов.",
        "Halls holding surviving records of the transmission and crossing rules."
      ]
    },
    {
      "id": "time-bridge",
      "ru": "Мост времени",
      "en": "Time Bridge",
      "req": 5000,
      "desc": [
        "Древний переход, связывающий кварталы при согласованных временных ритмах.",
        "An ancient crossing linking districts when their time rhythms align."
      ]
    },
    {
      "id": "great-transmission",
      "ru": "Великая передача",
      "en": "Great Transmission",
      "req": 6000,
      "desc": [
        "Общий волшебный узел, распределяющий согласованные сигналы между районами.",
        "A shared magical node distributing coordinated signals between districts."
      ]
    },
    {
      "id": "balance-tower",
      "ru": "Башня баланса",
      "en": "Balance Tower",
      "req": 10000,
      "desc": [
        "Место, где хранители согласуют безопасные переходы, сохраняя разный темп жизни кварталов.",
        "A place where custodians coordinate safe crossings while preserving the districts’ different paces of life."
      ]
    }
  ],
  "chapters": [
    {
      "id": "TL221",
      "requiredSyncBP": 1000,
      "ru": "Разные часы",
      "en": "Different Clocks",
      "shardReward": 0,
      "work": [
        {
          "kind": "telis_prep_tl221_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Сверить старые часовые записи",
            "",
            "Тэлис сравнивает прежние сигналы кварталов с их нынешними показаниями.",
            "Завершено"
          ],
          "en": [
            "Compare old clock records",
            "",
            "Telis compares former district signals with their current readings.",
            "Completed"
          ],
          "stop": "workshop"
        },
        {
          "kind": "telis_prep_tl221_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить метки времени",
            "",
            "Подбери вымышленные волшебные метки для наблюдения за местными ритмами.",
            "Завершено"
          ],
          "en": [
            "Prepare time markers",
            "",
            "Select fictional magical markers for observing local rhythms.",
            "Completed"
          ],
          "stop": "workshop"
        }
      ],
      "tasks": [
        {
          "kind": "telis_tl221_01",
          "flag": "telis_tl221_01_done",
          "value": 3,
          "hours": 3,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Измерить три часовых ритма",
            "",
            "Отметь сигналы трёх башен Часового квартала, не изменяя их ход.",
            "Завершено"
          ],
          "en": [
            "Measure three clock rhythms",
            "",
            "Record signals from three towers of the Clockwork Quarter without changing their pace.",
            "Completed"
          ],
          "stop": "clockwork-quarter"
        },
        {
          "kind": "telis_tl221_02",
          "flag": "telis_tl221_02_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Найти несовпадения сигналов",
            "",
            "Сравни отметки и найди участки, где связь между часами прервалась.",
            "Завершено"
          ],
          "en": [
            "Identify signal mismatches",
            "",
            "Compare the markers and find places where the connection between clocks has broken.",
            "Completed"
          ],
          "stop": "clockwork-quarter"
        },
        {
          "kind": "telis_tl221_03",
          "flag": "telis_tl221_03_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Составить первую карту ритмов",
            "",
            "Тэлис наносит местные ритмы на общую карту, сохраняя их различия.",
            "Завершено"
          ],
          "en": [
            "Create the first rhythm chart",
            "",
            "Telis records local rhythms on a shared chart while preserving their differences.",
            "Completed"
          ],
          "stop": "clockwork-quarter"
        }
      ]
    },
    {
      "id": "TL222",
      "requiredSyncBP": 2000,
      "ru": "Сломанная передача",
      "en": "Broken Transmission",
      "shardReward": 0,
      "work": [
        {
          "kind": "telis_prep_tl222_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Изучить схему передачи",
            "",
            "Сверь карту часовых ритмов с уцелевшими схемами волшебных связей.",
            "Завершено"
          ],
          "en": [
            "Study the transmission diagram",
            "",
            "Compare the clock rhythm chart with surviving diagrams of magical connections.",
            "Completed"
          ],
          "stop": "clockwork-quarter"
        }
      ],
      "tasks": [
        {
          "kind": "telis_tl222_01",
          "flag": "telis_tl222_01_done",
          "value": 3,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Найти три разорванных звена",
            "",
            "Тэлис отмечает три угасших соединения на пути к архиву.",
            "Завершено"
          ],
          "en": [
            "Locate three broken links",
            "",
            "Telis marks three faded connections on the route to the archive.",
            "Completed"
          ],
          "stop": "lost-archive"
        },
        {
          "kind": "telis_tl222_02",
          "flag": "telis_tl222_02_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Восстановить сигнальное звено",
            "",
            "Верни вымышленному волшебному звену способность передавать сигналы между кварталами.",
            "Завершено"
          ],
          "en": [
            "Restore the signal link",
            "",
            "Restore the fictional magical link’s ability to carry signals between districts.",
            "Completed"
          ],
          "stop": "lost-archive"
        },
        {
          "kind": "telis_tl222_03",
          "flag": "telis_tl222_03_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить путь к архиву",
            "",
            "Убедись, что восстановленные сигналы позволяют безопасно достигнуть Утерянного архива.",
            "Завершено"
          ],
          "en": [
            "Verify the archive route",
            "",
            "Confirm that restored signals provide safe access to the Lost Archive.",
            "Completed"
          ],
          "stop": "lost-archive"
        }
      ]
    },
    {
      "id": "TL223",
      "requiredSyncBP": 5000,
      "ru": "Утерянный архив",
      "en": "The Lost Archive",
      "shardReward": 0,
      "work": [
        {
          "kind": "telis_prep_tl223_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Собрать архивные указатели",
            "",
            "Найди отметки старых залов, где хранились записи о переходах.",
            "Завершено"
          ],
          "en": [
            "Collect archive markers",
            "",
            "Find markers for the old halls where crossing records were kept.",
            "Completed"
          ],
          "stop": "lost-archive"
        },
        {
          "kind": "telis_prep_tl223_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить листы сверки",
            "",
            "Подготовь записи для сопоставления прежних и нынешних временных сигналов.",
            "Завершено"
          ],
          "en": [
            "Prepare comparison sheets",
            "",
            "Prepare records to compare former and current time signals.",
            "Completed"
          ],
          "stop": "lost-archive"
        },
        {
          "kind": "telis_prep_tl223_03",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Выяснить нужды кварталов",
            "",
            "Отметь районы, которым особенно нужна связь с соседними кварталами.",
            "Завершено"
          ],
          "en": [
            "Review district needs",
            "",
            "Identify districts that most need connections to their neighbours.",
            "Completed"
          ],
          "stop": "lost-archive"
        }
      ],
      "tasks": [
        {
          "kind": "telis_tl223_01",
          "flag": "telis_tl223_01_done",
          "value": 3,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Восстановить три архивных записи",
            "",
            "Тэлис собирает уцелевшие сведения о безопасных интервалах перехода.",
            "Завершено"
          ],
          "en": [
            "Recover three archive records",
            "",
            "Telis gathers surviving information about safe crossing intervals.",
            "Completed"
          ],
          "stop": "time-bridge"
        },
        {
          "kind": "telis_tl223_02",
          "flag": "telis_tl223_02_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Составить календарь переходов",
            "",
            "Сопоставь архивные записи с текущими ритмами кварталов, не подчиняя их одному времени.",
            "Завершено"
          ],
          "en": [
            "Create a crossing calendar",
            "",
            "Compare archive records with current district rhythms without imposing a single time.",
            "Completed"
          ],
          "stop": "time-bridge"
        },
        {
          "kind": "telis_tl223_03",
          "flag": "telis_tl223_03_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить мост времени",
            "",
            "Убедись, что согласованные сигналы отмечают безопасные интервалы перехода.",
            "Завершено"
          ],
          "en": [
            "Verify the Time Bridge",
            "",
            "Confirm that coordinated signals mark safe crossing intervals.",
            "Completed"
          ],
          "stop": "time-bridge"
        }
      ]
    },
    {
      "id": "TL224",
      "requiredSyncBP": 6000,
      "ru": "Общее время",
      "en": "Shared Time",
      "shardReward": 0,
      "work": [
        {
          "kind": "telis_prep_tl224_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Сверить сигналы передачи",
            "",
            "Сопоставь сигналы Моста времени с записями Великой передачи.",
            "Завершено"
          ],
          "en": [
            "Compare transmission signals",
            "",
            "Compare Time Bridge signals with records of the Great Transmission.",
            "Completed"
          ],
          "stop": "time-bridge"
        }
      ],
      "tasks": [
        {
          "kind": "telis_tl224_01",
          "flag": "telis_tl224_01_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Восстановить Великую передачу",
            "",
            "Тэлис возвращает мягкое волшебное сияние общему узлу передачи.",
            "Завершено"
          ],
          "en": [
            "Restore the Great Transmission",
            "",
            "Telis restores gentle magical radiance to the shared transmission node.",
            "Completed"
          ],
          "stop": "great-transmission"
        },
        {
          "kind": "telis_tl224_02",
          "flag": "telis_tl224_02_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Соединить сигналы кварталов",
            "",
            "Свяжи местные часы с общей системой согласования переходов, сохраняя их собственный ход.",
            "Завершено"
          ],
          "en": [
            "Connect district signals",
            "",
            "Connect local clocks to the shared crossing-coordination system while preserving their own pace.",
            "Completed"
          ],
          "stop": "great-transmission"
        },
        {
          "kind": "telis_tl224_03",
          "flag": "telis_tl224_03_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить общий календарь",
            "",
            "Подтверди, что каждый квартал может определить безопасный переход в своём ритме.",
            "Завершено"
          ],
          "en": [
            "Verify the shared calendar",
            "",
            "Confirm that every district can identify a safe crossing in its own rhythm.",
            "Completed"
          ],
          "stop": "great-transmission"
        }
      ]
    },
    {
      "id": "TL225",
      "requiredSyncBP": 10000,
      "ru": "Центральный баланс",
      "en": "Central Balance",
      "shardReward": 0,
      "work": [
        {
          "kind": "telis_prep_tl225_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Объединить карты переходов",
            "",
            "Собери карты мостов, архива и передачи в общий план безопасных связей.",
            "Завершено"
          ],
          "en": [
            "Unite the crossing charts",
            "",
            "Gather bridge, archive and transmission charts into a shared plan of safe connections.",
            "Completed"
          ],
          "stop": "great-transmission"
        },
        {
          "kind": "telis_prep_tl225_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Проверить отдалённые кварталы",
            "",
            "Убедись, что записи о безопасных переходах доступны всем районам.",
            "Завершено"
          ],
          "en": [
            "Check distant districts",
            "",
            "Check that safe-crossing records are available to every district.",
            "Completed"
          ],
          "stop": "great-transmission"
        },
        {
          "kind": "telis_prep_tl225_03",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить знак общего времени",
            "",
            "Создай символ добровольного сотрудничества часовщиков и жителей.",
            "Завершено"
          ],
          "en": [
            "Prepare the Shared Time emblem",
            "",
            "Create a symbol of voluntary cooperation between clockmakers and residents.",
            "Completed"
          ],
          "stop": "great-transmission"
        },
        {
          "kind": "telis_prep_tl225_04",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Сохранить знания часовщиков",
            "",
            "Собери проверенные записи о местных ритмах и переходах для будущих хранителей.",
            "Завершено"
          ],
          "en": [
            "Preserve clockmakers’ knowledge",
            "",
            "Compile verified records about local rhythms and crossings for future custodians.",
            "Completed"
          ],
          "stop": "great-transmission"
        },
        {
          "kind": "telis_prep_tl225_05",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить Башню баланса",
            "",
            "Подготовь общий зал, где представители кварталов смогут сверять календарь.",
            "Завершено"
          ],
          "en": [
            "Prepare the Balance Tower",
            "",
            "Prepare a shared hall where district representatives can compare the calendar.",
            "Completed"
          ],
          "stop": "great-transmission"
        }
      ],
      "tasks": [
        {
          "kind": "telis_tl225_01",
          "flag": "telis_tl225_01_done",
          "value": true,
          "hours": 6,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Соединить все временные пути",
            "",
            "Свяжи восстановленные переходы и сигналы в общую добровольную сеть.",
            "Завершено"
          ],
          "en": [
            "Unite all time routes",
            "",
            "Link restored crossings and signals into a shared voluntary network.",
            "Completed"
          ],
          "stop": "balance-tower"
        },
        {
          "kind": "telis_tl225_02",
          "flag": "telis_tl225_02_done",
          "value": true,
          "hours": 8,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Передать заботу о передаче хранителям",
            "",
            "Тэлис передаёт хранителям карты и знания, чтобы они самостоятельно согласовывали переходы.",
            "Завершено"
          ],
          "en": [
            "Entrust the transmission to custodians",
            "",
            "Telis entrusts the charts and knowledge to custodians so they can coordinate crossings independently.",
            "Completed"
          ],
          "stop": "balance-tower"
        },
        {
          "kind": "telis_central_balance_open",
          "flag": "telis_central_balance_open_done",
          "value": true,
          "hours": 3,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Восстановить Центральный баланс",
            "",
            "Тэлис открывает общий зал Башни баланса и исполняет цель своей жизни.",
            "Завершено"
          ],
          "en": [
            "Restore Central Balance",
            "",
            "Telis opens the Balance Tower’s shared hall and fulfils his life goal.",
            "Completed"
          ],
          "stop": "balance-tower"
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
    "fictional magical time coordination preserving local rhythms"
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
            "start": "telis_prep_tl221_01"
          },
          {
            "time": "16:00",
            "settled": "telis_prep_tl221_01",
            "bondBP": 800,
            "start": "telis_prep_tl221_02"
          }
        ]
      },
      {
        "day": 2,
        "visits": [
          {
            "time": "08:00",
            "settled": "telis_prep_tl221_02",
            "bondBP": 1000,
            "start": "telis_tl221_01"
          },
          {
            "time": "16:00",
            "settled": "telis_tl221_01",
            "bondBP": 1250,
            "start": "telis_tl221_02"
          }
        ]
      },
      {
        "day": 3,
        "visits": [
          {
            "time": "08:00",
            "settled": "telis_tl221_02",
            "bondBP": 1500,
            "start": "telis_tl221_03"
          },
          {
            "time": "16:00",
            "settled": "telis_tl221_03",
            "bondBP": 1750,
            "start": "telis_prep_tl222_01"
          }
        ]
      },
      {
        "day": 4,
        "visits": [
          {
            "time": "08:00",
            "settled": "telis_prep_tl222_01",
            "bondBP": 2000,
            "start": "telis_tl222_01"
          },
          {
            "time": "16:00",
            "settled": "telis_tl222_01",
            "bondBP": 2250,
            "start": "telis_tl222_02"
          }
        ]
      },
      {
        "day": 5,
        "visits": [
          {
            "time": "08:00",
            "settled": "telis_tl222_02",
            "bondBP": 2500,
            "start": "telis_tl222_03"
          },
          {
            "time": "16:00",
            "settled": "telis_tl222_03",
            "bondBP": 2750,
            "start": "telis_prep_tl223_01"
          }
        ]
      },
      {
        "day": 6,
        "visits": [
          {
            "time": "08:00",
            "settled": "telis_prep_tl223_01",
            "bondBP": 3550,
            "start": "telis_prep_tl223_02"
          },
          {
            "time": "16:00",
            "settled": "telis_prep_tl223_02",
            "bondBP": 4350,
            "start": "telis_prep_tl223_03"
          }
        ]
      },
      {
        "day": 7,
        "visits": [
          {
            "time": "08:00",
            "settled": "telis_prep_tl223_03",
            "bondBP": 5000,
            "start": "telis_tl223_01"
          },
          {
            "time": "16:00",
            "settled": "telis_tl223_01",
            "bondBP": 5250,
            "start": "telis_tl223_02"
          }
        ]
      },
      {
        "day": 8,
        "visits": [
          {
            "time": "08:00",
            "settled": "telis_tl223_02",
            "bondBP": 5500,
            "start": "telis_tl223_03"
          },
          {
            "time": "16:00",
            "settled": "telis_tl223_03",
            "bondBP": 5750,
            "start": "telis_prep_tl224_01"
          }
        ]
      },
      {
        "day": 9,
        "visits": [
          {
            "time": "08:00",
            "settled": "telis_prep_tl224_01",
            "bondBP": 6000,
            "start": "telis_tl224_01"
          },
          {
            "time": "16:00",
            "settled": "telis_tl224_01",
            "bondBP": 6250,
            "start": "telis_tl224_02"
          }
        ]
      },
      {
        "day": 10,
        "visits": [
          {
            "time": "08:00",
            "settled": "telis_tl224_02",
            "bondBP": 6500,
            "start": "telis_tl224_03"
          },
          {
            "time": "16:00",
            "settled": "telis_tl224_03",
            "bondBP": 6750,
            "start": "telis_prep_tl225_01"
          }
        ]
      },
      {
        "day": 11,
        "visits": [
          {
            "time": "08:00",
            "settled": "telis_prep_tl225_01",
            "bondBP": 7550,
            "start": "telis_prep_tl225_02"
          },
          {
            "time": "16:00",
            "settled": "telis_prep_tl225_02",
            "bondBP": 8350,
            "start": "telis_prep_tl225_03"
          }
        ]
      },
      {
        "day": 12,
        "visits": [
          {
            "time": "08:00",
            "settled": "telis_prep_tl225_03",
            "bondBP": 9150,
            "start": "telis_prep_tl225_04"
          },
          {
            "time": "16:00",
            "settled": "telis_prep_tl225_04",
            "bondBP": 9950,
            "start": "telis_prep_tl225_05"
          }
        ]
      },
      {
        "day": 13,
        "visits": [
          {
            "time": "08:00",
            "settled": "telis_prep_tl225_05",
            "bondBP": 10000,
            "start": "telis_tl225_01"
          },
          {
            "time": "16:00",
            "settled": "telis_tl225_01",
            "bondBP": 10000,
            "start": "telis_tl225_02"
          }
        ]
      },
      {
        "day": 14,
        "visits": [
          {
            "time": "08:00",
            "settled": "telis_tl225_02",
            "bondBP": 10000,
            "start": "telis_central_balance_open"
          },
          {
            "time": "16:00",
            "settled": "telis_central_balance_open",
            "bondBP": 10000,
            "start": null
          }
        ]
      }
    ],
    "expectedBondAfterEachChapter": [
      {
        "id": "TL221",
        "bp": 1750
      },
      {
        "id": "TL222",
        "bp": 2750
      },
      {
        "id": "TL223",
        "bp": 5750
      },
      {
        "id": "TL224",
        "bp": 6750
      },
      {
        "id": "TL225",
        "bp": 10000
      }
    ]
  }
};
