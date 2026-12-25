# Передача чата: канал «Выживи, если» (на 09.12)

## Кто и что
Пользователь (русскоязычная, живёт в Германии) ведёт вертикальный AI-мульт-канал «Выживи, если» (TikTok + YouTube Shorts; Instagram/Facebook позже), публикует вручную. Любит коротко, прямо, без выдумок и без лишних вопросов; ругается, не любит поштучные подтверждения («давай всё сразу»). Эталон стиля: канал Sunken Archives, новый образец: @survival.apocalyps.

## Технические договорённости (подробнее в `multiki/RULES.md`, `multiki/BRIEF-video.md`)
- Озвучка: ElevenLabs, голос `XuEV9VY3VUASYgJVNBh0`, модель `eleven_v4`, один дубль, повторять нельзя (платно). Остаток символов на 09.12: 8 026 из 40 000 (использовано 31 974).
- Сборка: Remotion 4.0.250 (React/SVG), рендер только `--concurrency=1`, потом `multiki/tools/check_frames.py` (0 битых кадров). Таймкоды слов в `timings.json` (`mktim.py` в `episodes/_base`).
- Инструменты: `tools/add_banner.sh in.mp4 SLOT out.mp4` (баннер RubUP), `tools/cover_first.sh in.mp4 cover.png out.mp4 1.0` (обложка как первый кадр; обложки делает она в ChatGPT, я даю только заголовок/подзаголовок/суть кадра).
- Звуки: только из `multiki/library/` (sonniss, reel-sfx, kenney-*), без синтезированных.
- Диск: Google Drive (папка без баннера: только 01–03; с баннером RubUP: все). Загрузка через base64Content с sha256, файлы ≳7 МБ сжимать (720x1280 crf29).
- Публикация через Metricool (5 брендов, таймзона Europe/Berlin). Нужно: какой бренд = «Выживи, если» (кандидаты «Новый уровень», «Handlesen», «Pedikür», «Исторический», «Finanzen») и время утро/вечер. Ответа пока нет.
- Удаление локальных файлов опубликованных роликов — только после явного «удаляй», сначала список. Копии на Drive остаются.
- Ролики показывать по одному, первым всегда один и ждать реакции. Не запускать пачки без показа первого.
- Stop-хук требует `git add -A multiki && commit && git pull --no-rebase && git push origin claude/festive-ritchie-1uq3og`. Подписи коммитов: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` и `Claude-Session: https://claude.ai/code/session_012KBca8vzsY5j4PbfyFiggn`.

## Что сделано
- Ролики 01–13 готовы, обложки вшиты, залиты на Drive. 02 «Пропала связь» (без баннера) ждёт публикации.
- Ролики 14–21 сгенерированы агентами (лес, газ, потоп, трасса, ТЦ, лёд, гроза, потерялся ребёнок), в `multiki/ready/`. У них слабая рига (шевелящийся рот, «складные» руки), её она отвергла. Ролики 22–25 остановлены, их заготовки не проверены.
- Ролик 21 переделан: `multiki/ready/child21_v2.mp4` и `child21_v2_rubup.mp4`. Новая фигура `episodes/child21-1/video/src/Hero4.tsx` (без движения рта, конические конечности, мягкие позы, единая перспектива толпы), сцены в `Scenes.tsx`. Битых кадров 0. Ответа на этот ролик ещё нет. Закоммичено и запушено.

## Новая задача (самая свежая)
Она прислала 4 референс-ролика @survival.apocalyps (по ~2 минуты, тёмный фон, сверху отметка времени «+ 4 мин» и заголовок шага, снизу ЭКГ и пульс, рентген-анатомия, крупные лица, разные приёмы в каждой сцене, подсвеченные слова в субтитрах):
1. Артём проснулся в гробу (правила: дыши медленно, не толкай крышку, стучи три-пауза-три; финал: лопата засыпает).
2. Остались одни женщины/Аня: телефон, невидимка (ножницы), толпа, электричка, дача; финал: стук в дверь.
3. «Мужчина или медведь»: ответила «медведь», похищение, медведь в лесу, правила (стань большой, не смотри в глаза, пятиться боком), костёр, финал: привезли мужчину.
4. Продолжение истории Ани: стук в дверь, мужчина и мальчик, «он не мой папа», фары.

