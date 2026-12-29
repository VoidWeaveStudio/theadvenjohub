import { LANGUAGES, type Language } from "@/core/i18n/types";
import candidateCatalog from "./data/candidate-projects.json";

const baselineProjectDefs = [
  {
    "slug": "mermaid",
    "name": "Mermaid",
    "repo": "mermaid-js/mermaid",
    "category": "architecture",
    "technologies": [
      "JavaScript",
      "TypeScript"
    ],
    "tags": [
      "diagrams",
      "documentation"
    ],
    "copy": {
      "en": {
        "description": "Creates diagrams from text.",
        "useCase": "Document architectures and workflows."
      },
      "ru": {
        "description": "Строит диаграммы из текста.",
        "useCase": "Документировать архитектуру и процессы."
      },
      "be": {
        "description": "Стварае дыяграмы з тэксту.",
        "useCase": "Дакументаваць архітэктуру і працэсы."
      },
      "es": {
        "description": "Crea diagramas a partir de texto.",
        "useCase": "Documentar arquitecturas y flujos."
      },
      "it": {
        "description": "Crea diagrammi dal testo.",
        "useCase": "Documentare architetture e flussi."
      },
      "zh": {
        "description": "通过文本创建图表。",
        "useCase": "记录架构与工作流程。"
      },
      "zh-tw": {
        "description": "透過文字建立圖表。",
        "useCase": "記錄架構與工作流程。"
      },
      "ja": {
        "description": "テキストから図を作成します。",
        "useCase": "アーキテクチャや作業手順を文書化。"
      },
      "ko": {
        "description": "텍스트에서 다이어그램을 생성합니다.",
        "useCase": "아키텍처와 작업 흐름 문서화."
      },
      "vi": {
        "description": "Tạo sơ đồ từ văn bản.",
        "useCase": "Ghi lại kiến trúc và quy trình."
      },
      "id": {
        "description": "Membuat diagram dari teks.",
        "useCase": "Mendokumentasikan arsitektur dan alur kerja."
      },
      "fil": {
        "description": "Lumilikha ng mga diagram mula sa teksto.",
        "useCase": "Idokumento ang arkitektura at mga proseso."
      }
    }
  },
  {
    "slug": "drawdb",
    "name": "drawDB",
    "repo": "drawdb-io/drawdb",
    "category": "architecture",
    "technologies": [
      "SQL",
      "React"
    ],
    "tags": [
      "database",
      "diagrams"
    ],
    "copy": {
      "en": {
        "description": "Models relational databases visually.",
        "useCase": "Plan tables, relations and SQL schemas."
      },
      "ru": {
        "description": "Визуально моделирует реляционные базы данных.",
        "useCase": "Проектировать таблицы, связи и SQL-схемы."
      },
      "be": {
        "description": "Візуальна мадэлюе рэляцыйныя базы даных.",
        "useCase": "Праектаваць табліцы, сувязі і схемы SQL."
      },
      "es": {
        "description": "Modela visualmente bases de datos relacionales.",
        "useCase": "Diseñar tablas, relaciones y esquemas SQL."
      },
      "it": {
        "description": "Modella visivamente database relazionali.",
        "useCase": "Progettare tabelle, relazioni e schemi SQL."
      },
      "zh": {
        "description": "可视化建模关系数据库。",
        "useCase": "设计数据表、关系和 SQL 模式。"
      },
      "zh-tw": {
        "description": "視覺化建模關聯式資料庫。",
        "useCase": "設計資料表、關聯和 SQL 結構。"
      },
      "ja": {
        "description": "リレーショナルDBを視覚的にモデル化します。",
        "useCase": "テーブル、関連、SQLスキーマを設計。"
      },
      "ko": {
        "description": "관계형 데이터베이스를 시각적으로 모델링합니다.",
        "useCase": "테이블, 관계, SQL 스키마 설계."
      },
      "vi": {
        "description": "Mô hình hóa cơ sở dữ liệu quan hệ trực quan.",
        "useCase": "Thiết kế bảng, quan hệ và lược đồ SQL."
      },
      "id": {
        "description": "Memodelkan basis data relasional secara visual.",
        "useCase": "Merancang tabel, relasi, dan skema SQL."
      },
      "fil": {
        "description": "Biswal na nagmomodelo ng relational database.",
        "useCase": "Idisenyo ang mga table, relasyon, at SQL schema."
      }
    }
  },
  {
    "slug": "nx",
    "name": "Nx",
    "repo": "nrwl/nx",
    "category": "architecture",
    "technologies": [
      "JavaScript",
      "TypeScript"
    ],
    "tags": [
      "monorepo",
      "automation"
    ],
    "copy": {
      "en": {
        "description": "Orchestrates tasks and builds in monorepos.",
        "useCase": "Maintain multiple apps and packages together."
      },
      "ru": {
        "description": "Управляет задачами и сборками монорепозиториев.",
        "useCase": "Вести несколько приложений и пакетов совместно."
      },
      "be": {
        "description": "Кіруе задачамі і зборкамі манарэпазіторыяў.",
        "useCase": "Весці некалькі праграм і пакетаў разам."
      },
      "es": {
        "description": "Coordina tareas y compilaciones en monorepos.",
        "useCase": "Mantener varias aplicaciones y paquetes juntos."
      },
      "it": {
        "description": "Coordina attività e build nei monorepo.",
        "useCase": "Gestire più applicazioni e pacchetti insieme."
      },
      "zh": {
        "description": "协调单体仓库中的任务和构建。",
        "useCase": "统一管理多个应用和软件包。"
      },
      "zh-tw": {
        "description": "協調單一儲存庫中的任務與建置。",
        "useCase": "統一管理多個應用程式及套件。"
      },
      "ja": {
        "description": "モノレポ内のタスクとビルドを管理します。",
        "useCase": "複数のアプリとパッケージを一括管理。"
      },
      "ko": {
        "description": "모노레포의 작업과 빌드를 관리합니다.",
        "useCase": "여러 앱과 패키지를 함께 유지 관리."
      },
      "vi": {
        "description": "Điều phối tác vụ và build trong monorepo.",
        "useCase": "Quản lý nhiều ứng dụng và gói cùng lúc."
      },
      "id": {
        "description": "Mengatur tugas serta build monorepo.",
        "useCase": "Mengelola beberapa aplikasi dan paket bersama."
      },
      "fil": {
        "description": "Namamahala ng mga gawain at build sa monorepo.",
        "useCase": "Panatilihin ang maraming app at package nang sabay."
      }
    }
  },
  {
    "slug": "docusaurus",
    "name": "Docusaurus",
    "repo": "meta/docusaurus",
    "category": "architecture",
    "technologies": [
      "React",
      "JavaScript"
    ],
    "tags": [
      "documentation",
      "web"
    ],
    "copy": {
      "en": {
        "description": "Builds websites for technical documentation.",
        "useCase": "Publish guides and searchable knowledge bases."
      },
      "ru": {
        "description": "Создаёт сайты технической документации.",
        "useCase": "Публиковать руководства и базы знаний."
      },
      "be": {
        "description": "Стварае сайты тэхнічнай дакументацыі.",
        "useCase": "Публікаваць дапаможнікі і базы ведаў."
      },
      "es": {
        "description": "Crea sitios de documentación técnica.",
        "useCase": "Publicar guías y bases de conocimientos."
      },
      "it": {
        "description": "Crea siti di documentazione tecnica.",
        "useCase": "Pubblicare guide e basi di conoscenza."
      },
      "zh": {
        "description": "构建技术文档网站。",
        "useCase": "发布指南和可搜索的知识库。"
      },
      "zh-tw": {
        "description": "建立技術文件網站。",
        "useCase": "發布指南及可搜尋的知識庫。"
      },
      "ja": {
        "description": "技術文書サイトを構築します。",
        "useCase": "ガイドや検索可能なナレッジベースを公開。"
      },
      "ko": {
        "description": "기술 문서 웹사이트를 구축합니다.",
        "useCase": "가이드와 검색 가능한 지식 기반 게시."
      },
      "vi": {
        "description": "Xây dựng trang tài liệu kỹ thuật.",
        "useCase": "Xuất bản hướng dẫn và kho kiến thức."
      },
      "id": {
        "description": "Membuat situs dokumentasi teknis.",
        "useCase": "Menerbitkan panduan dan basis pengetahuan."
      },
      "fil": {
        "description": "Gumagawa ng mga website ng teknikal na dokumentasyon.",
        "useCase": "Maglathala ng mga gabay at knowledge base."
      }
    }
  },
  {
    "slug": "shadcn",
    "name": "shadcn/ui",
    "repo": "shadcn-ui/ui",
    "category": "development",
    "technologies": [
      "React",
      "TypeScript"
    ],
    "tags": [
      "ui",
      "web"
    ],
    "copy": {
      "en": {
        "description": "Provides customizable UI component source code.",
        "useCase": "Build consistent React interfaces."
      },
      "ru": {
        "description": "Предоставляет настраиваемый исходный код UI-компонентов.",
        "useCase": "Создавать согласованные React-интерфейсы."
      },
      "be": {
        "description": "Дае наладжвальны код кампанентаў інтэрфейсу.",
        "useCase": "Ствараць узгодненыя інтэрфейсы React."
      },
      "es": {
        "description": "Ofrece código personalizable de componentes UI.",
        "useCase": "Construir interfaces React coherentes."
      },
      "it": {
        "description": "Offre codice personalizzabile di componenti UI.",
        "useCase": "Creare interfacce React coerenti."
      },
      "zh": {
        "description": "提供可定制的界面组件源代码。",
        "useCase": "构建一致的 React 界面。"
      },
      "zh-tw": {
        "description": "提供可自訂的介面元件原始碼。",
        "useCase": "建立一致的 React 介面。"
      },
      "ja": {
        "description": "カスタマイズ可能なUIコンポーネントのコードを提供。",
        "useCase": "一貫したReactインターフェースを作成。"
      },
      "ko": {
        "description": "사용자 지정 가능한 UI 컴포넌트 코드를 제공합니다.",
        "useCase": "일관된 React 인터페이스 구축."
      },
      "vi": {
        "description": "Cung cấp mã nguồn thành phần giao diện tùy chỉnh.",
        "useCase": "Xây dựng giao diện React nhất quán."
      },
      "id": {
        "description": "Menyediakan kode komponen UI yang dapat disesuaikan.",
        "useCase": "Membangun antarmuka React yang konsisten."
      },
      "fil": {
        "description": "Nagbibigay ng nako-customize na source code ng UI component.",
        "useCase": "Bumuo ng pare-parehong React interface."
      }
    }
  },
  {
    "slug": "storybook",
    "name": "Storybook",
    "repo": "storybookjs/storybook",
    "category": "development",
    "technologies": [
      "JavaScript",
      "TypeScript"
    ],
    "tags": [
      "ui",
      "testing",
      "documentation"
    ],
    "copy": {
      "en": {
        "description": "Develops components in an isolated workshop.",
        "useCase": "Test and document UI states."
      },
      "ru": {
        "description": "Изолированная среда разработки компонентов.",
        "useCase": "Тестировать и документировать состояния интерфейса."
      },
      "be": {
        "description": "Ізаляванае асяроддзе распрацоўкі кампанентаў.",
        "useCase": "Тэставаць і дакументаваць станы інтэрфейсу."
      },
      "es": {
        "description": "Entorno aislado para desarrollar componentes.",
        "useCase": "Probar y documentar estados de la interfaz."
      },
      "it": {
        "description": "Ambiente isolato per sviluppare componenti.",
        "useCase": "Testare e documentare stati dell'interfaccia."
      },
      "zh": {
        "description": "组件开发的独立工作环境。",
        "useCase": "测试和记录界面状态。"
      },
      "zh-tw": {
        "description": "元件開發的獨立工作環境。",
        "useCase": "測試並記錄介面狀態。"
      },
      "ja": {
        "description": "コンポーネント開発用の独立した環境。",
        "useCase": "UI状態をテストし文書化。"
      },
      "ko": {
        "description": "컴포넌트 개발용 독립 환경입니다.",
        "useCase": "인터페이스 상태 테스트 및 문서화."
      },
      "vi": {
        "description": "Môi trường độc lập phát triển thành phần.",
        "useCase": "Kiểm thử và ghi lại trạng thái giao diện."
      },
      "id": {
        "description": "Lingkungan terisolasi untuk pengembangan komponen.",
        "useCase": "Menguji dan mendokumentasikan keadaan UI."
      },
      "fil": {
        "description": "Nakahihiwalay na kapaligiran para sa pagbuo ng component.",
        "useCase": "Subukan at idokumento ang mga estado ng UI."
      }
    }
  },
  {
    "slug": "fastapi",
    "name": "FastAPI",
    "repo": "fastapi/fastapi",
    "category": "development",
    "technologies": [
      "Python"
    ],
    "tags": [
      "api",
      "backend"
    ],
    "copy": {
      "en": {
        "description": "Framework for writing Python web APIs.",
        "useCase": "Build typed REST endpoints and backend services."
      },
      "ru": {
        "description": "Фреймворк для веб-API на Python.",
        "useCase": "Строить типизированные REST API и серверные сервисы."
      },
      "be": {
        "description": "Фрэймворк для вэб-API на Python.",
        "useCase": "Будаваць тыпізаваныя REST API і серверныя сэрвісы."
      },
      "es": {
        "description": "Framework para API web en Python.",
        "useCase": "Crear REST API tipadas y servicios backend."
      },
      "it": {
        "description": "Framework per API web in Python.",
        "useCase": "Creare REST API tipizzate e servizi backend."
      },
      "zh": {
        "description": "用于 Python Web API 的框架。",
        "useCase": "构建类型化 REST API 与后端服务。"
      },
      "zh-tw": {
        "description": "用於 Python Web API 的框架。",
        "useCase": "建立具型別的 REST API 與後端服務。"
      },
      "ja": {
        "description": "PythonのWeb APIフレームワーク。",
        "useCase": "型付きREST APIやバックエンドを構築。"
      },
      "ko": {
        "description": "Python 웹 API 프레임워크입니다.",
        "useCase": "타입이 지정된 REST API와 백엔드 구축."
      },
      "vi": {
        "description": "Framework xây dựng API web bằng Python.",
        "useCase": "Xây dựng REST API định kiểu và dịch vụ backend."
      },
      "id": {
        "description": "Framework API web dengan Python.",
        "useCase": "Membangun REST API bertipe dan layanan backend."
      },
      "fil": {
        "description": "Framework para sa web API gamit ang Python.",
        "useCase": "Bumuo ng typed REST API at backend services."
      }
    }
  },
  {
    "slug": "prisma",
    "name": "Prisma",
    "repo": "prisma/orm",
    "category": "development",
    "technologies": [
      "TypeScript",
      "SQL"
    ],
    "tags": [
      "database",
      "backend"
    ],
    "copy": {
      "en": {
        "description": "Type-safe database toolkit and ORM.",
        "useCase": "Query data and maintain database schemas."
      },
      "ru": {
        "description": "Типобезопасный инструментарий баз данных и ORM.",
        "useCase": "Выполнять запросы и поддерживать схемы БД."
      },
      "be": {
        "description": "Тыпабяспечны інструментарый баз даных і ORM.",
        "useCase": "Выконваць запыты і падтрымліваць схемы БД."
      },
      "es": {
        "description": "Herramienta de bases de datos y ORM con tipos.",
        "useCase": "Consultar datos y mantener esquemas."
      },
      "it": {
        "description": "Toolkit database e ORM con tipi sicuri.",
        "useCase": "Interrogare dati e gestire schemi."
      },
      "zh": {
        "description": "类型安全的数据库工具和 ORM。",
        "useCase": "查询数据和维护数据库模式。"
      },
      "zh-tw": {
        "description": "型別安全的資料庫工具和 ORM。",
        "useCase": "查詢資料並維護資料庫結構。"
      },
      "ja": {
        "description": "型安全なDBツールキットとORM。",
        "useCase": "データ検索とDBスキーマ管理。"
      },
      "ko": {
        "description": "타입 안전 데이터베이스 도구 및 ORM입니다.",
        "useCase": "데이터 조회와 DB 스키마 관리."
      },
      "vi": {
        "description": "Bộ công cụ cơ sở dữ liệu an toàn kiểu và ORM.",
        "useCase": "Truy vấn dữ liệu và duy trì lược đồ."
      },
      "id": {
        "description": "Perangkat basis data aman tipe dan ORM.",
        "useCase": "Mengakses data dan memelihara skema."
      },
      "fil": {
        "description": "Type-safe na database toolkit at ORM.",
        "useCase": "Mag-query ng data at panatilihin ang schema."
      }
    }
  },
  {
    "slug": "tauri",
    "name": "Tauri",
    "repo": "tauri-apps/tauri",
    "category": "development",
    "technologies": [
      "Rust",
      "JavaScript"
    ],
    "tags": [
      "desktop",
      "mobile"
    ],
    "copy": {
      "en": {
        "description": "Framework for native apps with a web interface.",
        "useCase": "Build cross-platform desktop and mobile apps."
      },
      "ru": {
        "description": "Фреймворк нативных приложений с веб-интерфейсом.",
        "useCase": "Создавать кроссплатформенные приложения для ПК и мобильных."
      },
      "be": {
        "description": "Фрэймворк натыўных праграм з вэб-інтэрфейсам.",
        "useCase": "Ствараць кросплатформенныя праграмы."
      },
      "es": {
        "description": "Framework para apps nativas con interfaz web.",
        "useCase": "Crear aplicaciones multiplataforma."
      },
      "it": {
        "description": "Framework per app native con interfaccia web.",
        "useCase": "Creare applicazioni multipiattaforma."
      },
      "zh": {
        "description": "使用 Web 界面的原生应用框架。",
        "useCase": "构建跨平台桌面及移动应用。"
      },
      "zh-tw": {
        "description": "使用 Web 介面的原生應用框架。",
        "useCase": "建立跨平台桌面及行動應用程式。"
      },
      "ja": {
        "description": "Web UIを使うネイティブアプリ用フレームワーク。",
        "useCase": "クロスプラットフォームアプリを作成。"
      },
      "ko": {
        "description": "웹 인터페이스를 활용하는 네이티브 앱 프레임워크입니다.",
        "useCase": "크로스 플랫폼 앱 제작."
      },
      "vi": {
        "description": "Framework ứng dụng native với giao diện web.",
        "useCase": "Xây dựng ứng dụng máy tính và di động đa nền tảng."
      },
      "id": {
        "description": "Framework aplikasi native dengan antarmuka web.",
        "useCase": "Membuat aplikasi desktop dan seluler lintas platform."
      },
      "fil": {
        "description": "Framework para sa native app na may web interface.",
        "useCase": "Bumuo ng cross-platform desktop at mobile app."
      }
    }
  },
  {
    "slug": "biome",
    "name": "Biome",
    "repo": "biomejs/biome",
    "category": "quality",
    "technologies": [
      "JavaScript",
      "TypeScript",
      "Rust"
    ],
    "tags": [
      "formatting",
      "lint"
    ],
    "copy": {
      "en": {
        "description": "Formats and lints JavaScript and TypeScript.",
        "useCase": "Keep code consistent and detect issues."
      },
      "ru": {
        "description": "Форматирует и проверяет JavaScript и TypeScript.",
        "useCase": "Соблюдать стиль кода и находить проблемы."
      },
      "be": {
        "description": "Фарматуе і правярае JavaScript і TypeScript.",
        "useCase": "Захоўваць стыль кода і знаходзіць праблемы."
      },
      "es": {
        "description": "Formatea y analiza JavaScript y TypeScript.",
        "useCase": "Unificar el estilo y detectar problemas."
      },
      "it": {
        "description": "Formatta e analizza JavaScript e TypeScript.",
        "useCase": "Mantenere uno stile coerente e trovare problemi."
      },
      "zh": {
        "description": "格式化和检查 JavaScript 与 TypeScript。",
        "useCase": "统一代码风格并发现问题。"
      },
      "zh-tw": {
        "description": "格式化並檢查 JavaScript 與 TypeScript。",
        "useCase": "統一程式碼風格並發現問題。"
      },
      "ja": {
        "description": "JavaScriptとTypeScriptを整形・検査。",
        "useCase": "コードの整合性を保ち問題を検出。"
      },
      "ko": {
        "description": "JavaScript와 TypeScript의 형식과 규칙을 검사합니다.",
        "useCase": "코드 스타일 유지 및 문제 탐색."
      },
      "vi": {
        "description": "Định dạng và kiểm tra JavaScript, TypeScript.",
        "useCase": "Giữ phong cách mã nhất quán và phát hiện lỗi."
      },
      "id": {
        "description": "Memformat dan memeriksa JavaScript serta TypeScript.",
        "useCase": "Menjaga gaya kode dan menemukan masalah."
      },
      "fil": {
        "description": "Nagfo-format at nagsusuri ng JavaScript at TypeScript.",
        "useCase": "Panatilihin ang estilo ng code at tuklasin ang problema."
      }
    }
  },
  {
    "slug": "playwright",
    "name": "Playwright",
    "repo": "microsoft/playwright",
    "category": "quality",
    "technologies": [
      "JavaScript",
      "TypeScript",
      "Python"
    ],
    "tags": [
      "testing",
      "browser",
      "automation"
    ],
    "copy": {
      "en": {
        "description": "Automates browser interactions and tests.",
        "useCase": "Verify complete website journeys."
      },
      "ru": {
        "description": "Автоматизирует действия в браузере и тесты.",
        "useCase": "Проверять пользовательские сценарии сайтов."
      },
      "be": {
        "description": "Аўтаматызуе дзеянні ў браўзеры і тэсты.",
        "useCase": "Правяраць сцэнары карыстальнікаў сайтаў."
      },
      "es": {
        "description": "Automatiza interacciones y pruebas del navegador.",
        "useCase": "Verificar recorridos completos de sitios web."
      },
      "it": {
        "description": "Automatizza interazioni e test nel browser.",
        "useCase": "Verificare percorsi utente completi."
      },
      "zh": {
        "description": "自动执行浏览器交互和测试。",
        "useCase": "验证完整的网站用户流程。"
      },
      "zh-tw": {
        "description": "自動化瀏覽器互動和測試。",
        "useCase": "驗證完整網站使用流程。"
      },
      "ja": {
        "description": "ブラウザ操作とテストを自動化。",
        "useCase": "Webサイトの利用手順全体を検証。"
      },
      "ko": {
        "description": "브라우저 동작과 테스트를 자동화합니다.",
        "useCase": "웹사이트 사용자 흐름 검증."
      },
      "vi": {
        "description": "Tự động hóa thao tác trình duyệt và kiểm thử.",
        "useCase": "Xác minh luồng sử dụng trang web."
      },
      "id": {
        "description": "Mengotomatiskan interaksi dan pengujian peramban.",
        "useCase": "Memeriksa alur pengguna situs."
      },
      "fil": {
        "description": "Nag-aautomate ng interaksyon at pagsusuri sa browser.",
        "useCase": "Suriin ang buong daloy ng paggamit ng site."
      }
    }
  },
  {
    "slug": "vitest",
    "name": "Vitest",
    "repo": "vitest-dev/vitest",
    "category": "quality",
    "technologies": [
      "JavaScript",
      "TypeScript"
    ],
    "tags": [
      "testing",
      "automation"
    ],
    "copy": {
      "en": {
        "description": "Runs fast JavaScript and TypeScript tests.",
        "useCase": "Check functions and application logic."
      },
      "ru": {
        "description": "Быстро запускает тесты JavaScript и TypeScript.",
        "useCase": "Проверять функции и логику приложений."
      },
      "be": {
        "description": "Хутка запускае тэсты JavaScript і TypeScript.",
        "useCase": "Правяраць функцыі і логіку праграм."
      },
      "es": {
        "description": "Ejecuta pruebas rápidas de JavaScript y TypeScript.",
        "useCase": "Comprobar funciones y lógica de aplicaciones."
      },
      "it": {
        "description": "Esegue test rapidi JavaScript e TypeScript.",
        "useCase": "Verificare funzioni e logica applicativa."
      },
      "zh": {
        "description": "快速运行 JavaScript 与 TypeScript 测试。",
        "useCase": "检查函数及应用逻辑。"
      },
      "zh-tw": {
        "description": "快速執行 JavaScript 與 TypeScript 測試。",
        "useCase": "檢查函式及應用邏輯。"
      },
      "ja": {
        "description": "JavaScriptとTypeScriptのテストを高速実行。",
        "useCase": "関数とアプリの処理を検証。"
      },
      "ko": {
        "description": "JavaScript 및 TypeScript 테스트를 빠르게 실행합니다.",
        "useCase": "함수와 앱 로직 검증."
      },
      "vi": {
        "description": "Chạy kiểm thử JavaScript và TypeScript nhanh.",
        "useCase": "Kiểm tra hàm và logic ứng dụng."
      },
      "id": {
        "description": "Menjalankan pengujian JavaScript dan TypeScript dengan cepat.",
        "useCase": "Memeriksa fungsi dan logika aplikasi."
      },
      "fil": {
        "description": "Mabilis na nagpapatakbo ng JavaScript at TypeScript tests.",
        "useCase": "Suriin ang functions at logic ng app."
      }
    }
  },
  {
    "slug": "semgrep",
    "name": "Semgrep",
    "repo": "semgrep/semgrep",
    "category": "quality",
    "technologies": [
      "Python",
      "CLI"
    ],
    "tags": [
      "security",
      "lint"
    ],
    "copy": {
      "en": {
        "description": "Static analyzer for detecting code patterns.",
        "useCase": "Identify risky code and enforce coding rules."
      },
      "ru": {
        "description": "Статически анализирует код по шаблонам.",
        "useCase": "Выявлять рискованные конструкции и соблюдать правила."
      },
      "be": {
        "description": "Статычна аналізуе код па шаблонах.",
        "useCase": "Выяўляць рызыкоўныя канструкцыі і выконваць правілы."
      },
      "es": {
        "description": "Analiza estáticamente patrones de código.",
        "useCase": "Detectar código arriesgado y aplicar reglas."
      },
      "it": {
        "description": "Analizza staticamente pattern nel codice.",
        "useCase": "Rilevare codice rischioso e applicare regole."
      },
      "zh": {
        "description": "根据代码模式进行静态分析。",
        "useCase": "识别风险代码并执行规范。"
      },
      "zh-tw": {
        "description": "依據程式碼模式進行靜態分析。",
        "useCase": "辨識風險程式碼並執行規範。"
      },
      "ja": {
        "description": "コードパターンを静的解析。",
        "useCase": "リスクのあるコードを発見し規約を適用。"
      },
      "ko": {
        "description": "코드 패턴을 정적 분석합니다.",
        "useCase": "위험한 코드 탐지 및 규칙 적용."
      },
      "vi": {
        "description": "Phân tích tĩnh mã theo mẫu.",
        "useCase": "Phát hiện mã có rủi ro và áp dụng quy tắc."
      },
      "id": {
        "description": "Menganalisis pola kode secara statis.",
        "useCase": "Menemukan kode berisiko dan menerapkan aturan."
      },
      "fil": {
        "description": "Static na nagsusuri ng mga pattern ng code.",
        "useCase": "Tuklasin ang mapanganib na code at ipatupad ang mga tuntunin."
      }
    }
  },
  {
    "slug": "gitleaks",
    "name": "Gitleaks",
    "repo": "gitleaks/gitleaks",
    "category": "quality",
    "technologies": [
      "Go",
      "CLI"
    ],
    "tags": [
      "security",
      "secrets"
    ],
    "copy": {
      "en": {
        "description": "Scans repositories for exposed secrets.",
        "useCase": "Detect exposed credentials before publishing."
      },
      "ru": {
        "description": "Сканирует репозитории на открытые секреты.",
        "useCase": "Находить ключи и пароли до публикации."
      },
      "be": {
        "description": "Скануе рэпазіторыі на адкрытыя сакрэты.",
        "useCase": "Знаходзіць ключы і паролі да публікацыі."
      },
      "es": {
        "description": "Busca secretos expuestos en repositorios.",
        "useCase": "Detectar credenciales antes de publicar."
      },
      "it": {
        "description": "Cerca segreti esposti nei repository.",
        "useCase": "Individuare credenziali prima di pubblicare."
      },
      "zh": {
        "description": "扫描仓库中暴露的密钥。",
        "useCase": "在发布前发现泄露凭据。"
      },
      "zh-tw": {
        "description": "掃描儲存庫中暴露的秘密資料。",
        "useCase": "在發布前找出洩漏的憑證。"
      },
      "ja": {
        "description": "リポジトリ内の公開された秘密情報を検出。",
        "useCase": "公開前に漏洩した認証情報を発見。"
      },
      "ko": {
        "description": "저장소에서 노출된 비밀 정보를 검색합니다.",
        "useCase": "게시 전 유출된 인증 정보 탐지."
      },
      "vi": {
        "description": "Quét kho mã để tìm bí mật bị lộ.",
        "useCase": "Phát hiện thông tin xác thực trước khi công bố."
      },
      "id": {
        "description": "Memindai repositori untuk rahasia yang terekspos.",
        "useCase": "Menemukan kredensial sebelum publikasi."
      },
      "fil": {
        "description": "Nagsa-scan ng repository para sa nakalantad na secrets.",
        "useCase": "Tuklasin ang credentials bago mag-publish."
      }
    }
  },
  {
    "slug": "ollama",
    "name": "Ollama",
    "repo": "ollama/ollama",
    "category": "intelligence",
    "technologies": [
      "Go",
      "CLI"
    ],
    "tags": [
      "ai",
      "local"
    ],
    "copy": {
      "en": {
        "description": "Runs language models locally.",
        "useCase": "Build local AI assistants and experiments."
      },
      "ru": {
        "description": "Запускает языковые модели локально.",
        "useCase": "Создавать локальных ИИ-помощников и эксперименты."
      },
      "be": {
        "description": "Запускае моўныя мадэлі лакальна.",
        "useCase": "Ствараць лакальных ШІ-памочнікаў і эксперыменты."
      },
      "es": {
        "description": "Ejecuta modelos de lenguaje localmente.",
        "useCase": "Crear asistentes IA locales y experimentos."
      },
      "it": {
        "description": "Esegue modelli linguistici localmente.",
        "useCase": "Creare assistenti IA locali ed esperimenti."
      },
      "zh": {
        "description": "在本地运行语言模型。",
        "useCase": "构建本地 AI 助手和实验。"
      },
      "zh-tw": {
        "description": "在本機執行語言模型。",
        "useCase": "建立本機 AI 助理及實驗。"
      },
      "ja": {
        "description": "言語モデルをローカルで実行。",
        "useCase": "ローカルAIアシスタントや実験を開発。"
      },
      "ko": {
        "description": "언어 모델을 로컬에서 실행합니다.",
        "useCase": "로컬 AI 도우미와 실험 제작."
      },
      "vi": {
        "description": "Chạy mô hình ngôn ngữ cục bộ.",
        "useCase": "Tạo trợ lý AI cục bộ và thử nghiệm."
      },
      "id": {
        "description": "Menjalankan model bahasa secara lokal.",
        "useCase": "Membuat asisten AI lokal dan eksperimen."
      },
      "fil": {
        "description": "Nagpapatakbo ng language model nang lokal.",
        "useCase": "Bumuo ng lokal na AI assistant at eksperimento."
      }
    }
  },
  {
    "slug": "pandas",
    "name": "Pandas",
    "repo": "pandas-dev/pandas",
    "category": "intelligence",
    "technologies": [
      "Python"
    ],
    "tags": [
      "analytics",
      "data"
    ],
    "copy": {
      "en": {
        "description": "Library for table-oriented data manipulation.",
        "useCase": "Clean, aggregate and analyze datasets."
      },
      "ru": {
        "description": "Библиотека обработки табличных данных.",
        "useCase": "Очищать, агрегировать и анализировать данные."
      },
      "be": {
        "description": "Бібліятэка апрацоўкі таблічных даных.",
        "useCase": "Ачышчаць, агрэгаваць і аналізаваць даныя."
      },
      "es": {
        "description": "Biblioteca para manipular datos tabulares.",
        "useCase": "Limpiar, agregar y analizar datos."
      },
      "it": {
        "description": "Libreria di manipolazione di dati tabellari.",
        "useCase": "Pulire, aggregare e analizzare dati."
      },
      "zh": {
        "description": "用于处理表格数据的库。",
        "useCase": "清理、聚合和分析数据。"
      },
      "zh-tw": {
        "description": "用於處理表格資料的函式庫。",
        "useCase": "清理、彙總和分析資料。"
      },
      "ja": {
        "description": "表形式データを処理するライブラリ。",
        "useCase": "データの整形、集計、分析。"
      },
      "ko": {
        "description": "표 형태의 데이터 처리 라이브러리입니다.",
        "useCase": "데이터 정제, 집계, 분석."
      },
      "vi": {
        "description": "Thư viện xử lý dữ liệu dạng bảng.",
        "useCase": "Làm sạch, tổng hợp và phân tích dữ liệu."
      },
      "id": {
        "description": "Pustaka pengolahan data berbentuk tabel.",
        "useCase": "Membersihkan, mengagregasi, dan menganalisis data."
      },
      "fil": {
        "description": "Library para sa pagproseso ng tabular data.",
        "useCase": "Linisin, pagsama-samahin at suriin ang data."
      }
    }
  },
  {
    "slug": "n8n",
    "name": "n8n",
    "repo": "n8n-io/n8n",
    "category": "intelligence",
    "technologies": [
      "JavaScript",
      "TypeScript"
    ],
    "tags": [
      "automation",
      "api"
    ],
    "copy": {
      "en": {
        "description": "Visual workflow automation platform.",
        "useCase": "Connect services and automate repeated tasks."
      },
      "ru": {
        "description": "Платформа визуальной автоматизации процессов.",
        "useCase": "Соединять сервисы и автоматизировать повторяющиеся задачи."
      },
      "be": {
        "description": "Платформа візуальнай аўтаматызацыі працэсаў.",
        "useCase": "Злучаць сэрвісы і аўтаматызаваць паўторныя задачы."
      },
      "es": {
        "description": "Plataforma visual de automatización de flujos.",
        "useCase": "Conectar servicios y automatizar tareas repetidas."
      },
      "it": {
        "description": "Piattaforma visuale di automazione dei flussi.",
        "useCase": "Connettere servizi e automatizzare attività ripetute."
      },
      "zh": {
        "description": "可视化工作流自动化平台。",
        "useCase": "连接服务并自动化重复任务。"
      },
      "zh-tw": {
        "description": "視覺化工作流程自動化平台。",
        "useCase": "連接服務並自動化重複任務。"
      },
      "ja": {
        "description": "視覚的なワークフロー自動化基盤。",
        "useCase": "サービスを連携し反復作業を自動化。"
      },
      "ko": {
        "description": "시각적 워크플로 자동화 플랫폼입니다.",
        "useCase": "서비스 연결 및 반복 작업 자동화."
      },
      "vi": {
        "description": "Nền tảng tự động hóa quy trình trực quan.",
        "useCase": "Kết nối dịch vụ và tự động hóa việc lặp lại."
      },
      "id": {
        "description": "Platform otomatisasi alur kerja visual.",
        "useCase": "Menghubungkan layanan dan mengotomatiskan tugas berulang."
      },
      "fil": {
        "description": "Biswal na platform para sa workflow automation.",
        "useCase": "Ikonekta ang serbisyo at i-automate ang paulit-ulit na gawain."
      }
    }
  }
] as const;
export const repoCopy = {
  "en": {
    "tools": "Tools and libraries",
    "three": "3D and WebGL",
    "technology": "Technology",
    "intro": "Explore tools by task, category or technology.",
    "candidateNote": "Pending candidates are not approved. Choose the explicit review filter to inspect them.",
    "showCandidates": "Show review candidates",
    "noRevision": "Verified source revision not available yet.",
    "pendingAudit": "The review is incomplete; no security assurance.",
    "originalAudit": "Original audit text (English)",
    "commitDate": "Source revision date",
    "auditDate": "Review date",
    "candidate": "Candidate",
    "search": "Search tools",
    "labels": {
      "architecture": "Architecture and organization",
      "development": "Development and interfaces",
      "quality": "Code quality and security",
      "intelligence": "AI, data and automation",
      "diagrams": "Diagrams",
      "documentation": "Documentation",
      "database": "Databases",
      "monorepo": "Monorepos",
      "automation": "Automation",
      "web": "Web",
      "ui": "UI components",
      "testing": "Testing",
      "api": "API",
      "backend": "Backend",
      "desktop": "Desktop",
      "mobile": "Mobile",
      "formatting": "Formatting",
      "lint": "Linting",
      "browser": "Browser",
      "security": "Security",
      "secrets": "Secrets",
      "ai": "AI",
      "local": "Local",
      "analytics": "Analytics",
      "data": "Data"
    }
  },
  "ru": {
    "tools": "Инструменты и библиотеки",
    "three": "3D и WebGL",
    "technology": "Технология",
    "intro": "Найдите инструменты по задаче, категории или технологии.",
    "candidateNote": "Кандидаты не одобрены. Выберите явный фильтр, чтобы их посмотреть.",
    "showCandidates": "Показать кандидатов на проверку",
    "noRevision": "Подтверждённая ревизия исходников пока недоступна.",
    "pendingAudit": "Проверка не завершена; безопасность не гарантирована.",
    "originalAudit": "Исходный текст аудита (английский)",
    "commitDate": "Дата ревизии исходников",
    "auditDate": "Дата проверки",
    "candidate": "Кандидат",
    "search": "Поиск инструментов",
    "labels": {
      "architecture": "Архитектура и организация",
      "development": "Разработка и интерфейсы",
      "quality": "Качество кода и безопасность",
      "intelligence": "ИИ, данные и автоматизация",
      "diagrams": "Диаграммы",
      "documentation": "Документация",
      "database": "Базы данных",
      "monorepo": "Монорепозитории",
      "automation": "Автоматизация",
      "web": "Веб",
      "ui": "UI-компоненты",
      "testing": "Тестирование",
      "api": "API",
      "backend": "Сервер",
      "desktop": "ПК",
      "mobile": "Мобильные",
      "formatting": "Форматирование",
      "lint": "Проверка кода",
      "browser": "Браузер",
      "security": "Безопасность",
      "secrets": "Секреты",
      "ai": "ИИ",
      "local": "Локально",
      "analytics": "Аналитика",
      "data": "Данные"
    }
  },
  "be": {
    "tools": "Інструменты і бібліятэкі",
    "three": "3D і WebGL",
    "technology": "Тэхналогія",
    "intro": "Знайдзіце інструменты паводле задачы, катэгорыі або тэхналогіі.",
    "candidateNote": "Кандыдаты не ўхваленыя. Выберыце відавочны фільтр для прагляду.",
    "showCandidates": "Паказаць кандыдатаў на праверку",
    "noRevision": "Пацверджаная рэвізія кода пакуль недаступная.",
    "pendingAudit": "Праверка не завершана; бяспека не гарантуецца.",
    "originalAudit": "Арыгінальны тэкст аўдыту (англійскі)",
    "commitDate": "Дата рэвізіі кода",
    "auditDate": "Дата праверкі",
    "candidate": "Кандыдат",
    "search": "Пошук інструментаў",
    "labels": {
      "architecture": "Архітэктура і арганізацыя",
      "development": "Распрацоўка і інтэрфейсы",
      "quality": "Якасць кода і бяспека",
      "intelligence": "ШІ, даныя і аўтаматызацыя",
      "diagrams": "Дыяграмы",
      "documentation": "Дакументацыя",
      "database": "Базы даных",
      "monorepo": "Манарэпазіторыі",
      "automation": "Аўтаматызацыя",
      "web": "Вэб",
      "ui": "Кампаненты UI",
      "testing": "Тэставанне",
      "api": "API",
      "backend": "Сервер",
      "desktop": "ПК",
      "mobile": "Мабільныя",
      "formatting": "Фарматаванне",
      "lint": "Праверка кода",
      "browser": "Браўзер",
      "security": "Бяспека",
      "secrets": "Сакрэты",
      "ai": "ШІ",
      "local": "Лакальна",
      "analytics": "Аналітыка",
      "data": "Даныя"
    }
  },
  "es": {
    "tools": "Herramientas y bibliotecas",
    "three": "3D y WebGL",
    "technology": "Tecnología",
    "intro": "Busca herramientas por tarea, categoría o tecnología.",
    "candidateNote": "Los candidatos no están aprobados. Selecciona el filtro de revisión para verlos.",
    "showCandidates": "Ver candidatos pendientes",
    "noRevision": "La revisión de código confirmada aún no está disponible.",
    "pendingAudit": "La revisión no ha terminado; no se garantiza la seguridad.",
    "originalAudit": "Texto original de auditoría (inglés)",
    "commitDate": "Fecha de revisión del código",
    "auditDate": "Fecha de auditoría",
    "candidate": "Candidato",
    "search": "Buscar herramientas",
    "labels": {
      "architecture": "Arquitectura y organización",
      "development": "Desarrollo e interfaces",
      "quality": "Calidad y seguridad",
      "intelligence": "IA, datos y automatización",
      "diagrams": "Diagramas",
      "documentation": "Documentación",
      "database": "Bases de datos",
      "monorepo": "Monorepos",
      "automation": "Automatización",
      "web": "Web",
      "ui": "Componentes UI",
      "testing": "Pruebas",
      "api": "API",
      "backend": "Backend",
      "desktop": "Escritorio",
      "mobile": "Móvil",
      "formatting": "Formato",
      "lint": "Análisis de código",
      "browser": "Navegador",
      "security": "Seguridad",
      "secrets": "Secretos",
      "ai": "IA",
      "local": "Local",
      "analytics": "Análisis",
      "data": "Datos"
    }
  },
  "it": {
    "tools": "Strumenti e librerie",
    "three": "3D e WebGL",
    "technology": "Tecnologia",
    "intro": "Trova strumenti per attività, categoria o tecnologia.",
    "candidateNote": "I candidati non sono approvati. Seleziona il filtro di revisione per vederli.",
    "showCandidates": "Mostra candidati da verificare",
    "noRevision": "La revisione del codice confermata non è ancora disponibile.",
    "pendingAudit": "Verifica incompleta; sicurezza non garantita.",
    "originalAudit": "Testo originale dell'audit (inglese)",
    "commitDate": "Data revisione del codice",
    "auditDate": "Data verifica",
    "candidate": "Candidato",
    "search": "Cerca strumenti",
    "labels": {
      "architecture": "Architettura e organizzazione",
      "development": "Sviluppo e interfacce",
      "quality": "Qualità del codice e sicurezza",
      "intelligence": "IA, dati e automazione",
      "diagrams": "Diagrammi",
      "documentation": "Documentazione",
      "database": "Database",
      "monorepo": "Monorepo",
      "automation": "Automazione",
      "web": "Web",
      "ui": "Componenti UI",
      "testing": "Test",
      "api": "API",
      "backend": "Backend",
      "desktop": "Desktop",
      "mobile": "Mobile",
      "formatting": "Formattazione",
      "lint": "Analisi del codice",
      "browser": "Browser",
      "security": "Sicurezza",
      "secrets": "Segreti",
      "ai": "IA",
      "local": "Locale",
      "analytics": "Analisi",
      "data": "Dati"
    }
  },
  "zh": {
    "tools": "工具和库",
    "three": "3D 与 WebGL",
    "technology": "技术",
    "intro": "按任务、类别或技术查找工具。",
    "candidateNote": "候选项目未经批准。请选择审核筛选查看。",
    "showCandidates": "显示待审核候选项目",
    "noRevision": "尚无已确认的源码版本。",
    "pendingAudit": "审核尚未完成，不能保证安全。",
    "originalAudit": "审计原文（英语）",
    "commitDate": "源码版本日期",
    "auditDate": "审核日期",
    "candidate": "候选项目",
    "search": "搜索工具",
    "labels": {
      "architecture": "架构和组织",
      "development": "开发和界面",
      "quality": "代码质量和安全",
      "intelligence": "AI、数据和自动化",
      "diagrams": "图表",
      "documentation": "文档",
      "database": "数据库",
      "monorepo": "单体仓库",
      "automation": "自动化",
      "web": "Web",
      "ui": "界面组件",
      "testing": "测试",
      "api": "API",
      "backend": "后端",
      "desktop": "桌面",
      "mobile": "移动端",
      "formatting": "格式化",
      "lint": "代码检查",
      "browser": "浏览器",
      "security": "安全",
      "secrets": "密钥",
      "ai": "AI",
      "local": "本地",
      "analytics": "分析",
      "data": "数据"
    }
  },
  "zh-tw": {
    "tools": "工具及函式庫",
    "three": "3D 與 WebGL",
    "technology": "技術",
    "intro": "依任務、類別或技術尋找工具。",
    "candidateNote": "候選專案未獲核准。請選擇審核篩選以查看。",
    "showCandidates": "顯示待審核候選專案",
    "noRevision": "尚無已確認的原始碼版本。",
    "pendingAudit": "審核尚未完成，不能保證安全。",
    "originalAudit": "稽核原文（英語）",
    "commitDate": "原始碼版本日期",
    "auditDate": "審核日期",
    "candidate": "候選專案",
    "search": "搜尋工具",
    "labels": {
      "architecture": "架構及組織",
      "development": "開發與介面",
      "quality": "程式碼品質及安全",
      "intelligence": "AI、資料及自動化",
      "diagrams": "圖表",
      "documentation": "文件",
      "database": "資料庫",
      "monorepo": "單一儲存庫",
      "automation": "自動化",
      "web": "Web",
      "ui": "介面元件",
      "testing": "測試",
      "api": "API",
      "backend": "後端",
      "desktop": "桌面",
      "mobile": "行動裝置",
      "formatting": "格式化",
      "lint": "程式碼檢查",
      "browser": "瀏覽器",
      "security": "安全",
      "secrets": "秘密資訊",
      "ai": "AI",
      "local": "本機",
      "analytics": "分析",
      "data": "資料"
    }
  },
  "ja": {
    "tools": "ツールとライブラリ",
    "three": "3D と WebGL",
    "technology": "技術",
    "intro": "タスク、カテゴリ、技術からツールを探す。",
    "candidateNote": "候補は承認されていません。レビュー用フィルタで表示してください。",
    "showCandidates": "レビュー候補を表示",
    "noRevision": "確認済みのソースリビジョンはまだありません。",
    "pendingAudit": "レビューは未完了で、安全性は保証されません。",
    "originalAudit": "監査原文（英語）",
    "commitDate": "ソース改訂日",
    "auditDate": "レビュー日",
    "candidate": "候補",
    "search": "ツールを検索",
    "labels": {
      "architecture": "アーキテクチャと管理",
      "development": "開発とインターフェース",
      "quality": "コード品質とセキュリティ",
      "intelligence": "AI・データ・自動化",
      "diagrams": "図",
      "documentation": "文書",
      "database": "データベース",
      "monorepo": "モノレポ",
      "automation": "自動化",
      "web": "Web",
      "ui": "UIコンポーネント",
      "testing": "テスト",
      "api": "API",
      "backend": "バックエンド",
      "desktop": "デスクトップ",
      "mobile": "モバイル",
      "formatting": "整形",
      "lint": "コード検査",
      "browser": "ブラウザ",
      "security": "セキュリティ",
      "secrets": "秘密情報",
      "ai": "AI",
      "local": "ローカル",
      "analytics": "分析",
      "data": "データ"
    }
  },
  "ko": {
    "tools": "도구 및 라이브러리",
    "three": "3D 및 WebGL",
    "technology": "기술",
    "intro": "작업, 카테고리 또는 기술로 도구를 찾으세요.",
    "candidateNote": "후보는 승인되지 않았습니다. 검토 필터를 선택해 확인하세요.",
    "showCandidates": "검토 후보 표시",
    "noRevision": "확인된 소스 버전이 아직 없습니다.",
    "pendingAudit": "검토가 완료되지 않았으며 안전하지 않을 수 있습니다.",
    "originalAudit": "감사 원문(영어)",
    "commitDate": "소스 버전 날짜",
    "auditDate": "검토 날짜",
    "candidate": "후보",
    "search": "도구 검색",
    "labels": {
      "architecture": "아키텍처 및 조직",
      "development": "개발 및 인터페이스",
      "quality": "코드 품질 및 보안",
      "intelligence": "AI, 데이터 및 자동화",
      "diagrams": "다이어그램",
      "documentation": "문서",
      "database": "데이터베이스",
      "monorepo": "모노레포",
      "automation": "자동화",
      "web": "웹",
      "ui": "UI 컴포넌트",
      "testing": "테스트",
      "api": "API",
      "backend": "백엔드",
      "desktop": "데스크톱",
      "mobile": "모바일",
      "formatting": "포맷",
      "lint": "코드 검사",
      "browser": "브라우저",
      "security": "보안",
      "secrets": "비밀 정보",
      "ai": "AI",
      "local": "로컬",
      "analytics": "분석",
      "data": "데이터"
    }
  },
  "vi": {
    "tools": "Công cụ và thư viện",
    "three": "3D và WebGL",
    "technology": "Công nghệ",
    "intro": "Tìm công cụ theo tác vụ, danh mục hoặc công nghệ.",
    "candidateNote": "Các ứng viên chưa được duyệt. Chọn bộ lọc đánh giá để xem.",
    "showCandidates": "Hiện ứng viên cần đánh giá",
    "noRevision": "Chưa có phiên bản mã nguồn được xác nhận.",
    "pendingAudit": "Đánh giá chưa hoàn tất; không bảo đảm an toàn.",
    "originalAudit": "Văn bản đánh giá gốc (tiếng Anh)",
    "commitDate": "Ngày phiên bản mã nguồn",
    "auditDate": "Ngày đánh giá",
    "candidate": "Ứng viên",
    "search": "Tìm công cụ",
    "labels": {
      "architecture": "Kiến trúc và tổ chức",
      "development": "Phát triển và giao diện",
      "quality": "Chất lượng mã và bảo mật",
      "intelligence": "AI, dữ liệu và tự động hóa",
      "diagrams": "Sơ đồ",
      "documentation": "Tài liệu",
      "database": "Cơ sở dữ liệu",
      "monorepo": "Monorepo",
      "automation": "Tự động hóa",
      "web": "Web",
      "ui": "Thành phần UI",
      "testing": "Kiểm thử",
      "api": "API",
      "backend": "Backend",
      "desktop": "Máy tính",
      "mobile": "Di động",
      "formatting": "Định dạng",
      "lint": "Kiểm tra mã",
      "browser": "Trình duyệt",
      "security": "Bảo mật",
      "secrets": "Bí mật",
      "ai": "AI",
      "local": "Cục bộ",
      "analytics": "Phân tích",
      "data": "Dữ liệu"
    }
  },
  "id": {
    "tools": "Alat dan pustaka",
    "three": "3D dan WebGL",
    "technology": "Teknologi",
    "intro": "Temukan alat berdasarkan tugas, kategori, atau teknologi.",
    "candidateNote": "Kandidat belum disetujui. Pilih filter ulasan untuk melihatnya.",
    "showCandidates": "Tampilkan kandidat ulasan",
    "noRevision": "Revisi kode sumber yang dikonfirmasi belum tersedia.",
    "pendingAudit": "Ulasan belum selesai; keamanan tidak dijamin.",
    "originalAudit": "Teks audit asli (Inggris)",
    "commitDate": "Tanggal revisi sumber",
    "auditDate": "Tanggal ulasan",
    "candidate": "Kandidat",
    "search": "Cari alat",
    "labels": {
      "architecture": "Arsitektur dan organisasi",
      "development": "Pengembangan dan antarmuka",
      "quality": "Kualitas kode dan keamanan",
      "intelligence": "AI, data dan otomatisasi",
      "diagrams": "Diagram",
      "documentation": "Dokumentasi",
      "database": "Basis data",
      "monorepo": "Monorepo",
      "automation": "Otomatisasi",
      "web": "Web",
      "ui": "Komponen UI",
      "testing": "Pengujian",
      "api": "API",
      "backend": "Backend",
      "desktop": "Desktop",
      "mobile": "Seluler",
      "formatting": "Pemformatan",
      "lint": "Pemeriksaan kode",
      "browser": "Peramban",
      "security": "Keamanan",
      "secrets": "Rahasia",
      "ai": "AI",
      "local": "Lokal",
      "analytics": "Analitik",
      "data": "Data"
    }
  },
  "fil": {
    "tools": "Mga tool at library",
    "three": "3D at WebGL",
    "technology": "Teknolohiya",
    "intro": "Maghanap ng tool ayon sa gawain, kategorya o teknolohiya.",
    "candidateNote": "Hindi pa aprubado ang mga kandidato. Piliin ang filter ng pagsusuri upang makita sila.",
    "showCandidates": "Ipakita ang mga kandidatong susuriin",
    "noRevision": "Wala pang nakumpirmang source revision.",
    "pendingAudit": "Hindi pa kumpleto ang pagsusuri; hindi garantisado ang kaligtasan.",
    "originalAudit": "Orihinal na teksto ng audit (Ingles)",
    "commitDate": "Petsa ng source revision",
    "auditDate": "Petsa ng pagsusuri",
    "candidate": "Kandidato",
    "search": "Maghanap ng tool",
    "labels": {
      "architecture": "Arkitektura at organisasyon",
      "development": "Development at interface",
      "quality": "Kalidad ng code at seguridad",
      "intelligence": "AI, data at automation",
      "diagrams": "Mga diagram",
      "documentation": "Dokumentasyon",
      "database": "Mga database",
      "monorepo": "Monorepo",
      "automation": "Automation",
      "web": "Web",
      "ui": "Mga UI component",
      "testing": "Pagsusuri",
      "api": "API",
      "backend": "Backend",
      "desktop": "Desktop",
      "mobile": "Mobile",
      "formatting": "Pag-format",
      "lint": "Pagsusuri ng code",
      "browser": "Browser",
      "security": "Seguridad",
      "secrets": "Mga secret",
      "ai": "AI",
      "local": "Lokal",
      "analytics": "Analytics",
      "data": "Data"
    }
  }
} as const;
export type RepositoryResourceType = "example"|"library"|"tool"|"project"|"course";
export type ProjectDef = {slug:string;name:string;repo:string;category:string;technologies:readonly string[];tags:readonly string[];copy:Record<Language,{description:string;useCase:string}>;languages?:readonly string[];keywords?:readonly string[];resourceType?:RepositoryResourceType;reviewPolicy?:"candidate"};
export type ProjectSlug = ProjectDef["slug"];
export type Tag = string;
const newLabels: Record<string,Record<string,string>> = candidateCatalog.labels;
function validateCandidateDefinitions():ProjectDef[] {
 const slugs=new Set<string>(baselineProjectDefs.map(d=>d.slug));
 const repos=new Set<string>(baselineProjectDefs.map(d=>d.repo.toLowerCase()));
 const result:ProjectDef[]=[];
 for(const raw of candidateCatalog.definitions){
  const d=raw as ProjectDef;
  if(!/^[a-z0-9_-]{1,115}$/.test(d.slug)||!/^[-a-z0-9_.]+\/[-a-z0-9_.]+$/i.test(d.repo)||slugs.has(d.slug)||repos.has(d.repo.toLowerCase())||d.reviewPolicy!=="candidate"||!["example","library","tool","project","course"].includes(d.resourceType??"")||!d.name.trim())throw Error("Invalid candidate definition "+d.slug);
  if(!Array.isArray(d.technologies)||!Array.isArray(d.languages)||!Array.isArray(d.tags)||!Array.isArray(d.keywords)||[...d.technologies,...d.languages,...d.tags,...d.keywords].some(x=>typeof x!=="string"||!x.trim()))throw Error("Invalid candidate taxonomy "+d.slug);
  for(const l of LANGUAGES){
   if(!d.copy[l]?.description?.trim()||!d.copy[l]?.useCase?.trim()||!newLabels[l]?.[d.category])throw Error("Missing candidate locale "+d.slug+" "+l);
   for(const tag of d.tags)if(!newLabels[l]?.[tag]&&!(repoCopy[l].labels as Record<string,string>)[tag])throw Error("Unknown candidate tag "+tag);
  }
  slugs.add(d.slug);repos.add(d.repo.toLowerCase());result.push(d);
 }
 return result;
}
export const projectDefs:ProjectDef[] = [...baselineProjectDefs,...validateCandidateDefinitions()];
export function projectCopy(project:ProjectDef,language:Language){return project.copy[language]}
export function repoLabel(label:Tag,language:Language){return (repoCopy[language].labels as Record<string,string>)[label]??newLabels[language]?.[label]??label}


