export const karbDesign={
  "schemaVersion": 1,
  "species": "iron-scarab",
  "nameRu": "Карб",
  "nameEn": "Karb",
  "rarity": "rare",
  "role": "tank",
  "elementRu": "Металл",
  "elementEn": "Metal",
  "worldRu": "Шестерённые дюны",
  "worldEn": "Gearwaste",
  "contentStatus": "karb_local_candidate",
  "source": "Canonical world brief for iron-scarab; modern campaign architecture of Luma",
  "biography": [
    "Карб — разумный скарабей-инженер Шестерённых дюн. Он изучает древние волшебные механизмы и хочет восстановить защитные поля так, чтобы они служили людям, не причиняя вреда общинам.",
    "Karb is a sapient scarabfolk engineer of Gearwaste. He studies ancient magical mechanisms and wants to restore protective fields so they serve their people without harming communities."
  ],
  "worldDescription": [
    "Шестерённые дюны — мир песчаных полей древних машин, заводских руин и поселений мастеров. Волшебные узлы старой общественной защиты разобщены, и местные общины больше не могут полагаться на защитные поля.",
    "Gearwaste is a world of sandy fields of ancient machines, ruined factories and artisan settlements. The magical nodes of the old communal protection have been disconnected, and local communities can no longer rely on the protective fields."
  ],
  "lifeGoal": [
    "Восстановить Центральный защитный привод, чтобы механизм защищал общины, а не вредил им.",
    "Restore the Central protective drive so it protects communities rather than harming them."
  ],
  "finalKind": "karb_central_drive_open",
  "finalTitle": [
    "Центральный привод",
    "Central Drive"
  ],
  "finalResult": [
    "Центральный привод открыт. Волшебные защитные поля снова охватывают общины Шестерённых дюн, а записи о безопасном восстановлении доступны будущим мастерам. Привод служит только общественной защите.",
    "The Central Drive is open. Magical protective fields cover the communities of Gearwaste again, and records of safe restoration are available to future artisans. The drive serves communal protection alone."
  ],
  "epilogue": [
    "Карб много лет поддерживал общественную защиту и обучал молодых мастеров. Когда его жизнь естественно завершилась, хранитель сохранил его душу за Завесой. Восстановленная сеть защитных полей осталась с его народом.",
    "Karb maintained communal protection for many years and taught young artisans. When his natural life ended, the guardian preserved his soul beyond the Veil. The restored network of protective fields remained with his people."
  ],
  "stops": [
    {
      "id": "scrapwright-yard",
      "ru": "Двор механиков",
      "en": "Scrapwright Yard",
      "req": 0,
      "desc": [
        "Дом Карба и мастерские, где мастера берегут память о древних механизмах.",
        "Karb’s home and workshops where artisans preserve the knowledge of ancient machinery."
      ]
    },
    {
      "id": "iron-dune",
      "ru": "Железная дюна",
      "en": "Iron Dune",
      "req": 1000,
      "desc": [
        "Песчаный склон, на котором сохранились детали древнего защитного привода.",
        "A sandy slope where components of the ancient protective drive have survived."
      ]
    },
    {
      "id": "gear-vault",
      "ru": "Хранилище деталей",
      "en": "Gear Vault",
      "req": 2000,
      "desc": [
        "Защищённые залы с исправными шестернями и волшебными механическими узлами.",
        "Protected halls holding sound gears and magical mechanical components."
      ]
    },
    {
      "id": "shield-relay",
      "ru": "Защитный ретранслятор",
      "en": "Shield Relay",
      "req": 5000,
      "desc": [
        "Древний узел, передающий волшебные защитные поля поселениям.",
        "An ancient node connecting settlements to magical protective fields."
      ]
    },
    {
      "id": "test-gallery",
      "ru": "Испытательная галерея",
      "en": "Test Gallery",
      "req": 6000,
      "desc": [
        "Закрытая галерея для безопасной проверки волшебной защиты на условных моделях.",
        "An enclosed gallery for safely testing magical protection on simulated models."
      ]
    },
    {
      "id": "central-drive",
      "ru": "Центральный привод",
      "en": "Central Drive",
      "req": 10000,
      "desc": [
        "Общественный центр защитных полей, где сходятся восстановленные узлы.",
        "A communal centre of protective fields where restored nodes converge."
      ]
    }
  ],
  "chapters": [
    {
      "id": "KB171",
      "requiredSyncBP": 1000,
      "ru": "Следы древнего привода",
      "en": "Traces of the Ancient Drive",
      "shardReward": 0,
      "work": [
        {
          "kind": "karb_prep_kb171_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Изучить записи мастеров",
            "",
            "Карб сопоставляет старые чертежи вымышленного привода с историей поселений.",
            "Записи мастеров изучены."
          ],
          "en": [
            "Study artisan records",
            "",
            "Karb compares old drawings of the fictional drive with the history of the settlements.",
            "Artisan records studied."
          ],
          "stop": "scrapwright-yard"
        },
        {
          "kind": "karb_prep_kb171_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить журнал находок",
            "",
            "Собирает отметки мест, где уцелели магические детали.",
            "Журнал находок готов."
          ],
          "en": [
            "Prepare a discovery log",
            "",
            "Gather markers of places where magical components have survived.",
            "Discovery log ready."
          ],
          "stop": "scrapwright-yard"
        }
      ],
      "tasks": [
        {
          "kind": "karb_kb171_recover",
          "flag": "karb_kb171_recover_done",
          "value": 3,
          "hours": 3,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Найти три детали привода",
            "",
            "Карб находит три уцелевшие волшебные детали среди древних механизмов.",
            "Три детали найдены."
          ],
          "en": [
            "Find three drive components",
            "",
            "Karb finds three surviving magical components among ancient machinery.",
            "Three components found."
          ],
          "stop": "iron-dune"
        },
        {
          "kind": "karb_kb171_sort",
          "flag": "karb_kb171_sort_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Отобрать исправные детали",
            "",
            "Сравнивает волшебные знаки на деталях и отделяет повреждённые экземпляры.",
            "Исправные детали отобраны."
          ],
          "en": [
            "Select sound components",
            "",
            "Compare magical marks on the components and separate damaged pieces.",
            "Sound components selected."
          ],
          "stop": "iron-dune"
        },
        {
          "kind": "karb_kb171_chart",
          "flag": "karb_kb171_chart_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Наметить путь к хранилищу",
            "",
            "Отмечает на карте проход между дюной и Хранилищем деталей.",
            "Путь к хранилищу намечен."
          ],
          "en": [
            "Chart the vault route",
            "",
            "Mark the route between the dune and the Gear Vault on the map.",
            "Vault route charted."
          ],
          "stop": "iron-dune"
        }
      ]
    },
    {
      "id": "KB172",
      "requiredSyncBP": 2000,
      "ru": "Исправные детали",
      "en": "Sound Components",
      "shardReward": 0,
      "work": [
        {
          "kind": "karb_prep_kb172_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Сверить перечень деталей",
            "",
            "Сравнивает записи о находках с описью защищённого хранилища.",
            "Перечень деталей готов."
          ],
          "en": [
            "Compare component inventories",
            "",
            "Compare discovery records with the protected vault inventory.",
            "Component inventory ready."
          ],
          "stop": "iron-dune"
        }
      ],
      "tasks": [
        {
          "kind": "karb_kb172_inventory",
          "flag": "karb_kb172_inventory_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить запас шестерён",
            "",
            "Карб проверяет записи и уцелевшие магические шестерни хранилища.",
            "Запас шестерён проверен."
          ],
          "en": [
            "Inspect the gear reserve",
            "",
            "Karb checks records and surviving magical gears in the vault.",
            "Gear reserve inspected."
          ],
          "stop": "gear-vault"
        },
        {
          "kind": "karb_kb172_restore",
          "flag": "karb_kb172_restore_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Восстановить узловую деталь",
            "",
            "Возвращает волшебное сияние узловой детали, которая связывает защитные поля.",
            "Узловая деталь восстановлена."
          ],
          "en": [
            "Restore the junction component",
            "",
            "Restore the magical glow of the junction component that connects protective fields.",
            "Junction component restored."
          ],
          "stop": "gear-vault"
        },
        {
          "kind": "karb_kb172_reserve",
          "flag": "karb_kb172_reserve_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Сохранить общий запас",
            "",
            "Готовит защищённое место для исправных деталей, нужных будущим мастерам.",
            "Общий запас сохранён."
          ],
          "en": [
            "Preserve the common reserve",
            "",
            "Prepare a sheltered place for sound components needed by future artisans.",
            "Common reserve preserved."
          ],
          "stop": "gear-vault"
        }
      ]
    },
    {
      "id": "KB173",
      "requiredSyncBP": 5000,
      "ru": "Возвращение защитного поля",
      "en": "Return of the Protective Field",
      "shardReward": 0,
      "work": [
        {
          "kind": "karb_prep_kb173_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Нанести узлы защиты на карту",
            "",
            "Карб отмечает поселения и погасшие волшебные поля на общей карте.",
            "Узлы защиты отмечены."
          ],
          "en": [
            "Map protective nodes",
            "",
            "Karb marks settlements and faded magical fields on a shared map.",
            "Protective nodes marked."
          ],
          "stop": "gear-vault"
        },
        {
          "kind": "karb_prep_kb173_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Собрать журналы полей",
            "",
            "Изучает записи мастеров о работе старых защитных полей.",
            "Журналы полей собраны."
          ],
          "en": [
            "Collect field records",
            "",
            "Study artisan records of the old protective fields.",
            "Field records collected."
          ],
          "stop": "gear-vault"
        },
        {
          "kind": "karb_prep_kb173_03",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить макеты узлов",
            "",
            "Готовит условные модели для проверки совместимости волшебных деталей.",
            "Макеты узлов готовы."
          ],
          "en": [
            "Prepare node models",
            "",
            "Prepare simulated models to check compatibility of magical components.",
            "Node models ready."
          ],
          "stop": "gear-vault"
        }
      ],
      "tasks": [
        {
          "kind": "karb_kb173_relay",
          "flag": "karb_kb173_relay_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Восстановить ретранслятор",
            "",
            "Карб возвращает волшебное сияние защитному узлу.",
            "Ретранслятор восстановлен."
          ],
          "en": [
            "Restore the Shield Relay",
            "",
            "Karb restores the magical glow of the protective node.",
            "Shield Relay restored."
          ],
          "stop": "shield-relay"
        },
        {
          "kind": "karb_kb173_link",
          "flag": "karb_kb173_link_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Связать защитные поля",
            "",
            "Объединяет волшебные поля ближайших поселений в общую сеть.",
            "Поля поселений связаны."
          ],
          "en": [
            "Connect the protective fields",
            "",
            "Link the magical fields of nearby settlements into a shared network.",
            "Settlement fields connected."
          ],
          "stop": "shield-relay"
        },
        {
          "kind": "karb_kb173_verify",
          "flag": "karb_kb173_verify_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить защитный ретранслятор",
            "",
            "Подтверждает на общей карте, что волшебная защита снова достигает отмеченных поселений.",
            "Ретранслятор проверен."
          ],
          "en": [
            "Verify the Shield Relay",
            "",
            "Confirm on the shared map that magical protection reaches the marked settlements again.",
            "Shield Relay verified."
          ],
          "stop": "shield-relay"
        }
      ]
    },
    {
      "id": "KB174",
      "requiredSyncBP": 6000,
      "ru": "Защита без вреда",
      "en": "Protection Without Harm",
      "shardReward": 0,
      "work": [
        {
          "kind": "karb_prep_kb174_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Составить перечень проверок",
            "",
            "Отмечает, каким поселениям необходима защита и какие вымышленные сценарии нужно проверить.",
            "Перечень проверок готов."
          ],
          "en": [
            "Prepare a trial checklist",
            "",
            "Mark which settlements need protection and which fictional scenarios must be checked.",
            "Trial checklist ready."
          ],
          "stop": "shield-relay"
        }
      ],
      "tasks": [
        {
          "kind": "karb_kb174_models",
          "flag": "karb_kb174_models_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Изучить испытательные модели",
            "",
            "Сопоставляет условные состояния волшебного поля в испытательной галерее.",
            "Испытательные модели изучены."
          ],
          "en": [
            "Study the test models",
            "",
            "Compare simulated states of the magical field in the test gallery.",
            "Test models studied."
          ],
          "stop": "test-gallery"
        },
        {
          "kind": "karb_kb174_trial",
          "flag": "karb_kb174_trial_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить защиту на макетах",
            "",
            "Карб испытывает вымышленную защиту на условных моделях вдали от жителей.",
            "Волшебная защита прошла проверку."
          ],
          "en": [
            "Test protection on models",
            "",
            "Karb tests the fictional protection on simulated models away from inhabitants.",
            "Magical protection passed the trial."
          ],
          "stop": "test-gallery"
        },
        {
          "kind": "karb_kb174_confirm",
          "flag": "karb_kb174_confirm_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Подтвердить безопасную защиту",
            "",
            "Сверяет журналы испытаний и карты полей, чтобы новые узлы служили общинам без вреда.",
            "Готовность защитной сети подтверждена."
          ],
          "en": [
            "Confirm safe protection",
            "",
            "Compare trial records and field maps so the new nodes serve communities without harm.",
            "Protective network readiness confirmed."
          ],
          "stop": "test-gallery"
        }
      ]
    },
    {
      "id": "KB175",
      "requiredSyncBP": 10000,
      "ru": "Общий защитный привод",
      "en": "A Protective Drive for Everyone",
      "shardReward": 0,
      "work": [
        {
          "kind": "karb_prep_kb175_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Объединить карты защитных полей",
            "",
            "Соединяет записи о деталях, ретрансляторе и испытательной галерее.",
            "Общая карта защиты готова."
          ],
          "en": [
            "Combine protective field maps",
            "",
            "Combine records of components, the relay and the test gallery.",
            "Shared protective map ready."
          ],
          "stop": "test-gallery"
        },
        {
          "kind": "karb_prep_kb175_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Проверить записи поселений",
            "",
            "Собирает сведения о поселениях, которым ещё требуется защитное поле.",
            "Записи поселений проверены."
          ],
          "en": [
            "Review settlement records",
            "",
            "Gather information on settlements that still need a protective field.",
            "Settlement records reviewed."
          ],
          "stop": "test-gallery"
        },
        {
          "kind": "karb_prep_kb175_03",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить знак общего привода",
            "",
            "Создаёт волшебный знак единства мастеров и жителей.",
            "Знак общего привода готов."
          ],
          "en": [
            "Prepare the shared drive emblem",
            "",
            "Create a magical emblem of unity between artisans and inhabitants.",
            "Shared drive emblem ready."
          ],
          "stop": "test-gallery"
        },
        {
          "kind": "karb_prep_kb175_04",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Сохранить журналы ремонта",
            "",
            "Собирает записи о восстановленных магических узлах для будущих мастеров.",
            "Журналы ремонта сохранены."
          ],
          "en": [
            "Preserve restoration logs",
            "",
            "Gather records of restored magical nodes for future artisans.",
            "Restoration logs preserved."
          ],
          "stop": "test-gallery"
        },
        {
          "kind": "karb_prep_kb175_05",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить общественный зал",
            "",
            "Готовит место, где жители смогут изучать общую карту защитных полей.",
            "Общественный зал готов."
          ],
          "en": [
            "Prepare the communal hall",
            "",
            "Prepare a place where inhabitants can study the shared map of protective fields.",
            "Communal hall ready."
          ],
          "stop": "test-gallery"
        }
      ],
      "tasks": [
        {
          "kind": "karb_kb175_unite",
          "flag": "karb_kb175_unite_done",
          "value": true,
          "hours": 6,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Объединить защитные узлы",
            "",
            "Карб соединяет волшебные поля всех восстановленных узлов с Центральным приводом.",
            "Защитные узлы объединены."
          ],
          "en": [
            "Unite the protective nodes",
            "",
            "Karb connects the magical fields of all restored nodes to the Central Drive.",
            "Protective nodes united."
          ],
          "stop": "central-drive"
        },
        {
          "kind": "karb_kb175_verify",
          "flag": "karb_kb175_verify_done",
          "value": true,
          "hours": 8,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Проверить Центральный привод",
            "",
            "Подтверждает, что карта, журналы и волшебные поля охватывают все поселения.",
            "Центральный привод проверен."
          ],
          "en": [
            "Verify the Central Drive",
            "",
            "Confirm that the map, records and magical fields cover every settlement.",
            "Central Drive verified."
          ],
          "stop": "central-drive"
        },
        {
          "kind": "karb_central_drive_open",
          "flag": "karb_central_drive_open_done",
          "value": true,
          "hours": 3,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Открыть Центральный привод",
            "",
            "Карб открывает общественный зал и передаёт общинам знание о восстановленной защите.",
            "Центральный привод открыт. Защита служит всем общинам."
          ],
          "en": [
            "Open the Central Drive",
            "",
            "Karb opens the communal hall and shares knowledge of the restored protection with the communities.",
            "Central Drive is open. Protection serves every community."
          ],
          "stop": "central-drive"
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
    "fictional magical protection, not real-world engineering instructions"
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
            "start": "karb_prep_kb171_01"
          },
          {
            "time": "16:00",
            "settled": "karb_prep_kb171_01",
            "bondBP": 800,
            "start": "karb_prep_kb171_02"
          }
        ]
      },
      {
        "day": 2,
        "visits": [
          {
            "time": "08:00",
            "settled": "karb_prep_kb171_02",
            "bondBP": 1000,
            "start": "karb_kb171_recover"
          },
          {
            "time": "16:00",
            "settled": "karb_kb171_recover",
            "bondBP": 1250,
            "start": "karb_kb171_sort"
          }
        ]
      },
      {
        "day": 3,
        "visits": [
          {
            "time": "08:00",
            "settled": "karb_kb171_sort",
            "bondBP": 1500,
            "start": "karb_kb171_chart"
          },
          {
            "time": "16:00",
            "settled": "karb_kb171_chart",
            "bondBP": 1750,
            "start": "karb_prep_kb172_01"
          }
        ]
      },
      {
        "day": 4,
        "visits": [
          {
            "time": "08:00",
            "settled": "karb_prep_kb172_01",
            "bondBP": 2000,
            "start": "karb_kb172_inventory"
          },
          {
            "time": "16:00",
            "settled": "karb_kb172_inventory",
            "bondBP": 2250,
            "start": "karb_kb172_restore"
          }
        ]
      },
      {
        "day": 5,
        "visits": [
          {
            "time": "08:00",
            "settled": "karb_kb172_restore",
            "bondBP": 2500,
            "start": "karb_kb172_reserve"
          },
          {
            "time": "16:00",
            "settled": "karb_kb172_reserve",
            "bondBP": 2750,
            "start": "karb_prep_kb173_01"
          }
        ]
      },
      {
        "day": 6,
        "visits": [
          {
            "time": "08:00",
            "settled": "karb_prep_kb173_01",
            "bondBP": 3550,
            "start": "karb_prep_kb173_02"
          },
          {
            "time": "16:00",
            "settled": "karb_prep_kb173_02",
            "bondBP": 4350,
            "start": "karb_prep_kb173_03"
          }
        ]
      },
      {
        "day": 7,
        "visits": [
          {
            "time": "08:00",
            "settled": "karb_prep_kb173_03",
            "bondBP": 5000,
            "start": "karb_kb173_relay"
          },
          {
            "time": "16:00",
            "settled": "karb_kb173_relay",
            "bondBP": 5250,
            "start": "karb_kb173_link"
          }
        ]
      },
      {
        "day": 8,
        "visits": [
          {
            "time": "08:00",
            "settled": "karb_kb173_link",
            "bondBP": 5500,
            "start": "karb_kb173_verify"
          },
          {
            "time": "16:00",
            "settled": "karb_kb173_verify",
            "bondBP": 5750,
            "start": "karb_prep_kb174_01"
          }
        ]
      },
      {
        "day": 9,
        "visits": [
          {
            "time": "08:00",
            "settled": "karb_prep_kb174_01",
            "bondBP": 6000,
            "start": "karb_kb174_models"
          },
          {
            "time": "16:00",
            "settled": "karb_kb174_models",
            "bondBP": 6250,
            "start": "karb_kb174_trial"
          }
        ]
      },
      {
        "day": 10,
        "visits": [
          {
            "time": "08:00",
            "settled": "karb_kb174_trial",
            "bondBP": 6500,
            "start": "karb_kb174_confirm"
          },
          {
            "time": "16:00",
            "settled": "karb_kb174_confirm",
            "bondBP": 6750,
            "start": "karb_prep_kb175_01"
          }
        ]
      },
      {
        "day": 11,
        "visits": [
          {
            "time": "08:00",
            "settled": "karb_prep_kb175_01",
            "bondBP": 7550,
            "start": "karb_prep_kb175_02"
          },
          {
            "time": "16:00",
            "settled": "karb_prep_kb175_02",
            "bondBP": 8350,
            "start": "karb_prep_kb175_03"
          }
        ]
      },
      {
        "day": 12,
        "visits": [
          {
            "time": "08:00",
            "settled": "karb_prep_kb175_03",
            "bondBP": 9150,
            "start": "karb_prep_kb175_04"
          },
          {
            "time": "16:00",
            "settled": "karb_prep_kb175_04",
            "bondBP": 9950,
            "start": "karb_prep_kb175_05"
          }
        ]
      },
      {
        "day": 13,
        "visits": [
          {
            "time": "08:00",
            "settled": "karb_prep_kb175_05",
            "bondBP": 10000,
            "start": "karb_kb175_unite"
          },
          {
            "time": "16:00",
            "settled": "karb_kb175_unite",
            "bondBP": 10000,
            "start": "karb_kb175_verify"
          }
        ]
      },
      {
        "day": 14,
        "visits": [
          {
            "time": "08:00",
            "settled": "karb_kb175_verify",
            "bondBP": 10000,
            "start": "karb_central_drive_open"
          },
          {
            "time": "16:00",
            "settled": "karb_central_drive_open",
            "bondBP": 10000,
            "start": null
          }
        ]
      }
    ],
    "expectedBondAfterEachChapter": [
      {
        "id": "KB171",
        "bp": 1750
      },
      {
        "id": "KB172",
        "bp": 2750
      },
      {
        "id": "KB173",
        "bp": 5750
      },
      {
        "id": "KB174",
        "bp": 6750
      },
      {
        "id": "KB175",
        "bp": 10000
      }
    ]
  }
};