Её требования: повторить **один в один по сути и структуре**, но с нашим героем; **рекламу (VPN) не включать**; **ничего самому не сочинять**, ролики она будет присылать сама, я их повторяю; где в оригинале больше персонажей, придумать их по смыслу, **самые креативные, с выразительными рожами**; публикация: один утром, один вечером, начиная с завтра (10.12); потом по 2 ролика в день.
Расшифровки озвучки лежат в `/tmp/claude-0/s/937733544628/scratchpad/ref/a1.txt … a4.txt` (whisper, с ошибками распознавания; рекламные строки VPN надо убрать) и контактные листы `r1.png … r4.png` там же. Исходные файлы в `/root/.claude/uploads/3cd946f6-56d3-5dd1-a155-b18a55fab744/` (b7043d10… = 1, 25955151… = 2, b1467e1c… = 3, 5a73efff… = 4).

План (ещё не начат): сначала только ролик 1 (Артём), показать ей, и только потом остальные; озвучка нашим голосом одним дублем (~1 400 символов на ролик, хватит максимум на 5 роликов).

## Открытые вопросы к пользователю
- Бренд Metricool для «Выживи, если» и время публикации утро/вечер (Берлин).
- Порог просмотров для «сигнала», что ролик пора отправлять на монетизацию с баннером (я предлагал 50 000).
- Нужен ли готовый текст оформления YouTube-канала (у меня нет доступа входить в YouTube).
- Файл обложки 13 «Тоннель метро» надо прислать заново; обложки для 14–21 она сделает в ChatGPT.
- Хэштеги для TikTok и корректные метаданные YouTube для каждого ролика.

## Очередь 20.12 (озвучка сгенерирована 15.12, один дубль каждая)
- 09:00 wolf2 (Максим, егерь): flow sLdJSr4Wff95lPdM6aVH, session hrFiO7sri200EvOWrQM4
- 13:00 bear6 (Олег, тропа): flow jWHEd6hYCwzYC1Je9XSe, session 4VD6LpEHiYjgpGnUxKcA
- 18:00 storm (Дима, гроза в поле): flow t7iViumuj7QGPNplxWEI, session HSdq2lzEtj8vPj7toxYw
Дальше: скачать озвучку (creative_get_flow_run_status), собрать из проекта wolf (шаблон), обложка, Drive, Metricool.

## Слоты 13:00 на 16–19.12 (озвучка сгенерирована 15.12)
- 16.12 13:00 boar (Сергей, кабан): flow wvQCY8LEchv5tdGIBpMD, session Nz1c4aOxDmfDJ9gFxT3f
- 17.12 13:00 cave (Антон, пещера): flow hwEOWcQ7FOrZCc9oHYHt, session IkbWa2D7ou1ZBwM9McOr
- 18.12 13:00 snowcar (Павел, метель): flow rtlIrlxf5OxygaU3xEXK, session Q6x3XTpcIDJCinU29Lei
- 19.12 13:00 moose (Руслан, лось): flow sj69rkX1qcdlldn4lcUX, session ishbwZSA0VjlEg7XCpWy
Решение пользователя: 3 ролика в день с 16.12 (не с 20.12).

## Слоты 13:00 на 16–19.12 (озвучка сгенерирована 15.12)
- 16.12 13:00 boar (Сергей, кабан): flow wvQCY8LEchv5tdGIBpMD, session Nz1c4aOxDmfDJ9gFxT3f
- 17.12 13:00 cave (Антон, пещера): flow hwEOWcQ7FOrZCc9oHYHt, session IkbWa2D7ou1ZBwM9McOr
- 18.12 13:00 snowcar (Павел, метель): flow rtlIrlxf5OxygaU3xEXK, session Q6x3XTpcIDJCinU29Lei
- 19.12 13:00 moose (Руслан, лось): flow sj69rkX1qcdlldn4lcUX, session ishbwZSA0VjlEg7XCpWy
Решение пользователя: 3 ролика в день с 16.12 (не с 20.12).

## Статус 15.12 вечер
- Готовы и в Metricool: кабан 16.12 13:00, пещера 17.12 13:00, метель 18.12 13:00, лось 19.12 13:00 (TikTok+YT). С 16.12 по 20.12 по 3 ролика в день заполнено.
- Финансовые ролики (6 шт, 18.12–02.01) переведены в черновики с autoPublish=false; «Rent vs Buy» от 15.12 уже вышел.
- Следующая очередь (голоса заказаны 15.12, один дубль каждый), слоты 21.12: 
  - 09:00 кабан ч.2 (Сергей): flow tvWbz2YtcGgyHYT6fSvE, session xc5RywFifrK7fDAAs2rL
  - 13:00 пещера ч.2 (Антон, спелеолог): flow SSya1yCTp2lcv2nv0Lsu, session U9n4yF6fUY0pVnQjNDk4
  - 18:00 метель ч.2 (Павел, снегоуборщик): flow AWg0kk1o45oJkypnP7o3, session 4Yzbsg9uDIpSQvCyudi6
