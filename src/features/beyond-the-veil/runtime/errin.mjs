export const errinDesign={
  "schemaVersion": 1,
  "species": "sky-ray",
  "nameRu": "Эррин",
  "nameEn": "Errin",
  "rarity": "common",
  "role": "support",
  "elementRu": "Воздух",
  "elementEn": "Air",
  "worldRu": "Лазурный простор",
  "worldEn": "Zephyrfields",
  "contentStatus": "errin_local_candidate",
  "source": "Canonical world brief for sky-ray; modern campaign architecture of Kald and Mirro",
  "biography": [
    "Эррин — разумный небесный скат и проводник Лазурного простора. Он читает рисунки воздушных течений над облаками. Эррин хочет, чтобы жители разбросанных парящих островов могли безопасно перевозить припасы, обмениваться сообщениями и навещать друг друга.",
    "Errin is a sapient sky rayfolk guide of Zephyrfields. He reads the patterns of air currents above the clouds. Errin wants the inhabitants of scattered floating islands to carry supplies, exchange messages and visit one another safely."
  ],
  "worldDescription": [
    "Лазурный простор — мир парящих островов, воздушных пристаней и древних волшебных арок над облаками. Переменчивые течения скрывают старые пути, а угасающие ветровые знаки мешают караванам добираться до отдалённых островов.",
    "Zephyrfields is a world of floating islands, aerial harbours and ancient magical arches above the clouds. Shifting currents hide old routes, while fading wind signs keep caravans from reaching remote islands."
  ],
  "lifeGoal": [
    "Создать надёжный и безопасный воздушный маршрут между разрозненными поселениями и оставить всем островам общую карту, сигналы и доступные причалы.",
    "Establish a reliable, safe aerial route between scattered settlements and leave every island a shared chart, signals and accessible moorings."
  ],
  "finalKind": "errin_skyway_commons_open",
  "finalTitle": [
    "Караванный путь",
    "Skyway Commons"
  ],
  "finalResult": [
    "Караванный путь открыт. Первый регулярный воздушный караван связал прежде разобщённые острова; припасы и сообщения снова доходят до жителей. Общая карта, волшебные сигналы и причалы доступны всем проводникам.",
    "Skyway Commons is open. The first regular sky caravan connected the formerly scattered islands; supplies and messages reach their inhabitants once more. Shared charts, magical signals and moorings are available to every guide."
  ],
  "epilogue": [
    "Эррин прожил долгую жизнь среди воздушных пристаней, обучая молодых проводников читать ветровые знаки и заботиться о путешественниках. Острова продолжали поддерживать общий путь и друг друга. Когда жизнь Эррина естественно завершилась, хранитель сохранил его душу за Завесой. Путь между островами остался людям.",
    "Errin lived a long life among the aerial harbours, teaching young guides to read wind signs and care for travellers. The islands continued to maintain their shared route and support one another. When Errin’s life naturally ended, the guardian preserved his soul beyond the Veil. The path between the islands remained with their people."
  ],
  "stops": [
    {
      "id": "dawn-mooring",
      "ru": "Причал Рассвета",
      "en": "Dawn Mooring",
      "req": 0,
      "desc": [
        "Дом Эррина, парусные навесы и причальные мачты на краю острова.",
        "Errin’s home, sailcloth awnings and mooring masts at the edge of the island."
      ]
    },
    {
      "id": "ribbonwind-isle",
      "ru": "Остров Ветровых Лент",
      "en": "Ribbonwind Isle",
      "req": 1000,
      "desc": [
        "Длинные ленты показывают переливчатые воздушные течения у контрольных флюгеров.",
        "Long ribbons reveal shimmering air currents around the observation vanes."
      ]
    },
    {
      "id": "seven-currents-arches",
      "ru": "Арки Семи Потоков",
      "en": "Arches of Seven Currents",
      "req": 2000,
      "desc": [
        "Семь древних волшебных ветровых арок над облачным проливом между островами.",
        "Seven ancient magical wind arches above a cloud strait between islands."
      ]
    },
    {
      "id": "cloudring-harbour",
      "ru": "Пристань Облачного Кольца",
      "en": "Cloudring Harbour",
      "req": 5000,
      "desc": [
        "Воздушная пристань с причалами, ремонтными площадками и караванными судами.",
        "An aerial harbour with mooring docks, repair platforms and caravan vessels."
      ]
    },
    {
      "id": "signal-crest",
      "ru": "Гребень Сигналов",
      "en": "Signal Crest",
      "req": 6000,
      "desc": [
        "Высокий гребень с волшебными ветровыми знаками и резервными стоянками.",
        "A high ridge with magical wind signals and reserve moorings."
      ]
    },
    {
      "id": "skyway-commons",
      "ru": "Караванный путь",
      "en": "Skyway Commons",
      "req": 10000,
      "desc": [
        "Общий воздушный путь, где соединяются пристани, сигналы и согласованные маршруты караванов.",
        "A shared skyway where harbours, signals and agreed caravan routes meet."
      ]
    }
  ],
  "chapters": [
    {
      "id": "E131",
      "requiredSyncBP": 1000,
      "ru": "Карта первых ветров",
      "en": "First Wind Chart",
      "shardReward": 0,
      "work": [
        {
          "kind": "errin_prep_e131_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Осмотреть причальные мачты",
            "",
            "Эррин проверяет знакомые ветровые знаки и составляет список островов, отрезанных переменчивыми течениями.",
            "Первый журнал причалов готов."
          ],
          "en": [
            "Inspect mooring masts",
            "",
            "Errin checks familiar wind signs and lists islands cut off by shifting currents.",
            "First mooring log ready."
          ],
          "stop": "dawn-mooring"
        },
        {
          "kind": "errin_prep_e131_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить журнал ветров",
            "",
            "Собирает старые карты и наблюдения проводников в единую запись.",
            "Журнал наблюдений готов."
          ],
          "en": [
            "Prepare the wind log",
            "",
            "Collect old charts and guides’ observations into a single record.",
            "Observation log ready."
          ],
          "stop": "dawn-mooring"
        }
      ],
      "tasks": [
        {
          "kind": "errin_e131_observe",
          "flag": "errin_e131_observe_done",
          "value": 3,
          "hours": 3,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проследить три ветровые ленты",
            "",
            "Эррин наблюдает волшебные переливы трёх лент над облаками и записывает их направление.",
            "Три ленты нанесены на карту."
          ],
          "en": [
            "Follow three wind ribbons",
            "",
            "Errin observes the magical shimmer of three ribbons above the clouds and records their directions.",
            "Three ribbons charted."
          ],
          "stop": "ribbonwind-isle"
        },
        {
          "kind": "errin_e131_chart",
          "flag": "errin_e131_chart_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Нанести течения на карту",
            "",
            "Связывает наблюдения с неподвижными островами, отмечая спокойные воздушные коридоры.",
            "Карта первых течений готова."
          ],
          "en": [
            "Chart the air currents",
            "",
            "Link observations to fixed islands, marking gentle aerial corridors.",
            "First current chart ready."
          ],
          "stop": "ribbonwind-isle"
        },
        {
          "kind": "errin_e131_trial",
          "flag": "errin_e131_trial_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить путь к острову",
            "",
            "Эррин сопровождает пробное воздушное судно до края Острова Ветровых Лент.",
            "Первый путь подтверждён."
          ],
          "en": [
            "Verify the island route",
            "",
            "Errin guides a trial sky vessel to the edge of Ribbonwind Isle.",
            "First route verified."
          ],
          "stop": "ribbonwind-isle"
        }
      ]
    },
    {
      "id": "E132",
      "requiredSyncBP": 2000,
      "ru": "Арки над облаками",
      "en": "Arches Above the Clouds",
      "shardReward": 0,
      "work": [
        {
          "kind": "errin_prep_e132_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Сопоставить рисунки течений",
            "",
            "Сравнивает рисунки лент с картами забытых ветровых арок.",
            "Подход к аркам намечен."
          ],
          "en": [
            "Compare current patterns",
            "",
            "Compare the patterns of wind ribbons with charts of forgotten wind arches.",
            "Approach to the arches planned."
          ],
          "stop": "ribbonwind-isle"
        }
      ],
      "tasks": [
        {
          "kind": "errin_e132_survey",
          "flag": "errin_e132_survey_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Исследовать семь арок",
            "",
            "Обходит волшебные арки, собирая знаки о погасших ветровых дорожках.",
            "Семь арок исследованы."
          ],
          "en": [
            "Survey seven arches",
            "",
            "Survey the magical arches, gathering signs of faded wind pathways.",
            "Seven arches surveyed."
          ],
          "stop": "seven-currents-arches"
        },
        {
          "kind": "errin_e132_restore",
          "flag": "errin_e132_restore_done",
          "value": 7,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Восстановить семь ветровых знаков",
            "",
            "Возвращает сияние семи древним знакам, чтобы волшебные арки снова отмечали проход.",
            "Семь знаков сияют."
          ],
          "en": [
            "Restore seven wind signs",
            "",
            "Relight the seven ancient signs so the magical arches mark the passage again.",
            "Seven signs are glowing."
          ],
          "stop": "seven-currents-arches"
        },
        {
          "kind": "errin_e132_verify",
          "flag": "errin_e132_verify_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить проход над облаками",
            "",
            "Эррин проходит по восстановленной цепочке арок вместе с малым воздушным караваном.",
            "Проход через облачный пролив подтверждён."
          ],
          "en": [
            "Verify the passage above the clouds",
            "",
            "Errin follows the restored chain of arches with a small sky caravan.",
            "The passage across the cloud strait is verified."
          ],
          "stop": "seven-currents-arches"
        }
      ]
    },
    {
      "id": "E133",
      "requiredSyncBP": 5000,
      "ru": "Кольцо воздушных пристаней",
      "en": "Ring of Sky Harbours",
      "shardReward": 0,
      "work": [
        {
          "kind": "errin_prep_e133_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Собрать отметки причалов",
            "",
            "Отмечает старые воздушные пристани, к которым ведут восстановленные арки.",
            "Пристани отмечены."
          ],
          "en": [
            "Gather harbour marks",
            "",
            "Mark old aerial harbours reached by the restored arches.",
            "Harbours marked."
          ],
          "stop": "seven-currents-arches"
        },
        {
          "kind": "errin_prep_e133_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Составить список нужд островов",
            "",
            "Эррин выясняет, каким островам нужны припасы и связь с соседями.",
            "Нужды островов записаны."
          ],
          "en": [
            "List the islands’ needs",
            "",
            "Errin finds which islands need supplies and contact with their neighbours.",
            "Island needs recorded."
          ],
          "stop": "seven-currents-arches"
        },
        {
          "kind": "errin_prep_e133_03",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить караванные записи",
            "",
            "Собирает названия грузовых судов и отметки доступных стоянок.",
            "Караванный журнал готов."
          ],
          "en": [
            "Prepare caravan records",
            "",
            "Gather cargo vessel names and marks for available moorings.",
            "Caravan log ready."
          ],
          "stop": "seven-currents-arches"
        }
      ],
      "tasks": [
        {
          "kind": "errin_e133_moorings",
          "flag": "errin_e133_moorings_done",
          "value": true,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить воздушные причалы",
            "",
            "Отмечает повреждённые волшебные причальные метки и исправные места стоянки.",
            "Пристани обследованы."
          ],
          "en": [
            "Inspect the aerial moorings",
            "",
            "Mark damaged magical docking signs and working mooring places.",
            "Harbours inspected."
          ],
          "stop": "cloudring-harbour"
        },
        {
          "kind": "errin_e133_connect",
          "flag": "errin_e133_connect_done",
          "value": 5,
          "hours": 6,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Связать пять островных пристаней",
            "",
            "Эррин объединяет пять проверенных пристаней на карте, прокладывая путь для грузов и сообщений.",
            "Пять пристаней связаны."
          ],
          "en": [
            "Connect five island harbours",
            "",
            "Errin links five verified harbours on the chart, making a way for supplies and messages.",
            "Five harbours connected."
          ],
          "stop": "cloudring-harbour"
        },
        {
          "kind": "errin_e133_deliver",
          "flag": "errin_e133_deliver_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Провести караван с припасами",
            "",
            "Сопровождает караван, несущий припасы и письма на прежде отрезанные острова.",
            "Припасы и сообщения доставлены."
          ],
          "en": [
            "Guide a supply caravan",
            "",
            "Guide a caravan carrying supplies and letters to previously isolated islands.",
            "Supplies and messages delivered."
          ],
          "stop": "cloudring-harbour"
        }
      ]
    },
    {
      "id": "E134",
      "requiredSyncBP": 6000,
      "ru": "Сигнал в тумане",
      "en": "Signal in the Mist",
      "shardReward": 0,
      "work": [
        {
          "kind": "errin_prep_e134_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Изучить исчезающие сигналы",
            "",
            "Сопоставляет рассказы о потерянных в облачном тумане ветровых знаках.",
            "Слабые сигналы отмечены."
          ],
          "en": [
            "Study fading signals",
            "",
            "Compare accounts of wind signs lost in the cloud mist.",
            "Fading signals marked."
          ],
          "stop": "cloudring-harbour"
        }
      ],
      "tasks": [
        {
          "kind": "errin_e134_signals",
          "flag": "errin_e134_signals_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Восстановить ветровые сигналы",
            "",
            "Возвращает свечение сигнальным меткам Гребня, различимым в плотных волшебных облаках.",
            "Система знаков восстановлена."
          ],
          "en": [
            "Restore the wind signals",
            "",
            "Restore the glow to the Crest’s signal marks, visible in dense magical clouds.",
            "Signal system restored."
          ],
          "stop": "signal-crest"
        },
        {
          "kind": "errin_e134_rest",
          "flag": "errin_e134_rest_done",
          "value": true,
          "hours": 8,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Проверить резервные стоянки",
            "",
            "Отмечает защищённые островки и подтверждает, что караваны могут ожидать перемены ветра.",
            "Резервные стоянки подтверждены."
          ],
          "en": [
            "Verify reserve moorings",
            "",
            "Mark sheltered islets and confirm that caravans can wait for shifting winds.",
            "Reserve moorings verified."
          ],
          "stop": "signal-crest"
        },
        {
          "kind": "errin_e134_audit",
          "flag": "errin_e134_audit_done",
          "value": true,
          "hours": 4,
          "bp": 250,
          "shards": 0,
          "ru": [
            "Испытать маршрут в облачном тумане",
            "",
            "Эррин сверяет знаки и общую карту во время проверочного рейса, когда острова скрыты облаками.",
            "Сигналы и резервные стоянки проверены."
          ],
          "en": [
            "Test the route in cloud mist",
            "",
            "Errin checks the signs and shared chart during a trial journey when clouds hide the islands.",
            "Signals and reserve moorings verified."
          ],
          "stop": "signal-crest"
        }
      ]
    },
    {
      "id": "E135",
      "requiredSyncBP": 10000,
      "ru": "Небесный путь для всех",
      "en": "A Skyway for Everyone",
      "shardReward": 0,
      "work": [
        {
          "kind": "errin_prep_e135_01",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Собрать общую карту путей",
            "",
            "Объединяет карты течений, арок, пристаней и сигнальных островков.",
            "Общая карта собрана."
          ],
          "en": [
            "Compile the shared sky chart",
            "",
            "Combine charts of currents, arches, harbours and signal islets.",
            "Shared chart compiled."
          ],
          "stop": "signal-crest"
        },
        {
          "kind": "errin_prep_e135_02",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Проверить записи о грузе",
            "",
            "Собирает списки припасов и сообщений, ожидающих отправки по новому пути.",
            "Записи о грузе проверены."
          ],
          "en": [
            "Check cargo records",
            "",
            "Gather lists of supplies and messages awaiting dispatch on the new route.",
            "Cargo records checked."
          ],
          "stop": "signal-crest"
        },
        {
          "kind": "errin_prep_e135_03",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить знак проводника",
            "",
            "Создаёт волшебный знак, который напоминает караванам об общем пути и взаимной помощи.",
            "Знак проводников готов."
          ],
          "en": [
            "Prepare the guide’s emblem",
            "",
            "Create a magical emblem reminding caravans of their common route and mutual aid.",
            "Guides’ emblem ready."
          ],
          "stop": "signal-crest"
        },
        {
          "kind": "errin_prep_e135_04",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Собрать журналы рейсов",
            "",
            "Переносит проверенные сведения о стоянках и изменениях ветра в общий журнал.",
            "Журналы рейсов собраны."
          ],
          "en": [
            "Gather journey logs",
            "",
            "Transfer verified mooring and wind-change records into a shared log.",
            "Journey logs gathered."
          ],
          "stop": "signal-crest"
        },
        {
          "kind": "errin_prep_e135_05",
          "hours": 8,
          "bp": 800,
          "shards": 0,
          "ru": [
            "Подготовить общий причал",
            "",
            "Готовит воздушный узел, где карты и знаки останутся доступными всем островам.",
            "Общий причал готов."
          ],
          "en": [
            "Prepare the common mooring",
            "",
            "Prepare an aerial hub where charts and signs will remain available to every island.",
            "Common mooring ready."
          ],
          "stop": "signal-crest"
        }
      ],
      "tasks": [
        {
          "kind": "errin_e135_link",
          "flag": "errin_e135_link_done",
          "value": true,
          "hours": 6,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Соединить все участки небесного пути",
            "",
            "Объединяет арки, причалы и гребень в одну непрерывную магическую сеть путей.",
            "Все острова соединены."
          ],
          "en": [
            "Connect every section of the skyway",
            "",
            "Bring arches, moorings and the Crest into one continuous magical route network.",
            "All islands connected."
          ],
          "stop": "skyway-commons"
        },
        {
          "kind": "errin_e135_verify",
          "flag": "errin_e135_verify_done",
          "value": true,
          "hours": 8,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Проверить общий воздушный маршрут",
            "",
            "Проверяет, что карта, знаки и стоянки согласованы и доступны проводникам всех островов.",
            "Общий маршрут готов."
          ],
          "en": [
            "Verify the shared aerial route",
            "",
            "Check that charts, signs and moorings agree and are available to the guides of every island.",
            "Shared route ready."
          ],
          "stop": "skyway-commons"
        },
        {
          "kind": "errin_skyway_commons_open",
          "flag": "errin_skyway_commons_open_done",
          "value": true,
          "hours": 3,
          "bp": 0,
          "shards": 0,
          "ru": [
            "Открыть Караванный путь",
            "",
            "Эррин сопровождает первый регулярный караван, который соединяет все прежде разобщённые поселения.",
            "Караванный путь открыт. Острова больше не разделены облаками."
          ],
          "en": [
            "Open Skyway Commons",
            "",
            "Errin guides the first regular caravan connecting every formerly scattered settlement.",
            "Skyway Commons is open. The islands are no longer divided by clouds."
          ],
          "stop": "skyway-commons"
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
    "fictional magical navigation, not practical aviation instructions"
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
            "start": "errin_prep_e131_01"
          },
          {
            "time": "16:00",
            "settled": "errin_prep_e131_01",
            "bondBP": 800,
            "start": "errin_prep_e131_02"
          }
        ]
      },
      {
        "day": 2,
        "visits": [
          {
            "time": "08:00",
            "settled": "errin_prep_e131_02",
            "bondBP": 1000,
            "start": "errin_e131_observe"
          },
          {
            "time": "16:00",
            "settled": "errin_e131_observe",
            "bondBP": 1250,
            "start": "errin_e131_chart"
          }
        ]
      },
      {
        "day": 3,
        "visits": [
          {
            "time": "08:00",
            "settled": "errin_e131_chart",
            "bondBP": 1500,
            "start": "errin_e131_trial"
          },
          {
            "time": "16:00",
            "settled": "errin_e131_trial",
            "bondBP": 1750,
            "start": "errin_prep_e132_01"
          }
        ]
      },
      {
        "day": 4,
        "visits": [
          {
            "time": "08:00",
            "settled": "errin_prep_e132_01",
            "bondBP": 2000,
            "start": "errin_e132_survey"
          },
          {
            "time": "16:00",
            "settled": "errin_e132_survey",
            "bondBP": 2250,
            "start": "errin_e132_restore"
          }
        ]
      },
      {
        "day": 5,
        "visits": [
          {
            "time": "08:00",
            "settled": "errin_e132_restore",
            "bondBP": 2500,
            "start": "errin_e132_verify"
          },
          {
            "time": "16:00",
            "settled": "errin_e132_verify",
            "bondBP": 2750,
            "start": "errin_prep_e133_01"
          }
        ]
      },
      {
        "day": 6,
        "visits": [
          {
            "time": "08:00",
            "settled": "errin_prep_e133_01",
            "bondBP": 3550,
            "start": "errin_prep_e133_02"
          },
          {
            "time": "16:00",
            "settled": "errin_prep_e133_02",
            "bondBP": 4350,
            "start": "errin_prep_e133_03"
          }
        ]
      },
      {
        "day": 7,
        "visits": [
          {
            "time": "08:00",
            "settled": "errin_prep_e133_03",
            "bondBP": 5000,
            "start": "errin_e133_moorings"
          },
          {
            "time": "16:00",
            "settled": "errin_e133_moorings",
            "bondBP": 5250,
            "start": "errin_e133_connect"
          }
        ]
      },
      {
        "day": 8,
        "visits": [
          {
            "time": "08:00",
            "settled": "errin_e133_connect",
            "bondBP": 5500,
            "start": "errin_e133_deliver"
          },
          {
            "time": "16:00",
            "settled": "errin_e133_deliver",
            "bondBP": 5750,
            "start": "errin_prep_e134_01"
          }
        ]
      },
      {
        "day": 9,
        "visits": [
          {
            "time": "08:00",
            "settled": "errin_prep_e134_01",
            "bondBP": 6000,
            "start": "errin_e134_signals"
          },
          {
            "time": "16:00",
            "settled": "errin_e134_signals",
            "bondBP": 6250,
            "start": "errin_e134_rest"
          }
        ]
      },
      {
        "day": 10,
        "visits": [
          {
            "time": "08:00",
            "settled": "errin_e134_rest",
            "bondBP": 6500,
            "start": "errin_e134_audit"
          },
          {
            "time": "16:00",
            "settled": "errin_e134_audit",
            "bondBP": 6750,
            "start": "errin_prep_e135_01"
          }
        ]
      },
      {
        "day": 11,
        "visits": [
          {
            "time": "08:00",
            "settled": "errin_prep_e135_01",
            "bondBP": 7550,
            "start": "errin_prep_e135_02"
          },
          {
            "time": "16:00",
            "settled": "errin_prep_e135_02",
            "bondBP": 8350,
            "start": "errin_prep_e135_03"
          }
        ]
      },
      {
        "day": 12,
        "visits": [
          {
            "time": "08:00",
            "settled": "errin_prep_e135_03",
            "bondBP": 9150,
            "start": "errin_prep_e135_04"
          },
          {
            "time": "16:00",
            "settled": "errin_prep_e135_04",
            "bondBP": 9950,
            "start": "errin_prep_e135_05"
          }
        ]
      },
      {
        "day": 13,
        "visits": [
          {
            "time": "08:00",
            "settled": "errin_prep_e135_05",
            "bondBP": 10000,
            "start": "errin_e135_link"
          },
          {
            "time": "16:00",
            "settled": "errin_e135_link",
            "bondBP": 10000,
            "start": "errin_e135_verify"
          }
        ]
      },
      {
        "day": 14,
        "visits": [
          {
            "time": "08:00",
            "settled": "errin_e135_verify",
            "bondBP": 10000,
            "start": "errin_skyway_commons_open"
          },
          {
            "time": "16:00",
            "settled": "errin_skyway_commons_open",
            "bondBP": 10000,
            "start": null
          }
        ]
      }
    ],
    "expectedBondAfterEachChapter": [
      {
        "id": "E131",
        "bp": 1750
      },
      {
        "id": "E132",
        "bp": 2750
      },
      {
        "id": "E133",
        "bp": 5750
      },
      {
        "id": "E134",
        "bp": 6750
      },
      {
        "id": "E135",
        "bp": 10000
      }
    ]
  }
};
