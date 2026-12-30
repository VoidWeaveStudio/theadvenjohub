export const morveinDesign={
  "schemaVersion": 1,
  "species": "sea-leviathan",
  "nameRu": "Морвейн",
  "nameEn": "Morvein",
  "rarity": "mythic",
  "role": "tank",
  "elementRu": "Море",
  "elementEn": "Sea",
  "worldRu": "Безбрежный океан",
  "worldEn": "Pelagor",
  "contentStatus": "r28_local_candidate",
  "source": "Canonical worldBriefs sea-leviathan and approved MYTHIC-LEGENDARY-PLAN-RU; R27 pacing",
  "biography": [
    "Морвейн — разумный морской левиафан и защитник коралловых городов. Он чувствует изменения течений и стремится восстановить пути переселения, чтобы общины Пелагора могли безопасно поддерживать друг друга.",
    "Morvein is a sapient sea leviathan and protector of coral cities. He senses shifts in the currents and seeks to restore migration routes so the communities of Pelagor can safely support one another."
  ],
  "worldDescription": [
    "Безбрежный океан — мир коралловых городов, глубоководных течений и светящихся подводных путей. Нарушенные течения отрезали рифы и места переселения; общины потеряли связь.",
    "Pelagor is a world of coral cities, deepwater currents and luminous underwater paths. Disrupted currents have cut off reefs and migration sites; communities have lost contact."
  ],
  "lifeGoal": [
    "Восстановить безопасные пути переселения и защитить коралловую цивилизацию, передав общинам знания о живых течениях.",
    "Restore safe migration routes and protect the coral civilization by passing knowledge of living currents to its communities."
  ],
  "finalKind": "morvein_safe_corridor_open",
  "finalTitle": [
    "Безопасный океан",
    "Safe Ocean"
  ],
  "finalResult": [
    "Безопасный океан восстановлен. Коралловые города и рифы связаны проверенными коридорами; общины сами поддерживают маяки и пути переселения.",
    "The Safe Ocean is restored. Coral cities and reefs are connected by verified corridors; communities maintain the beacons and migration routes themselves."
  ],
  "epilogue": [
    "Морвейн долгие годы охранял подводные пути и обучал новых проводников. Когда его естественная жизнь завершилась, хранитель сохранил его душу за Завесой. Общины продолжили заботиться об океане и его обитателях.",
    "Morvein guarded underwater routes and trained new guides for many years. When his natural life ended, the guardian preserved his soul beyond the Veil. Communities continued caring for the ocean and its inhabitants."
  ],
  "stops": [
    {
      "id": "coral-city",
      "ru": "Коралловый город",
      "en": "Coral City",
      "req": 0,
      "desc": [
        "Дом Морвейна среди коралловых башен и обитаемых рифов.",
        "Morvein’s home among coral towers and inhabited reefs."
      ]
    },
    {
      "id": "breathing-reef",
      "ru": "Дышащий риф",
      "en": "Breathing Reef",
      "req": 1000,
      "desc": [
        "Живой риф, потоки которого питают множество морских существ.",
        "A living reef whose currents nourish many sea creatures."
      ]
    },
    {
      "id": "current-confluence",
      "ru": "Слияние течений",
      "en": "Current Confluence",
      "req": 2000,
      "desc": [
        "Место встречи глубоководных течений, где старые пути потеряли устойчивость.",
        "A meeting point of deepwater currents where old routes have become unstable."
      ]
    },
    {
      "id": "migrant-crossing",
      "ru": "Переправа переселенцев",
      "en": "Migrant Crossing",
      "req": 5000,
      "desc": [
        "Переход между коралловыми городами, важный для морских переселенцев.",
        "A crossing between coral cities vital to marine migrants."
      ]
    },
    {
      "id": "deepwater-beacon",
      "ru": "Глубоководный маяк",
      "en": "Deepwater Beacon",
      "req": 6000,
      "desc": [
        "Древний маяк, направляющий путников через тёмную воду.",
        "An ancient beacon guiding travellers through dark waters."
      ]
    },
    {
      "id": "safe-corridor",
      "ru": "Безопасный коридор",
      "en": "Safe Corridor",
      "req": 10000,
      "desc": [
        "Общий подводный путь, связывающий города, рифы и места переселения.",
        "A shared underwater route connecting cities, reefs and migration sites."
      ]
    }
  ],
  "chapters": [
    {
      "id": "MV211",
      "requiredSyncBP": 1000,
      "ru": "Тревожные течения",
      "en": "Troubled Currents",
      "shardReward": 0,
      "work": [
        {
          "kind": "morvein_prep_mv211_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Сверить карты течений",
            "",
            "Морвейн сравнивает старые карты кораллового города с новыми признаками нестабильных течений.",
            "Завершено"
          ],
          "en": [
            "Compare current charts",
            "",
            "Morvein compares old Coral City charts with new signs of unstable currents.",
            "Completed"
          ],
          "stop": "coral-city"
        },
        {
          "kind": "morvein_prep_mv211_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить подводные метки",
            "",
            "Собери волшебные метки, которые не тревожат морских обитателей.",
            "Завершено"
          ],
          "en": [
            "Prepare underwater markers",
            "",
            "Gather magical markers that do not disturb marine inhabitants.",
            "Completed"
          ],
          "stop": "coral-city"
        }
      ],
      "tasks": [
        {
          "kind": "morvein_mv211_01",
          "flag": "morvein_mv211_01_done",
          "value": 3,
          "hours": 3,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Обследовать три ответвления рифа",
            "",
            "Проследи три ответвления Дышащего рифа и отметь участки со слабым течением.",
            "Завершено"
          ],
          "en": [
            "Survey three reef branches",
            "",
            "Follow three branches of Breathing Reef and mark sections with weak currents.",
            "Completed"
          ],
          "stop": "breathing-reef"
        },
        {
          "kind": "morvein_mv211_02",
          "flag": "morvein_mv211_02_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Отметить тихие воды",
            "",
            "Морвейн отмечает естественные укрытия и места, где обитатели рифа могут отдыхать.",
            "Завершено"
          ],
          "en": [
            "Mark calm waters",
            "",
            "Morvein marks natural shelters and places where reef inhabitants can rest.",
            "Completed"
          ],
          "stop": "breathing-reef"
        },
        {
          "kind": "morvein_mv211_03",
          "flag": "morvein_mv211_03_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Найти путь к слиянию",
            "",
            "Нанеси на карту спокойный подводный путь к Слиянию течений.",
            "Завершено"
          ],
          "en": [
            "Find the confluence route",
            "",
            "Chart a calm underwater route to Current Confluence.",
            "Completed"
          ],
          "stop": "breathing-reef"
        }
      ]
    },
    {
      "id": "MV212",
      "requiredSyncBP": 2000,
      "ru": "Дышащие рифы",
      "en": "Breathing Reefs",
      "shardReward": 0,
      "work": [
        {
          "kind": "morvein_prep_mv212_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Собрать наблюдения о рифах",
            "",
            "Сравни записи о состоянии живых кораллов и движении воды.",
            "Завершено"
          ],
          "en": [
            "Gather reef observations",
            "",
            "Compare records of living coral health and water movement.",
            "Completed"
          ],
          "stop": "breathing-reef"
        }
      ],
      "tasks": [
        {
          "kind": "morvein_mv212_01",
          "flag": "morvein_mv212_01_done",
          "value": 3,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Найти три живых коралла",
            "",
            "Морвейн ищет три уцелевших коралловых участка на подходе к слиянию.",
            "Завершено"
          ],
          "en": [
            "Locate three living corals",
            "",
            "Morvein locates three surviving coral patches near the confluence.",
            "Completed"
          ],
          "stop": "current-confluence"
        },
        {
          "kind": "morvein_mv212_02",
          "flag": "morvein_mv212_02_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Восстановить мягкое течение",
            "",
            "Верни вымышленным волшебным потокам рифа спокойное движение, не тревожа его обитателей.",
            "Завершено"
          ],
          "en": [
            "Restore gentle currents",
            "",
            "Restore gentle movement to the reef’s fictional magical currents without disturbing its inhabitants.",
            "Completed"
          ],
          "stop": "current-confluence"
        },
        {
          "kind": "morvein_mv212_03",
          "flag": "morvein_mv212_03_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить дыхание рифа",
            "",
            "Убедись, что течения вновь достигают кораллов и вокруг них сохраняется морская жизнь.",
            "Завершено"
          ],
          "en": [
            "Verify the reef’s flow",
            "",
            "Confirm that currents reach the corals again and marine life around them remains undisturbed.",
            "Completed"
          ],
          "stop": "current-confluence"
        }
      ]
    },
    {
      "id": "MV213",
      "requiredSyncBP": 5000,
      "ru": "Путь переселенцев",
      "en": "The Migration Route",
      "shardReward": 0,
      "work": [
        {
          "kind": "morvein_prep_mv213_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Собрать старые маршруты переселения",
            "",
            "Найди записи о подводных путях и местах отдыха переселенцев.",
            "Завершено"
          ],
          "en": [
            "Gather old migration routes",
            "",
            "Find records of underwater routes and resting places for migrants.",
            "Completed"
          ],
          "stop": "current-confluence"
        },
        {
          "kind": "morvein_prep_mv213_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить знаки переправы",
            "",
            "Выбери вымышленные волшебные ориентиры для безопасных мест прохода.",
            "Завершено"
          ],
          "en": [
            "Prepare crossing markers",
            "",
            "Select fictional magical landmarks for safe passage points.",
            "Completed"
          ],
          "stop": "current-confluence"
        },
        {
          "kind": "morvein_prep_mv213_03",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Уточнить потребности общин",
            "",
            "Запиши, какие коралловые общины потеряли доступ к привычным путям переселения.",
            "Завершено"
          ],
          "en": [
            "Review community needs",
            "",
            "Record which coral communities have lost access to familiar migration routes.",
            "Completed"
          ],
          "stop": "current-confluence"
        }
      ],
      "tasks": [
        {
          "kind": "morvein_mv213_01",
          "flag": "morvein_mv213_01_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Восстановить переправу переселенцев",
            "",
            "Морвейн возвращает мягкое сияние старым подводным ориентирам переправы.",
            "Завершено"
          ],
          "en": [
            "Restore the Migrant Crossing",
            "",
            "Morvein restores the gentle glow of the crossing’s old underwater landmarks.",
            "Completed"
          ],
          "stop": "migrant-crossing"
        },
        {
          "kind": "morvein_mv213_02",
          "flag": "morvein_mv213_02_done",
          "value": 3,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Отметить три места отдыха",
            "",
            "Найди тихие участки воды и оставь их доступными для морских переселенцев.",
            "Завершено"
          ],
          "en": [
            "Mark three resting sites",
            "",
            "Find three calm-water areas and keep them accessible to marine migrants.",
            "Completed"
          ],
          "stop": "migrant-crossing"
        },
        {
          "kind": "morvein_mv213_03",
          "flag": "morvein_mv213_03_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить путь переселения",
            "",
            "Проследи восстановленный путь между общинами, сохраняя живой риф нетронутым.",
            "Завершено"
          ],
          "en": [
            "Verify the migration route",
            "",
            "Follow the restored route between communities while leaving the living reef undisturbed.",
            "Completed"
          ],
          "stop": "migrant-crossing"
        }
      ]
    },
    {
      "id": "MV214",
      "requiredSyncBP": 6000,
      "ru": "Подводные коридоры",
      "en": "Underwater Corridors",
      "shardReward": 0,
      "work": [
        {
          "kind": "morvein_prep_mv214_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Изучить записи маяка",
            "",
            "Сравни старые карты глубин и записи о волшебном свете подводных ориентиров.",
            "Завершено"
          ],
          "en": [
            "Study beacon records",
            "",
            "Compare old depth charts with records of the magical light of underwater landmarks.",
            "Completed"
          ],
          "stop": "migrant-crossing"
        }
      ],
      "tasks": [
        {
          "kind": "morvein_mv214_01",
          "flag": "morvein_mv214_01_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Восстановить глубоководный маяк",
            "",
            "Морвейн возвращает древнему маяку вымышленное волшебное сияние.",
            "Завершено"
          ],
          "en": [
            "Restore the Deepwater Beacon",
            "",
            "Morvein restores the ancient beacon’s fictional magical radiance.",
            "Completed"
          ],
          "stop": "deepwater-beacon"
        },
        {
          "kind": "morvein_mv214_02",
          "flag": "morvein_mv214_02_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Соединить подводные коридоры",
            "",
            "Свяжи свет маяка с проверенными путями между коралловыми городами.",
            "Завершено"
          ],
          "en": [
            "Connect underwater corridors",
            "",
            "Connect the beacon’s light to verified routes between coral cities.",
            "Completed"
          ],
          "stop": "deepwater-beacon"
        },
        {
          "kind": "morvein_mv214_03",
          "flag": "morvein_mv214_03_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить обходные маршруты",
            "",
            "Подтверди, что общины могут пользоваться безопасными обходами, не нарушая жизнь рифов.",
            "Завершено"
          ],
          "en": [
            "Verify alternate routes",
            "",
            "Confirm that communities can use safe detours without disturbing reef life.",
            "Completed"
          ],
          "stop": "deepwater-beacon"
        }
      ]
    },
    {
      "id": "MV215",
      "requiredSyncBP": 10000,
      "ru": "Безопасный океан",
      "en": "Safe Ocean",
      "shardReward": 0,
      "work": [
        {
          "kind": "morvein_prep_mv215_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Объединить карты подводных путей",
            "",
            "Собери карты рифов, переправ и маяка в единый план.",
            "Завершено"
          ],
          "en": [
            "Unite the underwater charts",
            "",
            "Gather the reef, crossing and beacon charts into a single plan.",
            "Completed"
          ],
          "stop": "deepwater-beacon"
        },
        {
          "kind": "morvein_prep_mv215_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Проверить удалённые общины",
            "",
            "Убедись, что сведения о путях и местах отдыха доступны отдалённым общинам.",
            "Завершено"
          ],
          "en": [
            "Check remote communities",
            "",
            "Check that route and resting-site information is available to distant communities.",
            "Completed"
          ],
          "stop": "deepwater-beacon"
        },
        {
          "kind": "morvein_prep_mv215_03",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить знак безопасного океана",
            "",
            "Создай символ совместной заботы о коралловых городах и морской жизни.",
            "Завершено"
          ],
          "en": [
            "Prepare the Safe Ocean emblem",
            "",
            "Create a symbol of shared care for coral cities and marine life.",
            "Completed"
          ],
          "stop": "deepwater-beacon"
        },
        {
          "kind": "morvein_prep_mv215_04",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Сохранить атлас проводников",
            "",
            "Собери проверенные сведения о течениях, рифах и коридорах для будущих проводников.",
            "Завершено"
          ],
          "en": [
            "Preserve the guides’ atlas",
            "",
            "Compile verified information about currents, reefs and corridors for future guides.",
            "Completed"
          ],
          "stop": "deepwater-beacon"
        },
        {
          "kind": "morvein_prep_mv215_05",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить общий центр путей",
            "",
            "Подготовь место, где общины смогут вместе изучать атлас и поддерживать маяки.",
            "Завершено"
          ],
          "en": [
            "Prepare the communal route centre",
            "",
            "Prepare a place where communities can study the atlas and maintain the beacons together.",
            "Completed"
          ],
          "stop": "deepwater-beacon"
        }
      ],
      "tasks": [
        {
          "kind": "morvein_mv215_01",
          "flag": "morvein_mv215_01_done",
          "value": true,
          "hours": 6,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Объединить безопасные коридоры",
            "",
            "Свяжи все восстановленные маршруты в общую сеть подводных путей.",
            "Завершено"
          ],
          "en": [
            "Unite the safe corridors",
            "",
            "Link all restored routes into a shared network of underwater paths.",
            "Completed"
          ],
          "stop": "safe-corridor"
        },
        {
          "kind": "morvein_mv215_02",
          "flag": "morvein_mv215_02_done",
          "value": true,
          "hours": 8,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Передать заботу об океане общинам",
            "",
            "Морвейн передаёт общинам карты и обязанности по поддержанию безопасных путей, сохраняя их самостоятельность.",
            "Завершено"
          ],
          "en": [
            "Entrust ocean care to the communities",
            "",
            "Morvein entrusts the communities with charts and responsibility for safe routes while preserving their independence.",
            "Completed"
          ],
          "stop": "safe-corridor"
        },
        {
          "kind": "morvein_safe_corridor_open",
          "flag": "morvein_safe_corridor_open_done",
          "value": true,
          "hours": 3,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Открыть безопасный коридор",
            "",
            "Морвейн открывает общий подводный путь, исполняя цель своей жизни.",
            "Завершено"
          ],
          "en": [
            "Open the Safe Corridor",
            "",
            "Morvein opens the shared underwater route and fulfils his life goal.",
            "Completed"
          ],
          "stop": "safe-corridor"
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
    "fictional magical currents"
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
            "start": "morvein_prep_mv211_01"
          },
          {
            "time": "16:00",
            "settled": "morvein_prep_mv211_01",
            "bondBP": 800,
            "start": "morvein_prep_mv211_02"
          }
        ]
      },
      {
        "day": 2,
        "visits": [
          {
            "time": "08:00",
            "settled": "morvein_prep_mv211_02",
            "bondBP": 1000,
            "start": "morvein_mv211_01"
          },
          {
            "time": "16:00",
            "settled": "morvein_mv211_01",
            "bondBP": 1250,
            "start": "morvein_mv211_02"
          }
        ]
      },
      {
        "day": 3,
        "visits": [
          {
            "time": "08:00",
            "settled": "morvein_mv211_02",
            "bondBP": 1500,
            "start": "morvein_mv211_03"
          },
          {
            "time": "16:00",
            "settled": "morvein_mv211_03",
            "bondBP": 1750,
            "start": "morvein_prep_mv212_01"
          }
        ]
      },
      {
        "day": 4,
        "visits": [
          {
            "time": "08:00",
            "settled": "morvein_prep_mv212_01",
            "bondBP": 2000,
            "start": "morvein_mv212_01"
          },
          {
            "time": "16:00",
            "settled": "morvein_mv212_01",
            "bondBP": 2250,
            "start": "morvein_mv212_02"
          }
        ]
      },
      {
        "day": 5,
        "visits": [
          {
            "time": "08:00",
            "settled": "morvein_mv212_02",
            "bondBP": 2500,
            "start": "morvein_mv212_03"
          },
          {
            "time": "16:00",
            "settled": "morvein_mv212_03",
            "bondBP": 2750,
            "start": "morvein_prep_mv213_01"
          }
        ]
      },
      {
        "day": 6,
        "visits": [
          {
            "time": "08:00",
            "settled": "morvein_prep_mv213_01",
            "bondBP": 3550,
            "start": "morvein_prep_mv213_02"
          },
          {
            "time": "16:00",
            "settled": "morvein_prep_mv213_02",
            "bondBP": 4350,
            "start": "morvein_prep_mv213_03"
          }
        ]
      },
      {
        "day": 7,
        "visits": [
          {
            "time": "08:00",
            "settled": "morvein_prep_mv213_03",
            "bondBP": 5000,
            "start": "morvein_mv213_01"
          },
          {
            "time": "16:00",
            "settled": "morvein_mv213_01",
            "bondBP": 5250,
            "start": "morvein_mv213_02"
          }
        ]
      },
      {
        "day": 8,
        "visits": [
          {
            "time": "08:00",
            "settled": "morvein_mv213_02",
            "bondBP": 5500,
            "start": "morvein_mv213_03"
          },
          {
            "time": "16:00",
            "settled": "morvein_mv213_03",
            "bondBP": 5750,
            "start": "morvein_prep_mv214_01"
          }
        ]
      },
      {
        "day": 9,
        "visits": [
          {
            "time": "08:00",
            "settled": "morvein_prep_mv214_01",
            "bondBP": 6000,
            "start": "morvein_mv214_01"
          },
          {
            "time": "16:00",
            "settled": "morvein_mv214_01",
            "bondBP": 6250,
            "start": "morvein_mv214_02"
          }
        ]
      },
      {
        "day": 10,
        "visits": [
          {
            "time": "08:00",
            "settled": "morvein_mv214_02",
            "bondBP": 6500,
            "start": "morvein_mv214_03"
          },
          {
            "time": "16:00",
            "settled": "morvein_mv214_03",
            "bondBP": 6750,
            "start": "morvein_prep_mv215_01"
          }
        ]
      },
      {
        "day": 11,
        "visits": [
          {
            "time": "08:00",
            "settled": "morvein_prep_mv215_01",
            "bondBP": 7550,
            "start": "morvein_prep_mv215_02"
          },
          {
            "time": "16:00",
            "settled": "morvein_prep_mv215_02",
            "bondBP": 8350,
            "start": "morvein_prep_mv215_03"
          }
        ]
      },
      {
        "day": 12,
        "visits": [
          {
            "time": "08:00",
            "settled": "morvein_prep_mv215_03",
            "bondBP": 9150,
            "start": "morvein_prep_mv215_04"
          },
          {
            "time": "16:00",
            "settled": "morvein_prep_mv215_04",
            "bondBP": 9950,
            "start": "morvein_prep_mv215_05"
          }
        ]
      },
      {
        "day": 13,
        "visits": [
          {
            "time": "08:00",
            "settled": "morvein_prep_mv215_05",
            "bondBP": 10000,
            "start": "morvein_mv215_01"
          },
          {
            "time": "16:00",
            "settled": "morvein_mv215_01",
            "bondBP": 10000,
            "start": "morvein_mv215_02"
          }
        ]
      },
      {
        "day": 14,
        "visits": [
          {
            "time": "08:00",
            "settled": "morvein_mv215_02",
            "bondBP": 10000,
            "start": "morvein_safe_corridor_open"
          },
          {
            "time": "16:00",
            "settled": "morvein_safe_corridor_open",
            "bondBP": 10000,
            "start": null
          }
        ]
      }
    ],
    "expectedBondAfterEachChapter": [
      {
        "id": "MV211",
        "bp": 1750
      },
      {
        "id": "MV212",
        "bp": 2750
      },
      {
        "id": "MV213",
        "bp": 5750
      },
      {
        "id": "MV214",
        "bp": 6750
      },
      {
        "id": "MV215",
        "bp": 10000
      }
    ]
  }
};