- Дальше: 22.12 — лось ч.2, гроза ч.2, волки ч.3, и так по 3 в день.
- Идея пользователя: длинный сериал для подростков (предложены 5 тем, ждём выбор).

## 15.12 поздно вечером
- 21.12 заполнено: 09:00 кабан ч.2 (boar2), 13:00 пещера ч.2 (cave2), 18:00 метель ч.2 (snowcar2) — TikTok+YT. Дальше заполнять с 22.12 (лось ч.2, гроза ч.2, волки ч.3). Шаблон частей: см. episodes/_a/boar2, cave2, snowcar2; обложки covers2.py (scratchpad) — при потере переписать по образцу.
- 22.12 голоса заказаны (один дубль): 09:00 лось ч.2 (Руслан) flow 6t6GtySHwygL9sDx9ln5 / session mlmrpa0ApNWM5rAbCxSs; 13:00 гроза ч.2 (Дима) flow Eln71Kd86YELoGFuKwtc / session qBhlBuvdPDa1QjuOyR2e; 18:00 волки ч.3 (Максим, егерь) flow b36A70e2dnaEqWdNlNjN / session 20wIgz6JztV39GwjEFFj. Ссылки на аудио живут ~2 ч.

## 15.12 ночью: 22.12 готов
22.12: 09:00 лось ч.2 (TT 470262775 / YT 470263046), 13:00 гроза ч.2 (470264763 / 470266310), 18:00 волки ч.3 (470267094 / 470267177). Обложки 37–39. Дальше: 23.12 (3 ролика: голоса по одному дублю).

## 16.12 08:00 замена школьного YT
fire («Лесной пожар», Артём) только YouTube, 16.12 08:00 (id 470282695). Обложка 40_fire. Правило: если тема попадает под 18+, ставить замену, а не оставлять слот пустым. Кредиты ElevenLabs: ~27.3k из 121.4k, шорт ≈ 210, серия 8 мин ≈ 3.5k.

## 16.12 утро: голоса на 23.12 (один дубль, НЕ перегенерировать)
flood (Влад): flow j0i5hscAPY33xG3J2psj / session n6LRVxbG4QhuRiDyUkM1
sand (Тимур): flow x6ToVrVFDg6sbuLJPFLE / session AAYhi7WL1wk7LZ4tXBPi
snake (Олег): flow zrtRNpj6LPXknBsm2Dek / session hC793ujwyEYx6HrLCQex
Тексты: в ElevenLabs flow (prompt). Слоты 23.12: 09:00 flood, 13:00 sand, 18:00 snake. CTA «Подпишись, завтра новая история».

## 16.12 день: 23.12 готов
23.12: 09:00 flood (TT 470830359 / YT 470830390), 13:00 sand (470830429 / 470830466), 18:00 snake (470830498 / 470830529). Обложки 41–43. Дальше 24.12.
Генератор сцен: scratchpad gen3.py (потеряется); шаблон = episodes/_a/{flood,sand,snake}/video/src/Scenes.tsx.
YouTube: ошибка «Quota Video Uploads per day» в 08:00 (квота сбрасывается в 09:00 Berlin). Не ставить YouTube раньше 09:30. fire переставлен на 16.12 11:00 (id 470818563).
Триггер trig_01Aj5zMPwoKzz8XLhMVuYX1M будит сессию каждые 4 ч.

## 16.12 день: длинная серия bus1 («Автобус в метель», серия 1)
Сценарий: multiki/long/bus1/script.txt (строки bg|эмоция|титул|текст). Голос 2 куска, один дубль:
part1 flow uwr8kddnjvEC277viYWk / session B2ZPPBUL9rBFo4EtdPMT (строки 1–29)
part2 flow W5nWgJIGuKocpq4hZmNk / session XtbCUjFfAO3FqQyN3dhM (строки 30–57)
Дальше: склейка mp3, тайминги, сцены (вертикаль 1080x1920), рендер. Остальные серии: «Ночь в доме у леса», «Последний рейс» (по порядку, берём все).

