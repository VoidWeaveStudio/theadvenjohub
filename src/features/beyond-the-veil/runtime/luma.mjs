export const lumaDesign={
  "schemaVersion": 1,
  "species": "crystal-fox",
  "nameRu": "Люма",
  "nameEn": "Luma",
  "rarity": "rare",
  "role": "ranged",
  "elementRu": "Свет",
  "elementEn": "Light",
  "worldRu": "Призмаэль",
  "worldEn": "Prismveil",
  "contentStatus": "r24_local_candidate",
  "source": "Canonical worldBriefs.crystal-fox, R23 pacing",
  "biography": [
    "Люма — разумная исследовательница кристального лисьего народа. Она изучает исчезнувшие цвета Призмаэля и хочет вернуть световые пути, от которых зависят поселения.",
    "Luma is a sapient researcher of the crystal foxfolk. She studies Prismveil’s vanished colours and seeks to restore the light routes on which settlements depend."
  ],
  "worldDescription": [
    "Призмаэль — мир сияющих кристальных каньонов, прозрачных мостов и городов, связанных волшебным преломлением света. Часть спектра исчезла, и многие маршруты погасли.",
    "Prismveil is a world of luminous crystal canyons, transparent bridges and cities linked by magical refraction. Part of the spectrum has vanished, and many routes have gone dark."
  ],
  "lifeGoal": [
    "Восстановить утраченный спектр и световые пути, вновь связывающие поселения Призмаэля.",
    "Recover the lost spectrum and restore the light routes linking the settlements of Prismveil."
  ],
  "finalKind": "luma_grand_prism_open",
  "finalTitle": [
    "Великая призма",
    "Grand Prism"
  ],
  "finalResult": [
    "Великая призма восстановлена. Утраченные цвета вновь сияют, а световые пути связывают поселения Призмаэля.",
    "The Grand Prism is restored. The lost colours shine again, and illuminated routes connect the settlements of Prismveil."
  ],
  "epilogue": [
    "Люма продолжала изучать свет и передавала знания молодым исследователям. Когда её естественная жизнь завершилась, хранитель сохранил её душу за Завесой. Восстановленный спектр остался с её народом.",
    "Luma continued to study light and shared her knowledge with young researchers. When her natural life ended, the guardian preserved her soul beyond the Veil. The restored spectrum remained with her people."
  ],
  "stops": [
    {
      "id": "crystal-observatory",
      "ru": "Кристальная обсерватория",
      "en": "Crystal Observatory",
      "req": 0,
      "desc": [
        "Дом Люмы и архив наблюдений за светом.",
        "Luma’s home and archive of light observations."
      ]
    },
    {
      "id": "spectrum-canyon",
      "ru": "Каньон спектра",
      "en": "Spectrum Canyon",
      "req": 1000,
      "desc": [
        "Каньон, где исчезнувшие цвета оставили тёмные полосы на кристаллах.",
        "A canyon where the vanished colours left dark bands on the crystals."
      ]
    },
    {
      "id": "prism-vault",
      "ru": "Хранилище призм",
      "en": "Prism Vault",
      "req": 2000,
      "desc": [
        "Защищённые залы с уцелевшими волшебными призмами.",
        "Protected halls holding surviving magical prisms."
      ]
    },
    {
      "id": "light-junction",
      "ru": "Световой узел",
      "en": "Light Junction",
      "req": 5000,
      "desc": [
        "Перекрёсток волшебных лучей, соединяющий города.",
        "A crossroads of magical rays connecting cities."
      ]
    },
    {
      "id": "spectrum-bridge",
      "ru": "Мост спектра",
      "en": "Spectrum Bridge",
      "req": 6000,
      "desc": [
        "Прозрачный мост, освещённый восстановленными цветами.",
        "A transparent bridge illuminated by recovered colours."
      ]
    },
    {
      "id": "grand-prism",
      "ru": "Великая призма",
      "en": "Grand Prism",
      "req": 10000,
      "desc": [
        "Общая обсерватория, где все цвета и световые пути соединяются.",
        "A communal observatory where all colours and light routes converge."
      ]
    }
  ],
  "chapters": [
    {
      "id": "L151",
      "requiredSyncBP": 1000,
      "ru": "След исчезнувшего цвета",
      "en": "Trace of the Lost Colour",
      "shardReward": 0,
      "work": [
        {
          "kind": "luma_prep_l151_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Изучить архив спектра",
            "",
            "Сравни старые записи о цветах Призмаэля с нынешними наблюдениями.",
            "Архив спектра изучен."
          ],
          "en": [
            "Study the spectrum archive",
            "",
            "Compare old records of Prismveil’s colours with current observations.",
            "Spectrum archive studied."
          ],
          "stop": "crystal-observatory"
        },
        {
          "kind": "luma_prep_l151_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить кристальные метки",
            "",
            "Люма выбирает волшебные метки для наблюдений в каньоне.",
            "Кристальные метки готовы."
          ],
          "en": [
            "Prepare crystal markers",
            "",
            "Luma selects magical markers for canyon observations.",
            "Crystal markers ready."
          ],
          "stop": "crystal-observatory"
        }
      ],
      "tasks": [
        {
          "kind": "luma_l151_01",
          "flag": "luma_l151_01_done",
          "value": 3,
          "hours": 3,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Измерить три световые полосы",
            "",
            "Отметь три полосы света, сохранившиеся в каньоне.",
            "Три полосы отмечены."
          ],
          "en": [
            "Measure three light bands",
            "",
            "Record three bands of light surviving in the canyon.",
            "Three light bands recorded."
          ],
          "stop": "spectrum-canyon"
        },
        {
          "kind": "luma_l151_02",
          "flag": "luma_l151_02_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Сопоставить преломление",
            "",
            "Сравни цветовые отражения на разных кристальных участках.",
            "Отражения сопоставлены."
          ],
          "en": [
            "Compare refraction",
            "",
            "Compare colour reflections on different crystal surfaces.",
            "Reflections compared."
          ],
          "stop": "spectrum-canyon"
        },
        {
          "kind": "luma_l151_03",
          "flag": "luma_l151_03_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Найти путь к хранилищу",
            "",
            "Люма отмечает световые ориентиры к Хранилищу призм.",
            "Путь к хранилищу отмечен."
          ],
          "en": [
            "Locate the vault route",
            "",
            "Luma marks illuminated landmarks leading to the Prism Vault.",
            "Vault route charted."
          ],
          "stop": "spectrum-canyon"
        }
      ]
    },
    {
      "id": "L152",
      "requiredSyncBP": 2000,
      "ru": "Уцелевшие призмы",
      "en": "Surviving Prisms",
      "shardReward": 0,
      "work": [
        {
          "kind": "luma_prep_l152_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Изучить старую опись призм",
            "",
            "Сопоставь архивные отметки с местами уцелевших призм.",
            "Опись призм готова."
          ],
          "en": [
            "Study the old prism inventory",
            "",
            "Compare archived entries with surviving prism locations.",
            "Prism inventory ready."
          ],
          "stop": "spectrum-canyon"
        }
      ],
      "tasks": [
        {
          "kind": "luma_l152_01",
          "flag": "luma_l152_01_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Найти три уцелевшие призмы",
            "",
            "Люма находит три волшебные призмы в защищённых залах.",
            "Три призмы найдены."
          ],
          "en": [
            "Find three surviving prisms",
            "",
            "Luma locates three magical prisms in the sheltered halls.",
            "Three surviving prisms located."
          ],
          "stop": "prism-vault"
        },
        {
          "kind": "luma_l152_02",
          "flag": "luma_l152_02_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Различить сохранившиеся цвета",
            "",
            "Сравни мягкое сияние каждой призмы и запиши сохранившиеся оттенки.",
            "Оттенки записаны."
          ],
          "en": [
            "Identify surviving colours",
            "",
            "Compare each prism’s gentle radiance and record the surviving hues.",
            "Surviving hues recorded."
          ],
          "stop": "prism-vault"
        },
        {
          "kind": "luma_l152_03",
          "flag": "luma_l152_03_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Сохранить резерв призм",
            "",
            "Подготовь защищённое место для уцелевших волшебных призм.",
            "Резерв призм сохранён."
          ],
          "en": [
            "Preserve a prism reserve",
            "",
            "Prepare a sheltered location for the surviving magical prisms.",
            "Prism reserve preserved."
          ],
          "stop": "prism-vault"
        }
      ]
    },
    {
      "id": "L153",
      "requiredSyncBP": 5000,
      "ru": "Возвращение светового узла",
      "en": "Return of the Light Junction",
      "shardReward": 0,
      "work": [
        {
          "kind": "luma_prep_l153_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Разведать световые коридоры",
            "",
            "Отметь погасшие связи на подходе к световому узлу.",
            "Световые коридоры нанесены на карту."
          ],
          "en": [
            "Survey light corridors",
            "",
            "Mark darkened connections on the approach to the Light Junction.",
            "Light corridors charted."
          ],
          "stop": "prism-vault"
        },
        {
          "kind": "luma_prep_l153_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Собрать схемы отражений",
            "",
            "Найди старые записи о связи лучей между городами.",
            "Схемы отражений собраны."
          ],
          "en": [
            "Collect reflection charts",
            "",
            "Find old records of ray connections between cities.",
            "Reflection charts collected."
          ],
          "stop": "prism-vault"
        },
        {
          "kind": "luma_prep_l153_03",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить волшебные отражатели",
            "",
            "Подготовь уцелевшие кристаллы для восстановления световой сети.",
            "Отражатели готовы."
          ],
          "en": [
            "Prepare magical reflectors",
            "",
            "Prepare surviving crystals to restore the light network.",
            "Magical reflectors ready."
          ],
          "stop": "prism-vault"
        }
      ],
      "tasks": [
        {
          "kind": "luma_l153_01",
          "flag": "luma_l153_01_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Восстановить центральный луч",
            "",
            "Люма возвращает волшебное сияние главному кристаллу узла.",
            "Центральный луч восстановлен."
          ],
          "en": [
            "Restore the central ray",
            "",
            "Luma restores magical radiance to the junction’s central crystal.",
            "Central ray restored."
          ],
          "stop": "light-junction"
        },
        {
          "kind": "luma_l153_02",
          "flag": "luma_l153_02_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Соединить боковые лучи",
            "",
            "Свяжи сияние центрального кристалла с соседними световыми путями.",
            "Боковые лучи соединены."
          ],
          "en": [
            "Connect the side rays",
            "",
            "Connect the central crystal’s radiance to neighbouring light routes.",
            "Side rays connected."
          ],
          "stop": "light-junction"
        },
        {
          "kind": "luma_l153_03",
          "flag": "luma_l153_03_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить световой узел",
            "",
            "Убедись, что сияние вновь достигает всех отмеченных городов.",
            "Световой узел проверен."
          ],
          "en": [
            "Verify the Light Junction",
            "",
            "Confirm that radiance reaches all marked cities again.",
            "Light Junction verified."
          ],
          "stop": "light-junction"
        }
      ]
    },
    {
      "id": "L154",
      "requiredSyncBP": 6000,
      "ru": "Мост возвращённых цветов",
      "en": "Bridge of Recovered Colours",
      "shardReward": 0,
      "work": [
        {
          "kind": "luma_prep_l154_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Осмотреть прозрачные пролёты",
            "",
            "Отметь участки моста, где ещё не вернулось сияние.",
            "Пролёты обследованы."
          ],
          "en": [
            "Inspect transparent spans",
            "",
            "Mark bridge sections where radiance has not yet returned.",
            "Transparent spans inspected."
          ],
          "stop": "light-junction"
        }
      ],
      "tasks": [
        {
          "kind": "luma_l154_01",
          "flag": "luma_l154_01_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Вернуть цвет мосту",
            "",
            "Люма восстанавливает волшебные цветовые полосы прозрачного моста.",
            "Мост вновь сияет."
          ],
          "en": [
            "Return colour to the bridge",
            "",
            "Luma restores the magical colour bands of the transparent bridge.",
            "Bridge illuminated again."
          ],
          "stop": "spectrum-bridge"
        },
        {
          "kind": "luma_l154_02",
          "flag": "luma_l154_02_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Отметить освещённые маршруты",
            "",
            "Свяжи ориентиры моста с безопасными городскими путями.",
            "Освещённые маршруты отмечены."
          ],
          "en": [
            "Mark illuminated routes",
            "",
            "Connect bridge landmarks to safe city routes.",
            "Illuminated routes marked."
          ],
          "stop": "spectrum-bridge"
        },
        {
          "kind": "luma_l154_03",
          "flag": "luma_l154_03_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить связь поселений",
            "",
            "Подтверди, что восстановленный мост связывает прежние изолированные районы.",
            "Связь поселений подтверждена."
          ],
          "en": [
            "Verify settlement links",
            "",
            "Confirm that the restored bridge reconnects previously isolated districts.",
            "Settlement links verified."
          ],
          "stop": "spectrum-bridge"
        }
      ]
    },
    {
      "id": "L155",
      "requiredSyncBP": 10000,
      "ru": "Великая призма",
      "en": "Grand Prism",
      "shardReward": 0,
      "work": [
        {
          "kind": "luma_prep_l155_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Собрать карты спектра",
            "",
            "Объедини записи об уцелевших и восстановленных цветах.",
            "Общая карта спектра готова."
          ],
          "en": [
            "Collect spectrum charts",
            "",
            "Combine records of surviving and recovered colours.",
            "Shared spectrum chart ready."
          ],
          "stop": "spectrum-bridge"
        },
        {
          "kind": "luma_prep_l155_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Проверить дальние города",
            "",
            "Проверь состояние световых путей в дальних городах.",
            "Дальние города проверены."
          ],
          "en": [
            "Check distant cities",
            "",
            "Check the condition of light routes in distant cities.",
            "Distant cities checked."
          ],
          "stop": "spectrum-bridge"
        },
        {
          "kind": "luma_prep_l155_03",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить знак Великой призмы",
            "",
            "Создай символ общего труда исследователей и жителей.",
            "Знак Великой призмы готов."
          ],
          "en": [
            "Prepare the Grand Prism emblem",
            "",
            "Prepare a symbol of the researchers’ and inhabitants’ shared work.",
            "Grand Prism emblem ready."
          ],
          "stop": "spectrum-bridge"
        },
        {
          "kind": "luma_prep_l155_04",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Сохранить журналы исследований",
            "",
            "Собери записи о преломлении, призмах и световых узлах для будущих исследователей.",
            "Журналы исследований сохранены."
          ],
          "en": [
            "Preserve research journals",
            "",
            "Gather refraction, prism and light-node records for future researchers.",
            "Research journals preserved."
          ],
          "stop": "spectrum-bridge"
        },
        {
          "kind": "luma_prep_l155_05",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить зал Великой призмы",
            "",
            "Подготовь общий зал к открытию для всех поселений.",
            "Зал Великой призмы готов."
          ],
          "en": [
            "Prepare the Grand Prism hall",
            "",
            "Prepare the communal hall to open to every settlement.",
            "Grand Prism hall ready."
          ],
          "stop": "spectrum-bridge"
        }
      ],
      "tasks": [
        {
          "kind": "luma_l155_01",
          "flag": "luma_l155_01_done",
          "value": true,
          "hours": 6,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Соединить цвета спектра",
            "",
            "Свяжи волшебное сияние всех восстановленных цветов в единой призме.",
            "Цвета спектра соединены."
          ],
          "en": [
            "Unite the spectrum colours",
            "",
            "Bring the magical radiance of all recovered colours together in one prism.",
            "Spectrum colours united."
          ],
          "stop": "grand-prism"
        },
        {
          "kind": "luma_l155_02",
          "flag": "luma_l155_02_done",
          "value": true,
          "hours": 8,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Проверить полное сияние",
            "",
            "Подтверди, что Великая призма освещает маршруты всех поселений.",
            "Полное сияние подтверждено."
          ],
          "en": [
            "Verify the complete radiance",
            "",
            "Confirm that the Grand Prism illuminates routes to all settlements.",
            "Complete radiance verified."
          ],
          "stop": "grand-prism"
        },
        {
          "kind": "luma_grand_prism_open",
          "flag": "luma_grand_prism_open_done",
          "value": true,
          "hours": 3,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Открыть Великую призму",
            "",
            "Люма открывает общий зал и исполняет цель своей жизни.",
            "Великая призма открыта."
          ],
          "en": [
            "Open the Grand Prism",
            "",
            "Luma opens the communal hall and fulfils her life goal.",
            "Grand Prism opened."
          ],
          "stop": "grand-prism"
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
    "fictional magical refraction"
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
            "start": "luma_prep_l151_01"
          },
          {
            "time": "16:00",
            "settled": "luma_prep_l151_01",
            "bondBP": 800,
            "start": "luma_prep_l151_02"
          }
        ]
      },
      {
        "day": 2,
        "visits": [
          {
            "time": "08:00",
            "settled": "luma_prep_l151_02",
            "bondBP": 1000,
            "start": "luma_l151_01"
          },
          {
            "time": "16:00",
            "settled": "luma_l151_01",
            "bondBP": 1250,
            "start": "luma_l151_02"
          }
        ]
      },
      {
        "day": 3,
        "visits": [
          {
            "time": "08:00",
            "settled": "luma_l151_02",
            "bondBP": 1500,
            "start": "luma_l151_03"
          },
          {
            "time": "16:00",
            "settled": "luma_l151_03",
            "bondBP": 1750,
            "start": "luma_prep_l152_01"
          }
        ]
      },
      {
        "day": 4,
        "visits": [
          {
            "time": "08:00",
            "settled": "luma_prep_l152_01",
            "bondBP": 2000,
            "start": "luma_l152_01"
          },
          {
            "time": "16:00",
            "settled": "luma_l152_01",
            "bondBP": 2250,
            "start": "luma_l152_02"
          }
        ]
      },
      {
        "day": 5,
        "visits": [
          {
            "time": "08:00",
            "settled": "luma_l152_02",
            "bondBP": 2500,
            "start": "luma_l152_03"
          },
          {
            "time": "16:00",
            "settled": "luma_l152_03",
            "bondBP": 2750,
            "start": "luma_prep_l153_01"
          }
        ]
      },
      {
        "day": 6,
        "visits": [
          {
            "time": "08:00",
            "settled": "luma_prep_l153_01",
            "bondBP": 3550,
            "start": "luma_prep_l153_02"
          },
          {
            "time": "16:00",
            "settled": "luma_prep_l153_02",
            "bondBP": 4350,
            "start": "luma_prep_l153_03"
          }
        ]
      },
      {
        "day": 7,
        "visits": [
          {
            "time": "08:00",
            "settled": "luma_prep_l153_03",
            "bondBP": 5000,
            "start": "luma_l153_01"
          },
          {
            "time": "16:00",
            "settled": "luma_l153_01",
            "bondBP": 5250,
            "start": "luma_l153_02"
          }
        ]
      },
      {
        "day": 8,
        "visits": [
          {
            "time": "08:00",
            "settled": "luma_l153_02",
            "bondBP": 5500,
            "start": "luma_l153_03"
          },
          {
            "time": "16:00",
            "settled": "luma_l153_03",
            "bondBP": 5750,
            "start": "luma_prep_l154_01"
          }
        ]
      },
      {
        "day": 9,
        "visits": [
          {
            "time": "08:00",
            "settled": "luma_prep_l154_01",
            "bondBP": 6000,
            "start": "luma_l154_01"
          },
          {
            "time": "16:00",
            "settled": "luma_l154_01",
            "bondBP": 6250,
            "start": "luma_l154_02"
          }
        ]
      },
      {
        "day": 10,
        "visits": [
          {
            "time": "08:00",
            "settled": "luma_l154_02",
            "bondBP": 6500,
            "start": "luma_l154_03"
          },
          {
            "time": "16:00",
            "settled": "luma_l154_03",
            "bondBP": 6750,
            "start": "luma_prep_l155_01"
          }
        ]
      },
      {
        "day": 11,
        "visits": [
          {
            "time": "08:00",
            "settled": "luma_prep_l155_01",
            "bondBP": 7550,
            "start": "luma_prep_l155_02"
          },
          {
            "time": "16:00",
            "settled": "luma_prep_l155_02",
            "bondBP": 8350,
            "start": "luma_prep_l155_03"
          }
        ]
      },
      {
        "day": 12,
        "visits": [
          {
            "time": "08:00",
            "settled": "luma_prep_l155_03",
            "bondBP": 9150,
            "start": "luma_prep_l155_04"
          },
          {
            "time": "16:00",
            "settled": "luma_prep_l155_04",
            "bondBP": 9950,
            "start": "luma_prep_l155_05"
          }
        ]
      },
      {
        "day": 13,
        "visits": [
          {
            "time": "08:00",
            "settled": "luma_prep_l155_05",
            "bondBP": 10000,
            "start": "luma_l155_01"
          },
          {
            "time": "16:00",
            "settled": "luma_l155_01",
            "bondBP": 10000,
            "start": "luma_l155_02"
          }
        ]
      },
      {
        "day": 14,
        "visits": [
          {
            "time": "08:00",
            "settled": "luma_l155_02",
            "bondBP": 10000,
            "start": "luma_grand_prism_open"
          },
          {
            "time": "16:00",
            "settled": "luma_grand_prism_open",
            "bondBP": 10000,
            "start": null
          }
        ]
      }
    ],
    "expectedBondAfterEachChapter": [
      {
        "id": "L151",
        "bp": 1750
      },
      {
        "id": "L152",
        "bp": 2750
      },
      {
        "id": "L153",
        "bp": 5750
      },
      {
        "id": "L154",
        "bp": 6750
      },
      {
        "id": "L155",
        "bp": 10000
      }
    ]
  }
};