export const coverageCopy = {
  "en": {
    "archiveFiles": "Archive files",
    "utf8Scanned": "UTF-8 text scanned",
    "archiveSha": "Archive SHA-256",
    "scanNotice": "Bounded UTF-8 text pattern scan only. Excludes unsupported, binary, oversized or non-UTF-8 files and links; oversized lines may be skipped. No code execution or dependency vulnerability applicability mapping. This is not a completed security audit.",
    "auditDate": "Initial review date",
    "noPreview": "Official preview not confirmed"
  },
  "ru": {
    "archiveFiles": "Файлы в архиве",
    "utf8Scanned": "Текстовых файлов просканировано",
    "archiveSha": "SHA-256 архива",
    "scanNotice": "Только ограниченный поиск шаблонов в UTF-8-тексте. Исключены неподдерживаемые, бинарные, слишком большие, не-UTF-8 файлы и ссылки; крупные строки могут пропускаться. Код не запускался, применимость уязвимостей зависимостей не определялась. Это не полный аудит безопасности.",
    "auditDate": "Дата первичной проверки",
    "noPreview": "Официальное превью не подтверждено"
  },
  "be": {
    "archiveFiles": "Файлы ў архіве",
    "utf8Scanned": "Тэкставых файлаў прасканавана",
    "archiveSha": "SHA-256 архіва",
    "scanNotice": "Толькі абмежаваны пошук шаблонаў у UTF-8 тэксце. Выключаны непадтрыманыя, бінарныя, занадта вялікія, не-UTF-8 файлы і спасылкі; вялікія радкі могуць прапускацца. Код не запускаўся, прымянімасць уразлівасцяў залежнасцяў не вызначалася. Гэта не поўны аўдыт бяспекі.",
    "auditDate": "Дата першаснай праверкі",
    "noPreview": "Афіцыйны папярэдні прагляд не пацверджаны"
  },
  "es": {
    "archiveFiles": "Archivos del archivo",
    "utf8Scanned": "Texto UTF-8 analizado",
    "archiveSha": "SHA-256 del archivo",
    "scanNotice": "Solo búsqueda limitada de patrones en texto UTF-8. Se excluyen archivos no compatibles, binarios, muy grandes o no UTF-8 y enlaces; pueden omitirse líneas excesivas. No se ejecutó código ni se evaluó la aplicabilidad de vulnerabilidades de dependencias. No es una auditoría de seguridad completa.",
    "auditDate": "Fecha de revisión inicial",
    "noPreview": "Vista previa oficial no confirmada"
  },
  "it": {
    "archiveFiles": "File nell'archivio",
    "utf8Scanned": "Testi UTF-8 analizzati",
    "archiveSha": "SHA-256 dell'archivio",
    "scanNotice": "Solo ricerca limitata di pattern nel testo UTF-8. Esclude file non supportati, binari, molto grandi o non UTF-8 e collegamenti; le righe troppo lunghe possono essere saltate. Nessuna esecuzione di codice o verifica dell'applicabilità delle vulnerabilità delle dipendenze. Non è una verifica di sicurezza completa.",
    "auditDate": "Data revisione iniziale",
    "noPreview": "Anteprima ufficiale non confermata"
  },
  "zh": {
    "archiveFiles": "归档文件数",
    "utf8Scanned": "已扫描的 UTF-8 文本文件",
    "archiveSha": "归档 SHA-256",
    "scanNotice": "仅对范围受限的 UTF-8 文本进行模式扫描。排除不支持、二进制、超大或非 UTF-8 文件及链接；超长行可能跳过。未执行代码，也未判定依赖漏洞的适用性。这不是完整的安全审计。",
    "auditDate": "初步审核日期",
    "noPreview": "官方预览尚未确认"
  },
  "zh-tw": {
    "archiveFiles": "封存檔案數",
    "utf8Scanned": "已掃描的 UTF-8 文字檔",
    "archiveSha": "封存檔 SHA-256",
    "scanNotice": "僅對範圍受限的 UTF-8 文字進行模式掃描。排除不支援、二進位、過大或非 UTF-8 檔案及連結；過長行可能略過。未執行程式碼，亦未判定相依漏洞的適用性。這不是完整安全稽核。",
    "auditDate": "初步審核日期",
    "noPreview": "官方預覽尚未確認"
  },
  "ja": {
    "archiveFiles": "アーカイブ内のファイル",
    "utf8Scanned": "解析済みUTF-8テキスト",
    "archiveSha": "アーカイブSHA-256",
    "scanNotice": "範囲を限定したUTF-8テキストのパターンスキャンのみです。非対応、バイナリ、過大、非UTF-8ファイルやリンクを除外し、長過ぎる行も省略する場合があります。コード実行や依存関係の脆弱性の適用性確認は未実施です。完全なセキュリティ監査ではありません。",
    "auditDate": "初期レビュー日",
    "noPreview": "公式プレビュー未確認"
  },
  "ko": {
    "archiveFiles": "아카이브 파일",
    "utf8Scanned": "스캔한 UTF-8 텍스트",
    "archiveSha": "아카이브 SHA-256",
    "scanNotice": "범위를 제한한 UTF-8 텍스트 패턴 스캔만 수행했습니다. 미지원, 바이너리, 대용량, 비 UTF-8 파일 및 링크를 제외하며 너무 긴 줄은 건너뛸 수 있습니다. 코드 실행이나 종속성 취약점 적용 여부는 검증하지 않았습니다. 전체 보안 감사가 아닙니다.",
    "auditDate": "초기 검토 날짜",
    "noPreview": "공식 미리보기 미확인"
  },
  "vi": {
    "archiveFiles": "Tệp trong bản lưu trữ",
    "utf8Scanned": "Tệp văn bản UTF-8 đã quét",
    "archiveSha": "SHA-256 bản lưu trữ",
    "scanNotice": "Chỉ quét mẫu văn bản UTF-8 trong phạm vi giới hạn. Loại trừ tệp không hỗ trợ, nhị phân, quá lớn, không phải UTF-8 và liên kết; dòng quá dài có thể được bỏ qua. Không chạy mã hay xác định khả năng áp dụng lỗ hổng của phụ thuộc. Đây không phải kiểm toán bảo mật đầy đủ.",
    "auditDate": "Ngày đánh giá ban đầu",
    "noPreview": "Chưa xác nhận bản xem trước chính thức"
  },
  "id": {
    "archiveFiles": "Berkas arsip",
    "utf8Scanned": "Teks UTF-8 dipindai",
    "archiveSha": "SHA-256 arsip",
    "scanNotice": "Hanya pemindaian pola teks UTF-8 terbatas. File tidak didukung, biner, berukuran besar, non-UTF-8 dan tautan dikecualikan; baris terlalu panjang dapat dilewati. Kode tidak dijalankan dan kesesuaian kerentanan dependensi tidak dinilai. Ini bukan audit keamanan yang lengkap.",
    "auditDate": "Tanggal ulasan awal",
    "noPreview": "Pratinjau resmi belum dikonfirmasi"
  },
  "fil": {
    "archiveFiles": "Mga file sa archive",
    "utf8Scanned": "Mga na-scan na UTF-8 text",
    "archiveSha": "SHA-256 ng archive",
    "scanNotice": "Limitadong pattern scan lamang sa UTF-8 text. Hindi kasama ang unsupported, binary, sobrang laki o non-UTF-8 na file at mga link; maaaring laktawan ang sobrang habang linya. Hindi pinatakbo ang code o tinukoy ang applicability ng vulnerability sa dependencies. Hindi ito kumpletong security audit.",
    "auditDate": "Petsa ng unang pagsusuri",
    "noPreview": "Hindi pa nakumpirma ang opisyal na preview"
  }
} as const;

export const scanDateCopy = {
  "en": [
    "Regular files excluded",
    "Scan completed"
  ],
  "ru": [
    "Обычных файлов исключено",
    "Дата завершения сканирования"
  ],
  "be": [
    "Звычайных файлаў выключана",
    "Дата заканчэння сканавання"
  ],
  "es": [
    "Archivos regulares excluidos",
    "Fecha de fin del análisis"
  ],
  "it": [
    "File regolari esclusi",
    "Data fine scansione"
  ],
  "zh": [
    "排除的普通文件",
    "扫描完成日期"
  ],
  "zh-tw": [
    "排除的一般檔案",
    "掃描完成日期"
  ],
  "ja": [
    "除外した通常ファイル",
    "スキャン完了日"
  ],
  "ko": [
    "제외된 일반 파일",
    "스캔 완료 날짜"
  ],
  "vi": [
    "Tệp thông thường bị loại trừ",
    "Ngày hoàn tất quét"
  ],
  "id": [
    "Berkas biasa dikecualikan",
    "Tanggal pemindaian selesai"
  ],
  "fil": [
    "Mga regular file na hindi isinama",
    "Petsa ng pagtatapos ng pag-scan"
  ]
} as const;