## 16.12: bus1 рендерится, house1 голос готов
bus1: проект episodes/_a/bus1, voice multiki/long/bus1/voice.mp3, lines_times.json, обложка 44_bus1. После рендера: check_frames, prep (обложка), Drive (может быть больше размер), публикация: YouTube обычное видео (не short), TikTok.
house1 («Ночь в доме у леса», серия 2): script multiki/long/house1/script.txt; голос part1 flow zR8BIOkrWyHaC55wYJ7a / session Oq5iIqceApULmIKpWGLe; part2 flow oReoSRGbIbLfZ54HuxaJ / session 8cQr0Ff8BrCwF38ILaXZ. Не перегенерировать.
Серия 3 «Последний рейс» (сценарий не написан).

## 16.12: hike1 (серия 3 «Поход одиннадцатого», туман) — голос заказан
script multiki/long/hike1/script.txt; part1 flow XiHOLgGn0c8wEzz8nAv5 / session 5dhGLuiPaxlDb0HyaSbr (строки 1–17); part2 flow qqsZubyOx646wn5n2Bam / session GBPQorMBwdtzbym4JJDv (строки 18–35). Не перегенерировать.
Рендер: bus1 → house1 цепочкой (house1 ждёт bus1/.done). Генератор: scratchpad gen_long2.py (theme bus|house), align.py name n1 d1 d2 (n1 = число строк в part1, d = секунды part1/part2). Для hike нужна тема «hike» (BG: горы+туман, палатка) — добавить в gen_long2.py.
Серия 4 «Последний рейс» — позже.

## 16.12 длинные серии
- hike1: голос/align готов (voice 206.5 с), проект episodes/_a/hike1 собран, рендер в очереди после house1 (rs_hike1.sh). Обложки 45_house1, 46_hike1 готовы.
- Дальше: bus1 → check_frames → prep → Drive → Metricool (YouTube type video + TikTok); затем house1, hike1. Серия 4 «Последний рейс» — сценарий не написан.
- bus1 запланирован: 16.12 20:00 TT+YT (id 470883676). Drive лимит 7 МБ → для длинных: ffmpeg 540x960 -b:v 110k -b:a 48k (bus1_small). Обложка YT-видео не задана (кадр 0 = обложка).
- house1 запланирован: 17.12 20:00 TT+YT (id 471065529). hike1 рендерится; после него: check_frames, prep (cover 46_hike1.png), ffmpeg small (540x960, b:v 120k), Drive, Metricool на 18.12 20:00. 16–18.12: ERROR-постов нет. Серия 4 и шорты на 24.12+ ещё не сделаны.
- hike1 запланирован: 18.12 20:00 TT+YT (id 471458076). Серии 1–3 в календаре (16/17/18.12 20:00). Рендер при рестарте контейнера умирает — проверять .done/лог. Осталось: серия 4 «Последний рейс» (сценарий), шорты на 24.12+ (запас сейчас до 23.12).
- Время по Metricool best-time: TikTok пики 10/12/18, YouTube пик 16 (20:00 — спад). Длинные: bus1 сегодня 19:05 (id 471584752), house1 17.12 16:00 (471585230), hike1 18.12 16:00 (471585249). Следующие длинные ставить на 16:00.
- 16.12 20:25 проверка: bus1 опубликован (YT GMJMFrrFBFU, TT 7719966029518015766), ERROR нет, запас шортов до 23.12 (7 дней) выполнен. Следующий дозаказ: шорты на 24.12 (3 шт, 09/13/18), потом серия 4 «Последний рейс» (сценарий→голос→align→gen_long2→рендер→YT 16:00).
- 17.12 01:35: шорты на 24.12 готовы и в Metricool: 09:30 пчёлы (TT 472079654/YT 472079690), 13:00 молния (472081920/472081945), 18:00 смерч (472081989/472082055). Генератор: scratchpad gen4.py (фоны Field/Storm/Steppe), голоса v3/*.mp3, обложки 47–49. Запас шортов теперь до 24.12. Дальше: шорты на 25.12 (3 шт), серия 4 «Последний рейс».
- 17.12 05:40: серия 4 «Пожар в лагере» (camp1; тема camp в gen_long2.py, обложка 50_camp1) запланирована на 19.12 16:00 TT+YT (id 472259833). Герои Руслан/Катя/Миша/Яна; сюжет-хук: через неделю сообщение в чате → серия 5 (сценария нет). Длинные серии: 16.12 bus1, 17.12 house1, 18.12 hike1, 19.12 camp1 — все в календаре.
- 17.12: 25.12 запланировано (TT+YT): heat 09:00/09:30, rock 13:00, ice2 18:00 (проект ice2, имя ice занято старым). Запас до 25.12.
- 19.12 (ночь): 26.12 запланировано (TT+YT): lostf 09:00/09:30, dogx 13:00, waspc 18:00. Проекты lostf/dogx/waspc (gen6.py). Запас до 26.12.
- 27.12 shorts: tickz 09:00/09:30, jellyz 13:00, wetcold 18:00 (TT+YT scheduled, gen7.py). Запас до 27.12.
- 28.12 shorts: windtree 09:00/09:30, sprain 13:00, frostx 18:00 (TT+YT scheduled, gen8.py, v7/). Запас до 28.12. 20.12 09:00 слоты опубликованы без ERROR.
- 29.12 shorts: hogweed 09:00/09:30, smoke 13:00, wire 18:00 (TT+YT scheduled, gen9.py, v8/). Запас до 29.12. 21.12 все слоты опубликованы без ERROR.

## 23-24.12 ночь (статус)
- Готовы, залиты на Drive (anyone-with-link), НЕ запланированы только последние 10 постов:
  31.12 18:00 panfire (Drive 15W-Y_aExrKfrYxbg1vfoy5Z5p8YXmPVk) TT+YT; 
  01.01 gasleak 1bYmOk1QDiNFDbjFDw4euhkIidx02835g, elevator 1DHFY8GtTPVooBSQpDqSgQd-O_0U_EweN, burnx 1KlOpUN06LC4wMFs5B1bEpIffLyyH-7g7 (09:00/13:00/18:00, YT 09:30).
- Запланированы: 30.12 thirst/midge/stuck (TT+YT), 31.12 hail 09:00, cutx 13:00 (TT+YT).
- createScheduledPost для оставшихся блокируется запросом одобрения без ответа (не отказ). Повторить при следующем цикле.
- Тексты/теги — по шаблону 30.12 постов. Обложки 66–74, v9/, gen10.py.

## 24.12 13:12 Berlin
- Все 9 роликов (30.12–01.01) запланированы TT+YT, ошибок нет. Запас до 01.01 включительно (≈8 дней).
- Дальше: 02.01 и далее — нужны новые темы (ещё не использованы: spider bite, power outage cold house, slippery ice path, broken glass).

## 24.12 14:35 Berlin — запас до 06.01.2027
15 роликов (02–06.01, 3/день, TT 09:00/13:00/18:00 + YT 09:30/13:00/18:00) в Metricool 8110162, все PENDING.
02.01 spider, blackout, slip; 03.01 glass, snowblind, blister; 04.01 bull, socket, fracture; 05.01 nofuel, bog, altitude; 06.01 drift, tire, tent.
Нужны темы на 07.01+. Голоса v10 в scratchpad, генератор mk11.py/gen11.py, обложки 75–89.

## 25.12 21:00 Berlin — запас до 11.01.2027
15 роликов 07–11.01 (3/день, 09:00 TT/09:30 YT, 13:00, 18:00): 07 fishhook/nosebleed/sunburn; 08 phonedead/foodpoison/hornets; 09 overheat/allergy/knifecut; 10 kettle/rustnail/scorpion; 11 leech/splinter/ladder. Генератор mk12.py/gen12.py (scratchpad), голоса v11, обложки 90–104, новая шапка (top 236). Все 30 постов PENDING в Metricool (id 485942975…485945844). Drive: fishhook 1ElIANImNvYDkStzUF8Agv2j8uo-9bNHY, nosebleed 1W8o-hVP-PVK5gclv8DzjVvtDcczQIc8a, sunburn 1WEecq_hcPtlkM97ykj5oxwWynbdMgzrA, phonedead 1JUIm-NbWer4brOaUzB9t6v_BpQwTd-6Q, foodpoison 1yK41Q98ToyfHF3OAcwc6vlRoZkVrn6FI, hornets 1C46E9BG6iZNQ_quBGCdLTQnNQGP7jNsN, overheat 1t-aC-IlHU8IfG9-nQXVnceL6EE16eBNE, allergy 1EW-nj-O5R71NMCQfULQCZW2L_j3MEVkA, knifecut 1UY2PXgMZRLInQhiBQZU1TiiXOZPQI22o, kettle 1PflHQdTSkfw2vMzC6jMFHXwhXmIpAKzV, rustnail 1_O1hYfI74hmIhFStSnyEkMqC4bET43dj, scorpion 145soNXeaJI_Pki7BIZoboALZSsNfjxiJ, leech 13dpMnvIjItopPfleB30VqHTpXlTG9Vsg, splinter 1K-doqPEXkwJAomAGRWwCrGt1K07w5ar_, ladder 1oN_WpykL06tmt_pdPEVlLFrIPe6sk0Rg.
